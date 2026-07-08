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

export type Education = {
  institution: string;
  degree: string;
  period: string;
};

export type Award = {
  title: string;
  description: string;
};

export type Certification = {
  name: string;
  issuer: string;
  description: string;
};

export type VeridatProject = {
  name: string;
  url: string;
  description: string;
  responsibilities: string[];
};

// ─── App Constants ────────────────────────────────────────────────────────────

export const APP_NAME = "QE Command Center";
export const APP_TAGLINE = "Quality Engineering at Scale";

// ─── Candidate Constants ──────────────────────────────────────────────────────

export const CANDIDATE_NAME = "Rao Muhammad Ali";
export const CANDIDATE_TITLE = "Software Quality Assurance Engineer";
export const CANDIDATE_COMPANY = "DaticsAI";
export const CANDIDATE_EMAIL = "raomali005@gmail.com";
export const CANDIDATE_PHONE = "(+92) 300-7228384";
export const CANDIDATE_LINKEDIN = "https://linkedin.com/in/raomuhammadali";
export const CANDIDATE_GITHUB = "https://github.com/raomuhammadali";
export const CANDIDATE_LOCATION = "Lahore, Pakistan";
export const CANDIDATE_SUMMARY =
  "Software Quality Assurance Engineer applying modern testing techniques with a clear understanding of the software development lifecycle. Experienced in functional, regression, usability, compatibility, and exploratory testing, using tools like Postman and JMeter to validate performance and quality. Takes a hands-on approach to testing, aiming to spot issues early and help deliver smooth, reliable releases.";

// ─── Navigation ───────────────────────────────────────────────────────────────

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

// ─── Skill Categories ─────────────────────────────────────────────────────────

export const skillCategories = [
  "Automation",
  "Performance",
  "API Testing",
  "Security",
  "Methodology",
  "DevOps",
];

// ─── Skills ───────────────────────────────────────────────────────────────────

export const SKILLS: Skill[] = [
  { name: "Manual Software Testing", level: 95, category: "Testing" },
  { name: "Functional Testing", level: 95, category: "Testing" },
  { name: "Regression Testing", level: 92, category: "Testing" },
  { name: "Exploratory Testing", level: 90, category: "Testing" },
  { name: "Usability Testing", level: 88, category: "Testing" },
  { name: "Compatibility Testing", level: 88, category: "Testing" },
  { name: "API Testing (Postman)", level: 93, category: "API" },
  { name: "Performance Testing (JMeter)", level: 82, category: "Performance" },
  { name: "Playwright", level: 88, category: "Automation" },
  { name: "Test Case & Bug Report (Jira/ClickUp)", level: 92, category: "Methodology" },
  { name: "SDLC", level: 90, category: "Methodology" },
  { name: "Agile / Scrum", level: 88, category: "Methodology" },
  { name: "Git Version Control", level: 85, category: "DevOps" },
  { name: "HTML / CSS / JavaScript", level: 80, category: "Development" },
  { name: "MySQL", level: 75, category: "Database" },
  { name: "MongoDB", level: 72, category: "Database" },
];

// ─── Experience ───────────────────────────────────────────────────────────────

export const EXPERIENCE: Experience[] = [
  {
    company: "DaticsAI",
    role: "Software Quality Assurance Engineer",
    period: "Oct 2025 – Present",
    description:
      "Core QA contributor collaborating with developers and product stakeholders throughout the development lifecycle.",
    highlights: [
      "Performed API testing to validate request/response behavior, data integrity, and error handling.",
      "Conducted extensive testing on Desktop applications across macOS, Linux, and Windows, ensuring platform compatibility and stability.",
      "Executed manual testing for Web and Mobile applications, covering functional, UI, and usability scenarios.",
      "Implemented test automation using Playwright, focusing on critical user flows, regression coverage and UI validation.",
      "Actively contributed as a core QA contributor, collaborating with developers and product stakeholders throughout the SDLC.",
    ],
  },
  {
    company: "DaticsAI",
    role: "Software Quality Assurance Engineer Intern",
    period: "Prior to Oct 2025",
    description:
      "Hands-on QA internship covering manual testing, API testing, and test documentation.",
    highlights: [
      "Conducted manual testing of web/mobile applications.",
      "Practiced API testing using Postman on dummy endpoints.",
      "Wrote test cases and bug reports.",
      "Assisted in QA tasks for mock or academic projects.",
    ],
  },
  {
    company: "Tech Hero",
    role: "Front-End Developer Intern",
    period: "Jun 2024 – Jun 2025",
    description:
      "Designed and developed responsive web applications for clients.",
    highlights: [
      "Designed and developed responsive and user-friendly websites using HTML, CSS, JavaScript, and jQuery.",
      "Collaborated with clients to understand project requirements and deliver customized front-end solutions.",
    ],
  },
];

// ─── Education ────────────────────────────────────────────────────────────────

export const EDUCATION: Education[] = [
  {
    institution: "COMSATS University Islamabad",
    degree: "Bachelor of Science in Software Engineering",
    period: "Feb 2021 – Mar 2025",
  },
];

// ─── Awards ───────────────────────────────────────────────────────────────────

export const AWARDS: Award[] = [
  {
    title: "Junior Vice President – Skill Development Society, CUI",
    description:
      "Awarded for successfully organizing the E-commerce & Financial Literacy Session held on October 25, 2023, in collaboration with Subtle Commerce. Recognized for leadership, coordination, and event management skills.",
  },
  {
    title: "Joint Secretary – CUI Sports Society",
    description:
      "Recognized for outstanding contributions as Joint Secretary of the Sports Society. Played a key role in planning, organizing, and managing university-level sports events.",
  },
];

// ─── Certifications ───────────────────────────────────────────────────────────

export const CERTIFICATIONS: Certification[] = [
  {
    name: "English Works Program",
    issuer: "U.S. Embassy, Pakistan",
    description: "6-Month English Language & Professional Skills Course",
  },
];

// ─── Veridat Project ──────────────────────────────────────────────────────────

export const VERIDAT_PROJECT: VeridatProject = {
  name: "Veridat Data Marketplace",
  url: "https://veridat-demo.daticsai.com/",
  description:
    "End-to-end testing of a data marketplace platform including Web, Desktop, and Admin Panel modules.",
  responsibilities: [
    "Performed end-to-end testing of a data marketplace platform including Web, Desktop, and Admin Panel modules.",
    "Tested complex dataset workflows such as large file uploads, folder handling, cloud imports (Google Drive, OneDrive), and download integrity.",
    "Validated malware scanning, encryption/decryption flows, and error handling during dataset processing.",
    "Tested Stripe payment and KYC flows for buyers and sellers, including onboarding, verification status updates, and admin-side validation.",
    "Verified authentication and security flows, including OTP verification, session handling, and role-based access control.",
    "Tested real-time chat functionality between buyers and sellers, ensuring correct message ordering and persistence.",
    "Reviewed transactional emails, branding elements, and notification workflows for accuracy and consistency.",
    "Reported and tracked issues in ClickUp, providing clear reproduction steps, expected vs actual results, and validation after fixes.",
  ],
};
