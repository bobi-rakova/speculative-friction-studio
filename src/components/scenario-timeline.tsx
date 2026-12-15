import { AI_SCENARIOS, type ScenarioEvent } from "@/content/ai-scenarios";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatDate(e: ScenarioEvent): string {
  const [year, month, day] = e.date.split("-").map(Number);
  return e.precision === "day" ? `${day} ${MONTHS[month - 1]} ${year}` : `${MONTHS[month - 1]} ${year}`;
}

/** "yes" and "yes (…)" both count as confirmed; everything else is a caveat about the date itself. */
function isConfirmed(e: ScenarioEvent): boolean {
  return e.confirmed.startsWith("yes");
}
/** The bit worth showing next to a confirmed-but-annotated or unconfirmed date — "yes" alone shows nothing. */
function confirmNote(e: ScenarioEvent): string | null {
  return e.confirmed === "yes" ? null : e.confirmed.replace(/^yes\s*/, "");
}

function toDays(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y, m - 1, d || 1) / 86_400_000;
}

const N = AI_SCENARIOS.length;
const DAYS = AI_SCENARIOS.map((e) => toDays(e.date));
const MIN_DAY = Math.min(...DAYS);
const MAX_DAY = Math.max(...DAYS);
const SPAN = MAX_DAY - MIN_DAY;

/**
 * Position on the axis, 0-100. A pure elapsed-time scale puts ~10 of these
 * within days of each other on a 12-year axis — true, but on a page-width
 * track they'd overlap into one dot. A pure rank scale (evenly spaced) fits,
 * but looks fabricated: every gap the same width regardless of how close the
 * dates actually are. ALPHA blends the two — mostly true time, pulled toward
 * even spacing just enough that gaps stay legible — so the axis still reads
 * as "sparse, then suddenly a lot of this," which is the real shape of the
 * data, without requiring a scrollbar to see all of it.
 */
const ALPHA = 0.6;
const MIN_GAP = 2.5;
function layout(): number[] {
  const linear = DAYS.map((d) => ((d - MIN_DAY) / SPAN) * 100);
  const rank = DAYS.map((_, i) => (i / (N - 1)) * 100);
  const blended = linear.map((l, i) => ALPHA * l + (1 - ALPHA) * rank[i]);
  for (let i = 1; i < N; i++) {
    if (blended[i] < blended[i - 1] + MIN_GAP) blended[i] = blended[i - 1] + MIN_GAP;
  }
  if (blended[N - 1] > 100) {
    const scale = 100 / blended[N - 1];
    for (let i = 0; i < N; i++) blended[i] *= scale;
  }
  return blended;
}
const POSITION = layout();

const TICK_YEARS = [2014, 2016, 2018, 2020, 2022, 2024, 2025, 2026];
/**
 * Where 1 January of a year falls between the dots on either side of it, so a
 * dot is always to the right of its own year's label and left of the next.
 * 2014 starts before the first dot, so its label sits at the start of the axis.
 */
function tickPercent(year: number): number {
  const day = toDays(`${year}-01-01`);
  const next = DAYS.findIndex((d) => d >= day);
  if (next === 0) return 0;
  if (next === -1) return 100;
  const t = (day - DAYS[next - 1]) / (DAYS[next] - DAYS[next - 1]);
  return POSITION[next - 1] + t * (POSITION[next] - POSITION[next - 1]);
}
const TICKS = TICK_YEARS.map((year) => ({ year, percent: tickPercent(year) }));

/** Where the tooltip should anchor so it doesn't run off the track's edge. */
function anchor(percent: number): string {
  if (percent < 25) return "left-0";
  if (percent > 75) return "right-0";
  return "left-1/2 -translate-x-1/2";
}

const ENGAGEMENT_VALUES = AI_SCENARIOS.map((e) => e.engagementEstimate).filter((v): v is number => v != null);
const MIN_E = Math.min(...ENGAGEMENT_VALUES);
const MAX_E = Math.max(...ENGAGEMENT_VALUES);
const MIN_DOT = 8;
const MAX_DOT = 26;
/** Dot diameter on a log scale (reach spans 1K-10M) — unestimated entries render at the floor size. */
function dotSize(v: number | null): number {
  if (v == null) return MIN_DOT;
  const t = (Math.log10(v) - Math.log10(MIN_E)) / (Math.log10(MAX_E) - Math.log10(MIN_E));
  return Math.round(MIN_DOT + t * (MAX_DOT - MIN_DOT));
}

/**
 * AI scenarios actually published, 2014-today, placed on a (softened) time
 * axis — not evenly spaced — so the chart itself makes the homepage's point:
 * how much more of this there's been lately. Dot size is a rough reach
 * estimate (views, readers, citations); hover or tab a dot for a tooltip and
 * a link to the source, opened in a new tab. The same content, in full, is
 * also in the plain list below (never gated behind hover, and the only route
 * for keyboard/touch without precise aim). Static: computed once at build
 * time from src/content/ai-scenarios.ts, no client-side JS — the tooltip is
 * pure CSS (:hover / :focus-within).
 */
