/** Founding-team university affiliations shown on About. Logos hosted locally from Wikimedia Commons. */
export type Affiliation = {
  id: string;
  name: string;
  shortName: string;
  location: string;
  homeUrl: string;
  logoSrc: string;
  logoWidth: number;
  logoHeight: number;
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
