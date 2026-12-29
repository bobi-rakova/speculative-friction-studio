"use client";

import { PURPOSES, ROLES, SECTORS, type Profile } from "@/lib/profile";

/** The optional "about your work" questions, for sign-up and the account page. */
export function ProfileFields({ value, onChange }: { value: Profile; onChange: (p: Profile) => void }) {
  const set = (patch: Partial<Profile>) => onChange({ ...value, ...patch });
  const toggle = (id: string) =>
    set({ purposes: value.purposes.includes(id) ? value.purposes.filter((p) => p !== id) : [...value.purposes, id] });

  return (
    <fieldset className="space-y-3 border-0 border-t border-rule p-0 pt-4">
      <legend className="float-left w-full p-0 text-sm font-medium">
        About your work <span className="font-normal text-muted">(optional)</span>
      </legend>
      <p className="hint clear-both !mt-0 pt-1">It helps us understand who the Studio is for. It&apos;s never shown on the site.</p>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="profile-role">Your role</label>
          <select id="profile-role" className="field" value={value.role} onChange={(e) => set({ role: e.target.value })}>
            <option value="">Choose…</option>
            {ROLES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="profile-sector">Sector</label>
          <select id="profile-sector" className="field" value={value.sector} onChange={(e) => set({ sector: e.target.value })}>
            <option value="">Choose…</option>
            {SECTORS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className="label" htmlFor="profile-org">Organization</label>
        <input id="profile-org" maxLength={200} autoComplete="organization" className="field"
          value={value.organization} onChange={(e) => set({ organization: e.target.value })} />
        <p className="hint">We&apos;ll fill it in on new artifacts. You can change it on each one.</p>
      </div>

      <div role="group" aria-labelledby="profile-purposes">
        <p id="profile-purposes" className="label">What brings you here?</p>
        <div className="flex flex-wrap gap-2">
          {PURPOSES.map((p) => {
            const on = value.purposes.includes(p.id);
            return (
              <button key={p.id} type="button" aria-pressed={on} onClick={() => toggle(p.id)}
                className={`rounded-full border px-3 py-1 text-sm transition ${on ? "border-ink bg-ink text-paper" : "border-rule bg-card hover:border-ink/40"}`}>
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      <label className="flex cursor-pointer items-start gap-3 pt-1 text-sm">
        <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[var(--color-ink)]" checked={value.updates}
          onChange={(e) => set({ updates: e.target.checked })} />
        <span>Email me about major new releases of the Studio. A few times a year at most. You can turn this off on your account page.</span>
      </label>
    </fieldset>
  );
}
