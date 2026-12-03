-- ═══════════════════════════════════════════════════════════════════════
-- NOVARECASH — O PAINEL DE GESTÃO NO /admin (03/12/2026)
--
-- Pedido do Jefferson: controlar o NovareCash de um lugar só — quem comprou,
-- quanto entrou, quem usa, quem está para sair — e poder dar cortesia,
-- estender prazo e cortar acesso à mão.
--
-- O QUE ESTE ARQUIVO CRIA
--   1. `ncash_admin_log`       — o registro de TODA ação manual (quem, quando,
--                                o que mudou e por quê). Só o admin lê.
--   2. `ncash_reais(jsonb,..)` — lê um valor em R$ do aviso cru da plataforma.
--   3. `ncash_painel()`        — TUDO que a tela lê, numa ida ao banco (jsonb).
--   4. `ncash_admin_acao(...)` — dar dias, trocar plano, cortar acesso.
--
-- DE ONDE VÊM OS VALORES: não há coluna de valor em `ncash_assinantes`, e não
-- precisa. Cada aviso da Kiwify/Hotmart fica inteiro em `ncash_hotmart_eventos`
-- (payload), com o valor cobrado, a taxa e a comissão. Esta função lê de lá.
--   · Kiwify: `Commissions.charge_amount` (cobrado), `kiwify_fee` (taxa),
--     `settlement_amount` (depois da taxa), `my_commission` (a parte da conta
--     que recebe o aviso, já sem o coprodutor). Em CENTAVOS.
--   · Hotmart (reserva): `data.purchase.price.value` (em reais) e a comissão
--     do PRODUCER em `data.commissions`.
--
-- ⚠️ DINHEIRO SÓ PARA O PAPEL ADMIN (decisão de 03/12/2026). A equipe abre o
-- painel e vê clientes e uso, mas os campos em R$ chegam NULOS para ela — o
-- corte é aqui no banco, não na tela (tela esconde, banco protege).
--
-- ⚠️ AÇÃO MANUAL É SÓ DO ADMIN e sempre com motivo. A Kiwify continua mandando:
-- um aviso dela depois (renovação, reembolso) sobrescreve o que foi feito à mão.
--
-- Rode no SQL Editor do projeto hjikeevfzfswqydduars, DEPOIS dos arquivos do
-- NovareCash (`NOVARECASH_INSTALAR_TUDO.sql`). Seguro rodar de novo.
-- ═══════════════════════════════════════════════════════════════════════


-- ─────────────────────────────────────────────────────────────────────
-- 1. O REGISTRO DAS AÇÕES MANUAIS
-- ─────────────────────────────────────────────────────────────────────
create table if not exists public.ncash_admin_log (
  id          bigserial primary key,
  feito_em    timestamptz not null default now(),
  autor_id    uuid references auth.users (id) on delete set null,
  autor_email text,
  email       text not null,                 -- de quem era o acesso
  acao        text not null,                 -- 'dias' | 'plano' | 'cortar'
  dias        int,
  motivo      text,
  antes       jsonb,                         -- a linha de ncash_assinantes antes
  depois      jsonb                          -- e depois
);
create index if not exists ncash_admin_log_email_idx on public.ncash_admin_log (email, feito_em desc);

alter table public.ncash_admin_log enable row level security;

-- Só o admin lê. Ninguém escreve pelo navegador: só `ncash_admin_acao`.
drop policy if exists "ncash log: admin le" on public.ncash_admin_log;
create policy "ncash log: admin le" on public.ncash_admin_log
  for select to authenticated
  using (public.hub_papel() = 'admin');


-- ─────────────────────────────────────────────────────────────────────
-- 2. UM VALOR EM R$ LIDO DO AVISO CRU
-- ─────────────────────────────────────────────────────────────────────
-- `p_centavos`: a Kiwify manda inteiro em centavos (5990 = R$ 59,90). Se vier
-- com casa decimal ("59.90"), já está em reais — vale nos dois casos.
create or replace function public.ncash_reais(v jsonb, p_centavos boolean)
returns numeric
language plpgsql
immutable
as $$
declare
  t text;
  n numeric;
