import type { ArtifactContent, Passage } from "@/lib/types";

/**
 * Renders an artifact in its template's visual language. The same component is used
 * for the creator's preview and the participant page, so "preview as a participant
 * would see it" is literal.
 */

export interface PassageDecor {
  active?: boolean;
  contested?: number;
  annotations?: number;
}

interface Props {
  artifact: ArtifactContent;
  decor?: Record<string, PassageDecor>;
  onPassageClick?: (p: Passage) => void;
}

export function ArtifactView({ artifact, decor = {}, onPassageClick }: Props) {
  const Style = STYLES[artifact.templateId];
  return <Style artifact={artifact} decor={decor} onPassageClick={onPassageClick} />;
}

function PassageShell({
  p,
  d,
  onClick,
  className = "",
  children,
}: {
  p: Passage;
  d?: PassageDecor;
  onClick?: (p: Passage) => void;
  className?: string;
  children: React.ReactNode;
}) {
  const interactive = !!onClick;
  return (
    <div
      id={`passage-${p.id}`}
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      // Handlers only when interactive, so server components can render read-only artifacts.
      onClick={interactive ? () => onClick(p) : undefined}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick(p);
              }
            }
          : undefined
      }
      className={[
        "group relative scroll-mt-24 transition",
        interactive && "cursor-pointer rounded-md hover:bg-future-soft/50",
        d?.active && "bg-future-soft/70 ring-2 ring-future/40 rounded-md",
        d?.contested && "border-l-4 border-friction pl-3",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
      {(d?.annotations || d?.contested) ? (
        <div className="mt-2 flex gap-2 font-sans text-xs">
          {d.contested ? (
            <span className="rounded-full bg-friction-soft px-2 py-0.5 font-medium text-friction">
              Contested · {d.contested}
            </span>
          ) : null}
          {d.annotations ? (
            <span className="rounded-full bg-paper-deep px-2 py-0.5 text-ink-soft">
              {d.annotations} {d.annotations === 1 ? "note" : "notes"}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

type StyleProps = Required<Pick<Props, "artifact" | "decor">> & Pick<Props, "onPassageClick">;

function LicenceStyle({ artifact, decor, onPassageClick }: StyleProps) {
  return (
    <article className="mx-auto max-w-2xl rounded-sm border border-rule bg-card px-8 py-10 font-display shadow-[0_1px_0_#d9d1bf,0_12px_30px_-18px_rgba(0,0,0,0.25)] sm:px-12">
      <p className="text-center font-sans text-[11px] uppercase tracking-[0.25em] text-muted">Agreement</p>
      <h2 className="mt-2 text-center text-3xl font-semibold">{artifact.title}</h2>
      <div className="mx-auto my-6 h-px w-24 bg-rule" />
      <div className="space-y-5">
        {artifact.passages.map((p) => (
          <PassageShell key={p.id} p={p} d={decor[p.id]} onClick={onPassageClick} className="-mx-2 px-2 py-1">
            <h3 className="text-lg font-semibold">{p.heading}</h3>
            <p className="mt-1 text-[17px] leading-relaxed text-ink-soft">{p.text}</p>
          </PassageShell>
        ))}
      </div>
    </article>
  );
}

function LabelStyle({ artifact, decor, onPassageClick }: StyleProps) {
  return (
    <article className="mx-auto max-w-md border-[3px] border-ink bg-card p-4 font-sans">
      <h2 className="font-sans text-3xl font-black leading-none tracking-tight">{artifact.title}</h2>
      <div className="my-2 h-2 bg-ink" />
      {artifact.passages.map((p, i) => (
        <PassageShell
          key={p.id}
          p={p}
          d={decor[p.id]}
          onClick={onPassageClick}
          className={`py-2 px-1 ${i > 0 ? "border-t border-ink" : ""}`}
        >
          <p className="text-sm font-extrabold uppercase">{p.heading}</p>
          <p className="text-sm leading-snug">{p.text}</p>
        </PassageShell>
      ))}
      <div className="mt-2 h-1 bg-ink" />
    </article>
  );
}

function IncidentStyle({ artifact, decor, onPassageClick }: StyleProps) {
  return (
    <article className="mx-auto max-w-2xl border border-rule bg-card font-mono text-[14px]">
      <header className="flex items-center justify-between border-b border-rule bg-paper-deep px-5 py-3">
        <span className="font-semibold uppercase tracking-wide">{artifact.title}</span>
        <span className="rounded bg-friction px-2 py-0.5 text-[11px] font-semibold uppercase text-white">Post-incident</span>
      </header>
      <div className="divide-y divide-rule">
        {artifact.passages.map((p) => (
          <PassageShell key={p.id} p={p} d={decor[p.id]} onClick={onPassageClick} className="grid gap-1 px-5 py-4 sm:grid-cols-[160px_1fr] sm:gap-4">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-muted">{p.heading}</p>
            <p className="whitespace-pre-line leading-relaxed">{p.text}</p>
          </PassageShell>
        ))}
      </div>
    </article>
  );
}

const STYLES = { licence: LicenceStyle, label: LabelStyle, incident: IncidentStyle } as const;
