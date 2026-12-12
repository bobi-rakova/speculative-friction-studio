import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/chrome";
import { ArtifactView } from "@/components/artifact-view";
import { TEMPLATES } from "@/lib/templates";

export const metadata: Metadata = { title: "Templates" };

export default function TemplatesPage() {
  return (
    <>
      <PageHeader eyebrow="Templates" title="Start from a thing people already know how to read">
        Each template is a familiar document from everyday life, rewritten from the future. Three starters for product
        teams; more (news story, letter from the future, receipt, ad) are coming.
      </PageHeader>
      <section className="mx-auto grid max-w-6xl gap-10 px-5 lg:grid-cols-3">
        {TEMPLATES.map((t) => (
          <div key={t.id} className="flex flex-col">
            <div className="h-[340px] overflow-hidden rounded-lg bg-paper-deep p-5 [mask-image:linear-gradient(to_bottom,black_75%,transparent)]">
              <div className="origin-top scale-[0.72]">
                <ArtifactView
                  artifact={{
                    templateId: t.id,
                    title: t.defaultTitle,
                    frame: "",
                    passages: t.starter.map((s, i) => ({ ...s, id: `${t.id}-${i}` })),
                  }}
                />
              </div>
            </div>
            <p className="eyebrow mt-5">{t.kind}</p>
            <h2 className="mt-1 text-2xl font-semibold">{t.name}</h2>
            <p className="mt-2 flex-1 text-[15px] text-ink-soft">{t.description}</p>
            <p className="mt-3 text-sm text-muted"><span className="font-medium text-ink">Best for:</span> {t.bestFor}</p>
            <Link href={`/studio/new/?template=${t.id}`} className="btn-secondary mt-5 self-start">Use this template</Link>
          </div>
        ))}
      </section>
    </>
  );
}