begin
  if v is null or jsonb_typeof(v) not in ('number', 'string') then
    return null;
  end if;
  t := btrim(v #>> '{}');
  if t ~ '^-?[0-9]+$' then
    n := t::numeric;
    return case when p_centavos then n / 100 else n end;
  elsif t ~ '^-?[0-9]+\.[0-9]+$' then
    return t::numeric;
  elsif t ~ '^-?[0-9]+,[0-9]{1,2}$' then
    return replace(t, ',', '.')::numeric;
  end if;
  return null;
end;
$$;


-- ─────────────────────────────────────────────────────────────────────
-- 3. TUDO QUE O PAINEL LÊ
-- ─────────────────────────────────────────────────────────────────────
-- Um jsonb só, para a tela abrir com UMA ida ao banco. Cada bloco opcional
-- (WhatsApp, Telegram, IA, Open Finance, contas compartilhadas) fica num
-- `begin … exception` próprio: se aquela tabela ainda não foi criada neste
-- banco, o bloco vem vazio e o resto do painel abre normalmente.
create or replace function public.ncash_painel(p_dias int default 90)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_papel text := public.hub_papel();
  v_admin boolean := coalesce(public.hub_papel() = 'admin', false);
  v_dias  int := least(greatest(coalesce(p_dias, 90), 7), 400);
  r jsonb;
  v jsonb;
begin
  if v_papel is null or v_papel not in ('admin', 'equipe') then
    raise exception 'sem permissao' using errcode = '42501';
  end if;

  r := jsonb_build_object('papel', v_papel, 'agora', now(), 'dias', v_dias);

  -- CLIENTES: uma linha por e-mail que já passou pelo NovareCash, com a conta
  -- do Hub (se criou) e o uso do app (só contagens — nunca o extrato).
  select coalesce(jsonb_agg(to_jsonb(c)), '[]'::jsonb) into v
  from (
    select
      a.email, a.nome, a.status, a.plano, a.expira_em, a.comprou_em, a.atualizado_em,
      u.id                 as user_id,
      u.created_at         as conta_criada_em,
      u.last_sign_in_at    as ultimo_acesso,
      p.telefone,
      (select count(*) from public.ncash_contas k
        where k.user_id = u.id and k.origem = 'openfinance' and k.ativa)            as contas_banco,
      (select count(distinct coalesce(k.item_id, k.instituicao, k.id::text)) from public.ncash_contas k
        where k.user_id = u.id and k.origem = 'openfinance' and k.ativa)            as bancos,
      (select count(*) from public.ncash_transacoes t where t.user_id = u.id)        as lancamentos,
      (select count(*) from public.ncash_transacoes t
        where t.user_id = u.id and t.criado_em > now() - interval '30 days')         as lancamentos_30d,
      (select count(*) from public.ncash_transacoes t
        where t.user_id = u.id and t.origem = 'whatsapp')                           as lancamentos_whatsapp,
      (select count(*) from public.ncash_transacoes t
        where t.user_id = u.id and t.origem = 'openfinance')                        as lancamentos_banco,
      (select max(t.criado_em) from public.ncash_transacoes t where t.user_id = u.id) as ultimo_lancamento
    from public.ncash_assinantes a
    left join auth.users u on lower(u.email::text) = a.email
    left join public.hub_profiles p on p.id = u.id
  ) c;
  r := r || jsonb_build_object('clientes', v);

  -- OS AVISOS DAS PLATAFORMAS, já com os valores lidos. Sem o payload: ele
  -- traz CPF e endereço, e a tela não precisa disso.
  select coalesce(jsonb_agg(to_jsonb(e) order by e.recebido_em desc), '[]'::jsonb) into v
  from (
    select
      h.id, h.evento, h.email, h.transacao, h.recebido_em,
      case when h.evento like 'KIWIFY:%' then 'kiwify' else 'hotmart' end as plataforma,
      case when h.evento like 'KIWIFY:%'
        then coalesce(h.payload #>> '{Customer,full_name}', h.payload #>> '{Customer,first_name}')
        else h.payload #>> '{data,buyer,name}' end                                  as nome,
      case when h.evento like 'KIWIFY:%'
        then h.payload #>> '{Customer,mobile}'
        else coalesce(h.payload #>> '{data,buyer,checkout_phone}', h.payload #>> '{data,buyer,phone}') end as telefone,
      case when h.evento like 'KIWIFY:%'
        then h.payload #>> '{payment_method}'
        else h.payload #>> '{data,purchase,payment,type}' end                        as metodo,
      case when h.evento like 'KIWIFY:%'
        then public.ncash_reais(h.payload -> 'installments', false)
        else public.ncash_reais(h.payload #> '{data,purchase,payment,installments_number}', false) end as parcelas,
      case when h.evento like 'KIWIFY:%'
        then coalesce(h.payload #>> '{Subscription,plan,name}', h.payload #>> '{Product,product_offer_name}', h.payload #>> '{Product,product_name}')
        else coalesce(h.payload #>> '{data,subscription,plan,name}', h.payload #>> '{data,offer,code}', h.payload #>> '{data,product,name}') end as plano_nome,
      case when h.evento like 'KIWIFY:%'
        then h.payload #>> '{Subscription,plan,frequency}'
        else h.payload #>> '{data,subscription,plan,recurrence_period}' end          as frequencia,
      case when h.evento like 'KIWIFY:%'
        then coalesce(h.payload #>> '{TrackingParameters,utm_source}', h.payload #>> '{TrackingParameters,src}')
        else h.payload #>> '{data,purchase,origin,src}' end                          as origem,
      -- ⚠️ DINHEIRO: nulo para quem não é admin.
      case when not v_admin then null
           when h.evento like 'KIWIFY:%' then public.ncash_reais(h.payload #> '{Commissions,charge_amount}', true)
           else public.ncash_reais(h.payload #> '{data,purchase,price,value}', false) end as bruto,
      case when not v_admin then null
           when h.evento like 'KIWIFY:%' then public.ncash_reais(h.payload #> '{Commissions,kiwify_fee}', true)
           else null end                                                            as taxa,
      case when not v_admin then null
           when h.evento like 'KIWIFY:%' then public.ncash_reais(h.payload #> '{Commissions,settlement_amount}', true)
           else null end                                                            as liquido_conta,
      case when not v_admin then null
           when h.evento like 'KIWIFY:%' then public.ncash_reais(h.payload #> '{Commissions,my_commission}', true)
           else (select public.ncash_reais(c -> 'value', false)
                   from jsonb_array_elements(case when jsonb_typeof(h.payload #> '{data,commissions}') = 'array'
                                                  then h.payload #> '{data,commissions}' else '[]'::jsonb end) c
                  where upper(c ->> 'source') = 'PRODUCER' limit 1) end              as liquido_novare
    from public.ncash_hotmart_eventos h
    order by h.recebido_em desc
    limit 5000
  ) e;
  r := r || jsonb_build_object('eventos', v);

  -- WHATSAPP LIGADO (por pessoa) e mensagens por dia.
  begin
    select coalesce(jsonb_agg(distinct w.user_id), '[]'::jsonb) into v
      from public.fin_whatsapp_contas w
     where w.confirmado_em is not null and w.ativo;
    r := r || jsonb_build_object('whatsapp_ligado', v);

    select coalesce(jsonb_agg(jsonb_build_object('dia', d.dia, 'valor', d.n, 'pessoas', d.p) order by d.dia), '[]'::jsonb) into v
      from (select (m.criado_em at time zone 'America/Sao_Paulo')::date as dia, count(*) as n, count(distinct m.user_id) as p
              from public.fin_whatsapp_mensagens m
             where m.direcao = 'entrada' and m.user_id is not null
               and m.criado_em > now() - make_interval(days => v_dias)
             group by 1) d;
    r := r || jsonb_build_object('whatsapp_dia', v);

    select coalesce(jsonb_object_agg(x.user_id, x.n), '{}'::jsonb) into v
      from (select m.user_id::text as user_id, count(*) as n
              from public.fin_whatsapp_mensagens m
             where m.direcao = 'entrada' and m.user_id is not null
               and m.criado_em > now() - interval '30 days'
             group by 1) x;
    r := r || jsonb_build_object('whatsapp_30d', v);
  exception when undefined_table or undefined_column then
    r := r || jsonb_build_object('whatsapp_ligado', '[]'::jsonb, 'whatsapp_dia', '[]'::jsonb, 'whatsapp_30d', '{}'::jsonb);
  end;

  -- TELEGRAM LIGADO.
  begin
    select coalesce(jsonb_agg(t.user_id), '[]'::jsonb) into v
      from public.ncash_telegram t where t.confirmado_em is not null;
    r := r || jsonb_build_object('telegram_ligado', v);
  exception when undefined_table or undefined_column then
    r := r || jsonb_build_object('telegram_ligado', '[]'::jsonb);
  end;

  -- IA: perguntas por dia e por pessoa (30 dias).
  begin
    select coalesce(jsonb_agg(jsonb_build_object('dia', d.dia, 'valor', d.n, 'pessoas', d.p) order by d.dia), '[]'::jsonb) into v
      from (select i.dia, sum(i.contagem) as n, count(distinct i.user_id) as p
              from public.ncash_ia_uso i
             where i.dia > current_date - v_dias
             group by 1) d;
    r := r || jsonb_build_object('ia_dia', v);

    select coalesce(jsonb_object_agg(x.user_id, x.n), '{}'::jsonb) into v
      from (select i.user_id::text as user_id, sum(i.contagem) as n
              from public.ncash_ia_uso i
             where i.dia > current_date - 30
             group by 1) x;
    r := r || jsonb_build_object('ia_30d', v);
  exception when undefined_table or undefined_column then
    r := r || jsonb_build_object('ia_dia', '[]'::jsonb, 'ia_30d', '{}'::jsonb);
  end;

  -- OPEN FINANCE: tentativas de conectar banco, por banco e situação.
  begin
    select coalesce(jsonb_agg(to_jsonb(s)), '[]'::jsonb) into v
      from (select coalesce(nullif(btrim(o.banco), ''), 'Sem nome') as banco, o.status, count(*) as n,
                   count(distinct o.user_id) as pessoas
              from public.ncash_of_sessoes o
             where o.criado_em > now() - make_interval(days => v_dias)
             group by 1, 2) s;
    r := r || jsonb_build_object('openfinance', v);
  exception when undefined_table or undefined_column then
    r := r || jsonb_build_object('openfinance', '[]'::jsonb);
  end;

  -- CONTAS COMPARTILHADAS: quantos membros aceitos cada dono tem.
  begin
    select coalesce(jsonb_object_agg(x.dono, x.n), '{}'::jsonb) into v
      from (select m.dono_id::text as dono, count(*) as n
              from public.ncash_membros m where m.status = 'aceito' group by 1) x;
    r := r || jsonb_build_object('membros', v);
  exception when undefined_table or undefined_column then
    r := r || jsonb_build_object('membros', '{}'::jsonb);
  end;

  -- O REGISTRO DAS AÇÕES MANUAIS (só admin).
  if v_admin then
    select coalesce(jsonb_agg(to_jsonb(l) order by l.feito_em desc), '[]'::jsonb) into v
      from (select id, feito_em, autor_email, email, acao, dias, motivo,
                   antes ->> 'status' as status_antes, depois ->> 'status' as status_depois,
                   antes ->> 'plano' as plano_antes, depois ->> 'plano' as plano_depois,
                   antes ->> 'expira_em' as expira_antes, depois ->> 'expira_em' as expira_depois
              from public.ncash_admin_log order by feito_em desc limit 300) l;
    r := r || jsonb_build_object('log', v);
  else
    r := r || jsonb_build_object('log', '[]'::jsonb);
  end if;

  return r;
end;
$$;


-- ─────────────────────────────────────────────────────────────────────
-- 4. AS AÇÕES MANUAIS (só admin, sempre com motivo)
-- ─────────────────────────────────────────────────────────────────────
--   'dias'   → soma `p_dias` (1 a 400) à validade, contando de hoje se já
--              venceu, e põe a situação em 'ativa'. Serve para CORTESIA (e-mail
--              novo: cria a linha) e para ESTENDER quem já é cliente.
--   'plano'  → troca o plano (essencial | plus | premium). Não mexe na validade.
--   'cortar' → acesso acaba AGORA (situação 'cancelada', validade = agora).
--              ⚠️ Não devolve dinheiro: reembolso é na Kiwify.
create or replace function public.ncash_admin_acao(
  p_email  text,
  p_acao   text,
  p_dias   int  default null,
  p_plano  text default null,
  p_motivo text default null
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_email  text := lower(btrim(coalesce(p_email, '')));
  v_motivo text := btrim(coalesce(p_motivo, ''));
  v_antes  public.ncash_assinantes;
  v_depois public.ncash_assinantes;
  v_base   timestamptz;
begin
  if coalesce(public.hub_papel(), '') <> 'admin' then
    raise exception 'só o admin pode mexer no acesso' using errcode = '42501';
  end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'e-mail inválido';
  end if;
  if char_length(v_motivo) < 3 then
    raise exception 'escreva o motivo';
  end if;
  if p_plano is not null and p_plano not in ('essencial', 'plus', 'premium') then
    raise exception 'plano inválido';
  end if;

  select * into v_antes from public.ncash_assinantes where email = v_email for update;

  if p_acao = 'dias' then
    if p_dias is null or p_dias < 1 or p_dias > 400 then
      raise exception 'dias entre 1 e 400';
    end if;
    if v_antes.email is null then
      insert into public.ncash_assinantes (email, status, plano, expira_em, atualizado_em)
      values (v_email, 'ativa', coalesce(p_plano, 'essencial'), now() + make_interval(days => p_dias), now())
      returning * into v_depois;
    else
      v_base := greatest(coalesce(v_antes.expira_em, now()), now());
      update public.ncash_assinantes
         set status = 'ativa',
             plano = coalesce(p_plano, plano, 'essencial'),
             expira_em = v_base + make_interval(days => p_dias),
             atualizado_em = now()
       where email = v_email
      returning * into v_depois;
    end if;

  elsif p_acao = 'plano' then
    if v_antes.email is null then raise exception 'essa pessoa não está no NovareCash'; end if;
    if p_plano is null then raise exception 'escolha o plano'; end if;
    update public.ncash_assinantes set plano = p_plano, atualizado_em = now()
     where email = v_email returning * into v_depois;

  elsif p_acao = 'cortar' then
    if v_antes.email is null then raise exception 'essa pessoa não está no NovareCash'; end if;
    update public.ncash_assinantes set status = 'cancelada', expira_em = now(), atualizado_em = now()
     where email = v_email returning * into v_depois;

  else
    raise exception 'ação desconhecida';
  end if;

  insert into public.ncash_admin_log (autor_id, autor_email, email, acao, dias, motivo, antes, depois)
  values (auth.uid(), auth.email(), v_email, p_acao, p_dias, v_motivo,
          case when v_antes.email is null then null else to_jsonb(v_antes) end, to_jsonb(v_depois));

  return to_jsonb(v_depois);
end;
$$;


-- ─────────────────────────────────────────────────────────────────────
-- 5. PERMISSÕES
-- ─────────────────────────────────────────────────────────────────────
revoke all on function public.ncash_painel(int)                          from public, anon;
revoke all on function public.ncash_admin_acao(text, text, int, text, text) from public, anon;
grant execute on function public.ncash_painel(int)                          to authenticated;
grant execute on function public.ncash_admin_acao(text, text, int, text, text) to authenticated;
revoke all on function public.ncash_reais(jsonb, boolean) from anon;


-- ─────────────────────────────────────────────────────────────────────
-- 6. CONFERÊNCIA — tem de voltar as três funções e a tabela.
-- ─────────────────────────────────────────────────────────────────────
select
  to_regprocedure('public.ncash_painel(int)') is not null                             as funcao_painel,
  to_regprocedure('public.ncash_admin_acao(text,text,int,text,text)') is not null     as funcao_acao,
  to_regprocedure('public.ncash_reais(jsonb,boolean)') is not null                    as funcao_reais,
  to_regclass('public.ncash_admin_log') is not null                                   as tabela_log;