export function ScenarioTimeline() {
  return (
    <div className="font-sans mt-6">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-ink" aria-hidden /> Confirmed date
        </span>
        <span className="flex items-center gap-1.5">
          <span className="flex items-center gap-1" aria-hidden>
            <span className="h-1.5 w-1.5 rounded-full bg-ink/40" />
            <span className="h-3 w-3 rounded-full bg-ink/40" />
          </span>
          Dot size ≈ estimated reach (rough, often unmeasured)
        </span>
      </div>

      <div className="relative mt-10 h-9">
        <span className="absolute left-0 right-0 top-1/2 h-[2px] -translate-y-1/2 bg-rule" aria-hidden />
        {AI_SCENARIOS.map((e, i) => {
          const confirmed = isConfirmed(e);
          const note = confirmNote(e);
          const percent = POSITION[i];
          const size = dotSize(e.engagementEstimate);
          const hit = Math.max(26, size + 10);
          return (
            <span key={`${e.scenario}-${e.date}-${i}`} className="group absolute top-1/2" style={{ left: `${percent}%` }}>
              <button
                type="button"
                className="relative flex -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                style={{ width: hit, height: hit }}
                aria-describedby={`scenario-tip-${i}`}
              >
                <span
                  className={`rounded-full ring-2 ring-paper transition group-hover:scale-110 group-focus-within:scale-110 ${confirmed ? "bg-ink" : "bg-question"}`}
                  style={{ width: size, height: size }}
                  aria-hidden
                />
              </button>
              <div
                id={`scenario-tip-${i}`}
                role="tooltip"
                className={`invisible absolute bottom-full z-10 mb-2 w-60 rounded-md border border-rule bg-card p-3 text-left opacity-0 shadow-md transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 ${anchor(percent)}`}
              >
                <p className="font-mono text-xs text-muted">{formatDate(e)}</p>
                <p className="mt-1 text-sm font-semibold leading-snug">{e.scenario}</p>
                <p className="mt-1 text-xs text-ink-soft">{e.event}</p>
                <p className="mt-1 text-xs text-muted">{e.authors}</p>
                <p className="mt-1 text-xs text-muted">Reach: {e.estEngagement}</p>
                {note && <p className={`mt-1 text-xs ${confirmed ? "text-muted" : "text-question"}`}>{note}</p>}
                {e.later && (
                  <p className="mt-1 text-xs text-ink-soft">
                    {e.later.text}.{" "}
                    <a href={e.later.link} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                      Later version ↗
                    </a>
                  </p>
                )}
                <a
                  href={e.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-xs font-medium text-friction underline-offset-2 hover:underline"
                >
                  Open the source ↗
                </a>
              </div>
            </span>
          );
        })}
      </div>

      <div className="relative mt-1 h-4">
        {TICKS.map((t) => (
          <span key={t.year} className="absolute -translate-x-1/2 font-mono text-xs text-muted" style={{ left: `${t.percent}%` }}>
            {t.year}
          </span>
        ))}
      </div>

      {/* <details className="mt-6">
        <summary className="cursor-pointer text-sm font-medium text-muted hover:text-ink-soft">Read the list instead</summary>
        <ol className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {AI_SCENARIOS.map((e, i) => {
            const confirmed = isConfirmed(e);
            const note = confirmNote(e);
            return (
              <li key={`${e.scenario}-${e.date}-list-${i}`} className="rounded-lg border border-rule bg-card p-4">
                <p className="flex items-center gap-1.5 font-mono text-xs text-muted">
                  <span className={`h-2 w-2 rounded-full ${confirmed ? "bg-ink" : "bg-question"}`} aria-hidden />
                  {formatDate(e)}
                </p>
                <p className="mt-1.5 text-sm font-semibold leading-snug">{e.scenario}</p>
                <p className="mt-1.5 inline-block rounded-full bg-paper-deep px-2 py-0.5 text-xs font-medium text-muted">{e.format}</p>
                <p className="mt-2 text-[13px] leading-snug text-ink-soft">{e.event}</p>
                <p className="mt-1.5 text-[13px] text-muted">{e.authors}</p>
                <p className="mt-1.5 text-[13px] text-muted">first appeared on {e.firstAppeared}</p>
                <p className="mt-1.5 text-[13px] text-muted">
                  Reach: {e.estEngagement} — {e.engagementBasis}
                </p>
                {note && <p className={`mt-1.5 text-[13px] ${confirmed ? "text-muted" : "text-question"}`}>{note}</p>}
                <p className="mt-1.5 text-[11px] text-muted">Source: {e.source}</p>
                <a
                  href={e.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-block text-[13px] font-medium text-friction underline-offset-2 hover:underline"
                >
                  Open the source ↗
                </a>
              </li>
            );
          })}
        </ol>
      </details> */}
    </div>
  );
}
