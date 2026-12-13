import { site } from "@/lib/site";

export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
      {site.legalDraft && (
        <p className="mt-4 rounded-xl border border-coral/40 bg-coral/10 p-3 text-xs font-semibold">
          Texte-type : il doit être complété avec les informations réelles de la société et relu par un professionnel du droit avant la mise en ligne.
        </p>
      )}
      <div className="mt-6 space-y-4 leading-relaxed text-muted-foreground [&_h2]:mt-8 [&_h2]:text-lg [&_h2]:font-extrabold [&_h2]:text-foreground [&_li]:ml-5 [&_li]:list-disc [&_a]:font-semibold [&_a]:text-primary [&_a]:underline">{children}</div>
    </article>
  );
}
