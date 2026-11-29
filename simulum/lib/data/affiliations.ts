/** Founding-team university affiliations + simulated member profiles for About. */

export type AffiliationId = "harvard" | "imperial" | "smu";

export type Affiliation = {
  id: AffiliationId;
  name: string;
  shortName: string;
  location: string;
  homeUrl: string;
  logoSrc: string;
  logoWidth: number;
  logoHeight: number;
};

export type TeamMember = {
  id: string;
  affiliationId: AffiliationId;
  name: string;
  initials: string;
  role: string;
  focus: string;
  avatarSrc: string;
};

export const FOUNDING_AFFILIATIONS: Affiliation[] = [
  {
    id: "harvard",
    name: "Harvard University",
    shortName: "Harvard",
    location: "Cambridge, Massachusetts, USA",
    homeUrl: "https://www.harvard.edu",
    logoSrc: "/affiliates/harvard.svg",
    logoWidth: 600,
    logoHeight: 165,
  },
  {
    id: "imperial",
    name: "Imperial College London",
    shortName: "Imperial (ICL)",
    location: "London, United Kingdom",
    homeUrl: "https://www.imperial.ac.uk",
    logoSrc: "/affiliates/imperial.png",
    logoWidth: 900,
    logoHeight: 99,
  },
  {
    id: "smu",
    name: "Singapore Management University",
    shortName: "SMU",
    location: "Singapore",
    homeUrl: "https://www.smu.edu.sg",
    logoSrc: "/affiliates/smu.png",
    logoWidth: 350,
    logoHeight: 547,
  },
];

/**
 * Simulated founding-team profiles (fictional). Used only for About page storytelling —
 * not real people and not institutional spokespeople.
 */
export const SIMULATED_TEAM: TeamMember[] = [
  // Harvard
  {
    id: "hv-mira",
    affiliationId: "harvard",
    name: "Mira Chen",
    initials: "MC",
    role: "Evidence epistemology",
    focus:
      "Designs how claims are summarised, scored, and presented without inventing backing facts.",
    avatarSrc: "/affiliates/members/mira-chen.jpg",
  },
  {
    id: "hv-jordan",
    affiliationId: "harvard",
    name: "Jordan Hale",
    initials: "JH",
    role: "Catalogue architecture",
    focus:
      "Owns deduplication fingerprints, related-evidence graphs, and the multilingual index layout.",
    avatarSrc: "/affiliates/members/jordan-hale.jpg",
  },
  {
    id: "hv-aisha",
    affiliationId: "harvard",
    name: "Aisha Rahman",
    initials: "AR",
    role: "Credibility metrics",
    focus:
      "Builds expandable rating rationales tied to live catalogue facts and original source URLs.",
    avatarSrc: "/affiliates/members/aisha-rahman.jpg",
  },
  // Imperial College London
  {
    id: "ic-elias",
    affiliationId: "imperial",
    name: "Elias Crowe",
    initials: "EC",
    role: "Hypothesis literature",
    focus:
      "Tracks simulation-hypothesis discourse across encyclopedias and academic-adjacent feeds.",
    avatarSrc: "/affiliates/members/elias-crowe.jpg",
  },
  {
    id: "ic-priya",
    affiliationId: "imperial",
    name: "Priya Natarajan",
    initials: "PN",
    role: "Signal processing",
    focus:
      "Tunes scan pipelines that merge retellings of the same claim and keep unique evidence counting.",
    avatarSrc: "/affiliates/members/priya-natarajan.jpg",
  },
  {
    id: "ic-tomoko",
    affiliationId: "imperial",
    name: "Tomoko Saito",
    initials: "TS",
    role: "Cross-lingual matching",
    focus:
      "Aligns foreign-language source text to the reader’s selected UI locale without mixed-language leaks.",
    avatarSrc: "/affiliates/members/tomoko-saito.jpg",
  },
  // Singapore Management University
  {
    id: "sm-wei",
    affiliationId: "smu",
    name: "Wei Lin Tan",
    initials: "WT",
    role: "Worldwide coverage",
    focus:
      "Expands forum and social source coverage across major languages and regional discussion hubs.",
    avatarSrc: "/affiliates/members/wei-lin-tan.jpg",
  },
  {
    id: "sm-samuel",
    affiliationId: "smu",
    name: "Samuel Ortiz",
    initials: "SO",
    role: "Source health",
    focus:
      "Monitors feed availability, UTC refresh stamps, and degraded-path recovery for the Sources tab.",
    avatarSrc: "/affiliates/members/samuel-ortiz.jpg",
  },
  {
    id: "sm-naomi",
    affiliationId: "smu",
    name: "Naomi Frost",
    initials: "NF",
    role: "Reader experience",
    focus:
      "Shapes localization, mobile HUD patterns, and the catalogue journey from home to claim detail.",
    avatarSrc: "/affiliates/members/naomi-frost.jpg",
  },
];

export function membersFor(affiliationId: AffiliationId): TeamMember[] {
  return SIMULATED_TEAM.filter((m) => m.affiliationId === affiliationId);
}
