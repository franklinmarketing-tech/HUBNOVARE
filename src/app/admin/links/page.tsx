import { notFound, redirect } from "next/navigation";
import { getPerfil } from "@/lib/perfil";
import { ConteudoLinks } from "./ConteudoLinks";

export const metadata = { title: "Links e acessos" };

/** /admin/links — o PDF de links e acessos dentro do painel. ⚠️ Só o papel admin (tem os e-mails de login). */
export default async function AdminLinksPage() {
  const perfil = await getPerfil();
  if (!perfil) redirect("/login?proximo=/admin/links");
  if (perfil.role !== "admin") notFound();
  return <ConteudoLinks />;
}
