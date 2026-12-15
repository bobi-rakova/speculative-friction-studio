// One place for naming and links.
export const SITE = {
  name: "Speculative F(r)iction Studio",
  /** Shown in the header on small screens; the footer spells it out on every page. */
  shortName: "SF Studio",
  /** Planned domain (not registered yet). Used for metadata and absolute share links. */
  domain: "speculativefriction.tech",
  url: "https://speculativefriction.tech",
  tagline: "Build artifacts from possible futures. Debate them in the present.",
  description:
    "A studio where people build design fiction artifacts and invite others to annotate, contest and build on them, so the debate can feed back into real products and policy.",
  parent: { name: "Speculative Friction", url: "https://speculativefriction.org" },
  designFictionsUrl: "https://speculativefriction.org/designfictions",
  /** Where "Book a pilot sprint" on /pricing/ goes (a mailto: or booking link). The button is hidden while empty. */
  /** Bogdana's personal site, linked from her name at the top of /about/. */
  personalUrl: "https://bobirakova.com/" as string,
  contactUrl: "mailto:b.rakova@gmail.com?subject=Pilot%20design%20fiction%20sprint" as string,
};

export const NAV = [
  { href: "/library/", label: "Library" },
  { href: "/method/", label: "Research" },
  { href: "/templates/", label: "Templates" },
  { href: "/pricing/", label: "Pricing" },
  { href: "/about/", label: "About" },
  { href: "/studio/", label: "Studio" },
];
