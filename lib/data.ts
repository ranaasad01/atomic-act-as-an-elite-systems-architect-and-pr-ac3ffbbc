export type NavLink = {
  label: string;
  href: string;
  type: "route" | "anchor";
  badge?: string;
};

export type Skill = {
  name: string;
  level: number;
  category: string;
};

export type Experience = {
  company: string;
  role: string;
  period: string;
  description: string;
  highlights: string[];
};

export const APP_NAME = "QE Command Center";
export const APP_TAGLINE = "Quality Engineering at Scale";
export const CANDIDATE_NAME = "Rao Muhammad Ali";
export const CANDIDATE_TITLE = "SQA Engineer";
export const CANDIDATE_COMPANY = "DaticsAI";
export const CANDIDATE_EMAIL = "raomuhammadali@example.com";
export const CANDIDATE_LINKEDIN = "https://linkedin.com/in/raomuhammadali";
export const CANDIDATE_GITHUB = "https://github.com/raomuhammadali";

export const navLinks: NavLink[] = [
  {
    label: "Mission Control",
    href: "/",
    type: "route",
  },
  {
    label: "Automation Suite",
    href: "/automation",
    type: "route",
    badge: "LIVE",
  },
  {
    label: "Pipeline Gate",
    href: "/pipeline",
    type: "route",
    badge: "CHAOS",
  },
  {
    label: "Methodology",
    href: "/methodology",
    type: "route",
  },
];

export const skillCategories = [
  "Automation",
  "Performance",
  "API Testing",
  "Security",
  "Methodology",
  "DevOps",
];