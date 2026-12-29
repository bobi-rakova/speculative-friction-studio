/**
 * The optional details people share when they create an account. They're kept in the account's own
 * metadata in Supabase: the person can read and change them, nobody else can from the website, and the
 * team reads them through the private.accounts view (supabase/migrations). Never shown publicly.
 *
 * The values are codes, so answers can be counted. Change a label freely; renaming a code splits old
 * answers from new ones.
 */

export const ROLES = [
  { id: "research", label: "Researcher or academic" },
  { id: "product", label: "Product, design or engineering" },
  { id: "policy", label: "Policy, legal or governance" },
  { id: "civil_society", label: "Civil society or advocacy" },
  { id: "education", label: "Educator or student" },
  { id: "arts", label: "Artist, writer or curator" },
  { id: "other", label: "Something else" },
] as const;

export const SECTORS = [
  { id: "tech", label: "Tech company" },
  { id: "public", label: "Government or public sector" },
  { id: "academia", label: "University or research institute" },
  { id: "nonprofit", label: "Nonprofit or foundation" },
  { id: "health", label: "Health" },
  { id: "finance", label: "Finance" },
  { id: "media", label: "Media or culture" },
  { id: "other", label: "Other" },
] as const;

export const PURPOSES = [
  { id: "eval_pipeline", label: "Build an evaluation pipeline" },
  { id: "safety_rubric", label: "Build a safety rubric" },
  { id: "guardrail", label: "Build a guardrail" },
  { id: "safe_interface", label: "Build a safe interface" },
  { id: "workshop", label: "Run a workshop or class" },
  { id: "codesign", label: "Co-design with the people affected" },
  { id: "product_risks", label: "Map a product's risks" },
  { id: "policy", label: "Shape a policy or terms" },
  { id: "research", label: "Research" },
  { id: "art", label: "Art or storytelling" },
] as const;

export interface Profile {
  role: string;
  organization: string;
  sector: string;
  purposes: string[];
  /** Emails about major new releases of the Studio. Off unless they tick it. */
  updates: boolean;
}

export const EMPTY_PROFILE: Profile = { role: "", organization: "", sector: "", purposes: [], updates: false };

const pick = (v: unknown, from: readonly { id: string }[]) => (typeof v === "string" && from.some((x) => x.id === v) ? v : "");

/** Reads what's stored, ignoring anything that isn't one of today's answers. */
export function profileFrom(meta: Record<string, unknown> | undefined): Profile {
  const m = meta ?? {};
  return {
    role: pick(m.role, ROLES),
    organization: typeof m.organization === "string" ? m.organization.slice(0, 200) : "",
    sector: pick(m.sector, SECTORS),
    purposes: Array.isArray(m.purposes) ? m.purposes.filter((p) => pick(p, PURPOSES)) : [],
    updates: m.updates_opt_in === true,
  };
}

/** What to store. Records when the updates choice last changed, as a record of consent. */
export function profileMetadata(p: Profile, before?: Profile) {
  return {
    role: p.role,
    organization: p.organization.trim().slice(0, 200),
    sector: p.sector,
    purposes: p.purposes,
    updates_opt_in: p.updates,
    ...(before?.updates !== p.updates ? { updates_changed_at: new Date().toISOString() } : {}),
  };
}
