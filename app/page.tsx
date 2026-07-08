"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { Activity, AlertTriangle, ArrowRight, CheckCircle, ChevronRight, Circle, Clock, Code, FileCode, Code2 as Github, Briefcase as Linkedin, Mail, Shield, Sparkles, Terminal, Zap, GitBranch, Star, Eye, Search, Settings, Bell, Phone, MapPin } from 'lucide-react';
import {
  fadeInUp,
  fadeIn,
  staggerContainer,
  scaleIn,
  slideInLeft,
  slideInRight,
  springScale,
  glowPulse,
  terminalReveal,
} from "@/lib/motion";
import {
  CANDIDATE_NAME,
  CANDIDATE_TITLE,
  CANDIDATE_COMPANY,
  CANDIDATE_EMAIL,
  CANDIDATE_LINKEDIN,
  CANDIDATE_GITHUB,
  APP_NAME,
  APP_TAGLINE,
} from "@/lib/data";
import { useSystemStore } from "@/lib/store";

// ─── Inline data ────────────────────────────────────────────────────────────

const EXPERTISE_PILLARS = [
  {
    icon: "terminal",
    label: "Test Automation",
    desc: "Playwright E2E automation for critical flows, regression coverage, and UI validation across web and desktop platforms.",
    accent: "emerald",
    stat: "E2E",
    statLabel: "Playwright",
  },
  {
    icon: "activity",
    label: "Performance Testing",
    desc: "JMeter load and performance testing to validate system behavior under stress conditions and SLA thresholds.",
    accent: "cyan",
    stat: "JMeter",
    statLabel: "Load Tests",
  },
  {
    icon: "shield",
    label: "Security Testing",
    desc: "OTP verification, session handling, RBAC enforcement, malware scanning, and encryption/decryption validation.",
    accent: "amber",
    stat: "RBAC",
    statLabel: "Auth Flows",
  },
  {
    icon: "zap",
    label: "API Testing",
    desc: "Postman API request/response validation, data integrity checks, error handling, and endpoint verification.",
    accent: "violet",
    stat: "REST",
    statLabel: "Postman",
  },
  {
    icon: "code",
    label: "Manual & Exploratory",
    desc: "Functional, regression, usability, compatibility, and exploratory testing across web, mobile, and desktop.",
    accent: "rose",
    stat: "500+",
    statLabel: "Test Cases",
  },
  {
    icon: "gitbranch",
    label: "Bug Reporting",
    desc: "Structured bug reporting with clear reproduction steps, expected vs actual results, tracked in ClickUp and Jira.",
    accent: "sky",
    stat: "200+",
    statLabel: "Bugs Filed",
  },
];

const TECH_STACK = [
  { name: "Playwright", category: "Automation", level: 88 },
  { name: "Postman", category: "API", level: 93 },
  { name: "JMeter", category: "Performance", level: 82 },
  { name: "Manual Testing", category: "Testing", level: 95 },
  { name: "Functional Testing", category: "Testing", level: 95 },
  { name: "Regression Testing", category: "Testing", level: 92 },
  { name: "Exploratory Testing", category: "Testing", level: 90 },
  { name: "API Testing", category: "API", level: 93 },
  { name: "Git", category: "DevOps", level: 85 },
  { name: "Agile / Scrum", category: "Methodology", level: 88 },
  { name: "JavaScript", category: "Development", level: 80 },
  { name: "MySQL", category: "Database", level: 75 },
];

const EXPERIENCE_TIMELINE = [
  {
    company: "DaticsAI",
    role: "Software Quality Assurance Engineer",
    period: "Oct 2025 – Present",
    location: "Lahore, Pakistan",
    highlights: [
      "Validated API request/response behavior, data integrity, and error handling",
      "Conducted desktop testing across macOS, Linux, and Windows",
      "Executed manual web and mobile testing (functional, UI, usability)",
      "Implemented E2E test automation using Playwright for critical flows and regression coverage",
    ],
    accent: "emerald",
  },
  {
    company: "DaticsAI",
    role: "SQA Engineer Intern",
    period: "Prior to Oct 2025",
    location: "Lahore, Pakistan",
    highlights: [
      "Conducted manual web/mobile testing and Postman API testing",
      "Authored test cases and filed structured bug reports",
      "Gained hands-on experience across the full SDLC",
    ],
    accent: "cyan",
  },
  {
    company: "Tech Hero",
    role: "Front-End Developer Intern",
    period: "June 2024 – June 2025",
    location: "Pakistan",
    highlights: [
      "Built responsive web applications using HTML, CSS, JavaScript, and jQuery",
      "Collaborated with design and backend teams on feature delivery",
    ],
    accent: "amber",
  },
];

const VERIDAT_PROJECT = {
  name: "Veridat Data Marketplace",
  url: "https://veridat-demo.daticsai.com/",
  highlights: [
    "End-to-end testing across Web, Desktop, and Admin Panel modules",
    "Large file uploads, folder handling, cloud imports (Google Drive, OneDrive)",
    "Stripe payment, KYC flows, seller/buyer onboarding, and admin validations",
    "OTP verification, session handling, and role-based access control (RBAC)",
    "Real-time buyer/seller chat, message ordering, and transactional email workflows",
    "Malware scanning, encryption/decryption, and download integrity checks",
  ],
};

// ─── Icon resolver ───────────────────────────────────────────────────────────

function PillarIcon({ name, className }: { name: string; className?: string }) {
  const cls = className ?? "w-5 h-5";
  switch (name) {
    case "terminal": return <Terminal className={cls} />;
    case "activity": return <Activity className={cls} />;
    case "shield": return <Shield className={cls} />;
    case "zap": return <Zap className={cls} />;
    case "code": return <Code className={cls} />;
    case "gitbranch": return <GitBranch className={cls} />;
    default: return <Circle className={cls} />;
  }
}

// ─── Accent colour maps ──────────────────────────────────────────────────────

const ACCENT_BG: Record<string, string> = {
  emerald: "bg-emerald-500/15 border-emerald-500/30",
  cyan: "bg-cyan-500/15 border-cyan-500/30",
  amber: "bg-amber-500/15 border-amber-500/30",
  violet: "bg-violet-500/15 border-violet-500/30",
  rose: "bg-rose-500/15 border-rose-500/30",
  sky: "bg-sky-500/15 border-sky-500/30",
};

const ACCENT_ICON: Record<string, string> = {
  emerald: "bg-emerald-500/20 text-emerald-400",
  cyan: "bg-cyan-500/20 text-cyan-400",
  amber: "bg-amber-500/20 text-amber-400",
  violet: "bg-violet-500/20 text-violet-400",
  rose: "bg-rose-500/20 text-rose-400",
  sky: "bg-sky-500/20 text-sky-400",
};

const ACCENT_TEXT: Record<string, string> = {
  emerald: "text-emerald-400",
  cyan: "text-cyan-400",
  amber: "text-amber-400",
  violet: "text-violet-400",
  rose: "text-rose-400",
  sky: "text-sky-400",
};

const ACCENT_BAR: Record<string, string> = {
  Automation: "bg-emerald-500",
  API: "bg-cyan-500",
  Performance: "bg-amber-500",
  Testing: "bg-violet-500",
  DevOps: "bg-sky-500",
  Methodology: "bg-rose-500",
  Development: "bg-orange-500",
  Database: "bg-indigo-500",
};

const CATEGORY_BADGE: Record<string, string> = {
  Automation: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  API: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
  Performance: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  Testing: "bg-violet-500/15 text-violet-400 border-violet-500/30",
  DevOps: "bg-sky-500/15 text-sky-400 border-sky-500/30",
  Methodology: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  Development: "bg-orange-500/15 text-orange-400 border-orange-500/30",
  Database: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
};

// ─── Sparkline ───────────────────────────────────────────────────────────────

function Sparkline({ data, color = "#10b981" }: { data: number[]; color?: string }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 80;
  const h = 28;
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / range) * h;
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <svg width={w} height={h} className="opacity-80">
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ─── Live metric card ────────────────────────────────────────────────────────

function MetricCard({
  label,
  value,
  unit,
  sparkData,
  color,
  sub,
}: {
  label: string;
  value: number;
  unit: string;
  sparkData: number[];
  color: string;
  sub: string;
}) {
  return (
    <div className="rounded-xl border border-zinc-800/60 bg-zinc-900/50 backdrop-blur-sm p-4 flex flex-col gap-2 hover:border-zinc-700/60 transition-colors duration-200">
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono text-zinc-500 uppercase tracking-widest">{label}</span>
        <Sparkline data={sparkData} color={color} />
      </div>
      <div className="flex items-end gap-1">
        <span className="text-2xl font-bold text-zinc-100 tabular-nums">{value}</span>
        <span className="text-sm text-zinc-400 mb-0.5">{unit}</span>
      </div>
      <span className="text-xs text-zinc-500">{sub}</span>
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function HomePage() {
  const shouldReduceMotion = useReducedMotion();

  const systemHealth = useSystemStore((s) => s.systemHealth);
  const p99Latency = useSystemStore((s) => s.p99Latency);
  const passedCount = useSystemStore((s) => s.passedCount);
  const failedCount = useSystemStore((s) => s.failedCount);
  const throughputRps = useSystemStore((s) => s.throughputRps);
  const flakinessIndex = useSystemStore((s) => s.flakinessIndex);

  // Sparkline history
  const [latencyHistory, setLatencyHistory] = useState<number[]>([120, 135, 128, 142, 138, 155, 142]);
  const [rpsHistory, setRpsHistory] = useState<number[]>([2100, 2300, 2250, 2400, 2380, 2420, 2400]);
  const [healthHistory, setHealthHistory] = useState<number[]>([96, 97, 95, 98, 97, 96, 98]);

  useEffect(() => {
    const id = setInterval(() => {
      setLatencyHistory((h) => [...h.slice(-6), p99Latency + Math.round((Math.random() - 0.5) * 20)]);
      setRpsHistory((h) => [...h.slice(-6), throughputRps + Math.round((Math.random() - 0.5) * 200)]);
      setHealthHistory((h) => [...h.slice(-6), systemHealth + Math.round((Math.random() - 0.5) * 3)]);
    }, 2000);
    return () => clearInterval(id);
  }, [p99Latency, throughputRps, systemHealth]);

  const containerVariants: Variants = shouldReduceMotion
    ? { hidden: { opacity: 0 }, visible: { opacity: 1 } }
    : staggerContainer;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <motion.section
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="pt-28 pb-20"
      >
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: copy */}
          <motion.div variants={fadeInUp} className="space-y-6">
            {/* Status badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-xs font-mono tracking-widest uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Available for Opportunities
            </div>

            {/* Name */}
            <div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight">
                <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-emerald-300 bg-clip-text text-transparent">
                  {CANDIDATE_NAME}
                </span>
              </h1>
              <p className="mt-3 text-lg sm:text-xl text-zinc-300 font-medium">
                {CANDIDATE_TITLE}
              </p>
              <p className="mt-1 text-sm text-zinc-500 font-mono">
                {CANDIDATE_COMPANY} &middot; Lahore, Pakistan
              </p>
            </div>

            {/* Summary */}
            <p className="text-zinc-400 leading-relaxed max-w-xl">
              SQA Engineer skilled in modern testing techniques across the entire SDLC. Experienced
              in functional, regression, usability, compatibility, exploratory, and performance
              testing using Postman, JMeter, and Playwright.
            </p>

            {/* Contact links */}
            <div className="flex flex-wrap gap-3">
              <a
                href={`mailto:${CANDIDATE_EMAIL}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-zinc-700/60 bg-zinc-900/60 text-zinc-300 hover:text-emerald-400 hover:border-emerald-500/40 transition-all duration-200 text-sm"
              >
                <Mail className="w-4 h-4" />
                <span>{CANDIDATE_EMAIL}</span>
              </a>
              <a
                href="tel:+923007228384"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-zinc-700/60 bg-zinc-900/60 text-zinc-300 hover:text-cyan-400 hover:border-cyan-500/40 transition-all duration-200 text-sm"
              >
                <Phone className="w-4 h-4" />
                <span>(+92) 300-7228384</span>
              </a>
              <a
                href={CANDIDATE_LINKEDIN}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-zinc-700/60 bg-zinc-900/60 text-zinc-300 hover:text-sky-400 hover:border-sky-500/40 transition-all duration-200 text-sm"
              >
                <Linkedin className="w-4 h-4" />
                <span>LinkedIn</span>
              </a>
            </div>

            {/* CTA buttons */}
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/automation"
                className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-black font-semibold px-6 py-3 rounded-lg transition-all duration-200 text-sm shadow-lg shadow-emerald-500/20"
              >
                <Terminal className="w-4 h-4" />
                Automation Suite
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/pipeline"
                className="inline-flex items-center gap-2 border border-zinc-700 hover:border-emerald-500/50 px-6 py-3 rounded-lg text-zinc-300 hover:text-white transition-all duration-200 text-sm"
              >
                <GitBranch className="w-4 h-4" />
                Pipeline Gate
              </Link>
              <Link
                href="/methodology"
                className="inline-flex items-center gap-2 border border-zinc-700 hover:border-cyan-500/50 px-6 py-3 rounded-lg text-zinc-300 hover:text-white transition-all duration-200 text-sm"
              >
                <Shield className="w-4 h-4" />
                Methodology
              </Link>
            </div>
          </motion.div>

          {/* Right: live metrics */}
          <motion.div variants={slideInRight} className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono text-zinc-500 uppercase tracking-widest">Live System Telemetry</span>
              <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                STREAMING
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <MetricCard
                label="System Health"
                value={systemHealth}
                unit="%"
                sparkData={healthHistory}
                color="#10b981"
                sub="All systems nominal"
              />
              <MetricCard
                label="P99 Latency"
                value={p99Latency}
                unit="ms"
                sparkData={latencyHistory}
                color="#f59e0b"
                sub="API gateway avg"
              />
              <MetricCard
                label="Throughput"
                value={throughputRps}
                unit=" RPS"
                sparkData={rpsHistory}
                color="#06b6d4"
                sub="Simulated Poisson load"
              />
              <div className="rounded-xl border border-zinc-800/60 bg-zinc-900/50 backdrop-blur-sm p-4 flex flex-col gap-2 hover:border-zinc-700/60 transition-colors duration-200">
                <span className="text-xs font-mono text-zinc-500 uppercase tracking-widest">Test Results</span>
                <div className="flex items-center gap-4 mt-1">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span className="text-xl font-bold text-emerald-400 tabular-nums">{passedCount}</span>
                    <span className="text-xs text-zinc-500">passed</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-red-400" />
                    <span className="text-xl font-bold text-red-400 tabular-nums">{failedCount}</span>
                    <span className="text-xs text-zinc-500">failed</span>
                  </div>
                </div>
                <span className="text-xs text-zinc-500">Flakiness Index: {flakinessIndex.toFixed(2)}%</span>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* Divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-zinc-800 to-transparent mb-20" />

      {/* ── EXPERTISE PILLARS ─────────────────────────────────────────────── */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={containerVariants}
        className="mb-20"
      >
        <motion.div variants={fadeInUp} className="mb-10">
          <span className="inline-block text-xs font-mono text-emerald-400 tracking-widest uppercase mb-3 px-3 py-1 rounded-full border border-emerald-500/20 bg-emerald-500/5">
            Core Competencies
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-zinc-100">
            Expertise Pillars
          </h2>
          <p className="mt-2 text-zinc-400 max-w-xl">
            A full-spectrum quality engineering skill set — from manual exploratory testing to
            automated E2E pipelines and performance validation.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {EXPERTISE_PILLARS.map((pillar) => (
            <motion.div
              key={pillar.label}
              variants={scaleIn}
              whileHover={{ y: -4, scale: 1.02, transition: { type: "spring", stiffness: 100, damping: 15 } }}
              className={`relative rounded-xl border p-6 bg-zinc-900/50 backdrop-blur-sm cursor-default transition-colors duration-200 hover:bg-zinc-900/80 ${ACCENT_BG[pillar.accent]}`}
            >
              {/* Stat badge */}
              <div className="absolute top-4 right-4 text-right">
                <div className={`text-sm font-bold font-mono ${ACCENT_TEXT[pillar.accent]}`}>{pillar.stat}</div>
                <div className="text-[10px] text-zinc-500 font-mono">{pillar.statLabel}</div>
              </div>

              {/* Icon */}
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-4 ${ACCENT_ICON[pillar.accent]}`}>
                <PillarIcon name={pillar.icon} className="w-5 h-5" />
              </div>

              {/* Content */}
              <h3 className="text-base font-semibold text-zinc-100 mb-2">{pillar.label}</h3>
              <p className="text-sm text-zinc-400 leading-relaxed mt-2">{pillar.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-zinc-800 to-transparent mb-20" />

      {/* ── VERIDAT PROJECT ───────────────────────────────────────────────── */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={containerVariants}
        className="mb-20"
      >
        <motion.div variants={fadeInUp} className="mb-8">
          <span className="inline-block text-xs font-mono text-cyan-400 tracking-widest uppercase mb-3 px-3 py-1 rounded-full border border-cyan-500/20 bg-cyan-500/5">
            Key Project
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-zinc-100">
            Veridat Data Marketplace
          </h2>
          <p className="mt-2 text-zinc-400 max-w-xl">
            End-to-end quality assurance across Web, Desktop, and Admin Panel modules at DaticsAI.
          </p>
        </motion.div>

        <motion.div
          variants={fadeInUp}
          className="rounded-xl border border-cyan-500/20 bg-zinc-900/50 backdrop-blur-sm p-6 sm:p-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <h3 className="text-lg font-semibold text-zinc-100">{VERIDAT_PROJECT.name}</h3>
                <span className="text-xs font-mono px-2 py-0.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">LIVE</span>
              </div>
              <a
                href={VERIDAT_PROJECT.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-cyan-400 hover:text-cyan-300 font-mono transition-colors duration-200"
              >
                {VERIDAT_PROJECT.url}
              </a>
            </div>
            <a
              href={VERIDAT_PROJECT.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 transition-all duration-200 text-sm font-medium"
            >
              <Eye className="w-4 h-4" />
              View Project
            </a>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {VERIDAT_PROJECT.highlights.map((h, i) => (
              <div key={i} className="flex items-start gap-3">
                <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                <span className="text-sm text-zinc-300 leading-relaxed">{h}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </motion.section>

      {/* Divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-zinc-800 to-transparent mb-20" />

      {/* ── EXPERIENCE TIMELINE ───────────────────────────────────────────── */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={containerVariants}
        className="mb-20"
      >
        <motion.div variants={fadeInUp} className="mb-10">
          <span className="inline-block text-xs font-mono text-amber-400 tracking-widest uppercase mb-3 px-3 py-1 rounded-full border border-amber-500/20 bg-amber-500/5">
            Career History
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-zinc-100">
            Experience
          </h2>
        </motion.div>

        <div className="space-y-4">
          {EXPERIENCE_TIMELINE.map((exp, idx) => (
            <motion.div
              key={`${exp.company}-${idx}`}
              variants={fadeInUp}
              className={`rounded-xl border p-6 bg-zinc-900/50 backdrop-blur-sm hover:bg-zinc-900/80 transition-colors duration-200 ${ACCENT_BG[exp.accent]}`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
                <div>
                  <h3 className="text-base font-semibold text-zinc-100">{exp.role}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-sm font-medium ${ACCENT_TEXT[exp.accent]}`}>{exp.company}</span>
                    <span className="text-zinc-600">·</span>
                    <span className="text-sm text-zinc-500">{exp.location}</span>
                  </div>
                </div>
                <span className={`inline-flex items-center gap-1.5 text-xs font-mono px-3 py-1 rounded-full border ${ACCENT_BG[exp.accent]} ${ACCENT_TEXT[exp.accent]} shrink-0`}>
                  <Clock className="w-3 h-3" />
                  {exp.period}
                </span>
              </div>
              <ul className="space-y-2">
                {exp.highlights.map((h, hi) => (
                  <li key={hi} className="flex items-start gap-3">
                    <ChevronRight className={`w-4 h-4 mt-0.5 shrink-0 ${ACCENT_TEXT[exp.accent]}`} />
                    <span className="text-sm text-zinc-400 leading-relaxed">{h}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-zinc-800 to-transparent mb-20" />

      {/* ── TECH STACK ────────────────────────────────────────────────────── */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={containerVariants}
        className="mb-20"
      >
        <motion.div variants={fadeInUp} className="mb-10">
          <span className="inline-block text-xs font-mono text-violet-400 tracking-widest uppercase mb-3 px-3 py-1 rounded-full border border-violet-500/20 bg-violet-500/5">
            Tools &amp; Technologies
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-zinc-100">
            Tech Stack
          </h2>
          <p className="mt-2 text-zinc-400 max-w-xl">
            Proficiency levels based on hands-on project experience across the SDLC.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 gap-3">
          {TECH_STACK.map((skill) => (
            <motion.div
              key={skill.name}
              variants={fadeInUp}
              className="rounded-xl border border-zinc-800/60 bg-zinc-900/50 backdrop-blur-sm p-4 hover:border-zinc-700/60 transition-colors duration-200"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-zinc-200">{skill.name}</span>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${CATEGORY_BADGE[skill.category] ?? "bg-zinc-800 text-zinc-400 border-zinc-700"}`}>
                    {skill.category}
                  </span>
                </div>
                <span className="text-sm font-mono text-zinc-400">{skill.level}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                <motion.div
                  className={`h-full rounded-full ${ACCENT_BAR[skill.category] ?? "bg-zinc-500"}`}
                  initial={{ width: 0 }}
                  whileInView={{ width: `${skill.level}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-zinc-800 to-transparent mb-20" />

      {/* ── EDUCATION & AWARDS ────────────────────────────────────────────── */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={containerVariants}
        className="mb-20"
      >
        <motion.div variants={fadeInUp} className="mb-10">
          <span className="inline-block text-xs font-mono text-rose-400 tracking-widest uppercase mb-3 px-3 py-1 rounded-full border border-rose-500/20 bg-rose-500/5">
            Background
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-zinc-100">
            Education &amp; Awards
          </h2>
        </motion.div>

        <div className="grid sm:grid-cols-2 gap-4">
          {/* Education */}
          <motion.div
            variants={slideInLeft}
            className="rounded-xl border border-zinc-800/60 bg-zinc-900/50 backdrop-blur-sm p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Star className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-100">BS Software Engineering</h3>
                <p className="text-xs text-zinc-500">COMSATS University Islamabad</p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-zinc-400">
                <Clock className="w-3.5 h-3.5 text-zinc-600" />
                Feb 2021 – Mar 2025
              </div>
              <div className="flex items-center gap-2 text-sm text-zinc-400">
                <MapPin className="w-3.5 h-3.5 text-zinc-600" />
                Islamabad, Pakistan
              </div>
            </div>
          </motion.div>

          {/* Awards */}
          <motion.div
            variants={slideInRight}
            className="rounded-xl border border-zinc-800/60 bg-zinc-900/50 backdrop-blur-sm p-6 space-y-4"
          >
            <h3 className="text-sm font-semibold text-zinc-100 mb-2">Awards &amp; Activities</h3>
            {[
              {
                title: "Junior Vice President",
                org: "Skill Development Society, CUI",
                detail: "Organized E-commerce & Financial Literacy Session (Oct 2023)",
                color: "emerald",
              },
              {
                title: "Joint Secretary",
                org: "CUI Sports Society",
                detail: "Organized university sports events",
                color: "cyan",
              },
              {
                title: "English Works Program",
                org: "U.S. Embassy, Pakistan",
                detail: "6-Month intensive English language course",
                color: "amber",
              },
            ].map((award) => (
              <div key={award.title} className="flex items-start gap-3">
                <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${ACCENT_BAR["Automation"].replace("bg-emerald-500", `bg-${award.color}-500`)}`}
                  style={{ backgroundColor: award.color === "emerald" ? "#10b981" : award.color === "cyan" ? "#06b6d4" : "#f59e0b" }}
                />
                <div>
                  <p className="text-sm font-medium text-zinc-200">{award.title}</p>
                  <p className="text-xs text-zinc-500">{award.org}</p>
                  <p className="text-xs text-zinc-600 mt-0.5">{award.detail}</p>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      {/* Divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-zinc-800 to-transparent mb-20" />

      {/* ── CTA FOOTER ────────────────────────────────────────────────────── */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={fadeInUp}
        className="mb-24 text-center"
      >
        <div className="rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/5 via-zinc-900/50 to-cyan-500/5 backdrop-blur-sm p-10 sm:p-14">
          <span className="inline-block text-xs font-mono text-emerald-400 tracking-widest uppercase mb-4 px-3 py-1 rounded-full border border-emerald-500/20 bg-emerald-500/5">
            Explore the Command Center
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-zinc-100 mb-4">
            Dive Deeper into the QE Stack
          </h2>
          <p className="text-zinc-400 max-w-lg mx-auto mb-8 leading-relaxed">
            Explore the live automation suite, chaos engineering pipeline, and deep-tech testing
            methodology — all powered by real tooling and CV-accurate data.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/automation"
              className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-black font-semibold px-6 py-3 rounded-lg transition-all duration-200 text-sm shadow-lg shadow-emerald-500/20"
            >
              <Terminal className="w-4 h-4" />
              Automation Suite
            </Link>
            <Link
              href="/pipeline"
              className="inline-flex items-center gap-2 border border-zinc-700 hover:border-emerald-500/50 px-6 py-3 rounded-lg text-zinc-300 hover:text-white transition-all duration-200 text-sm"
            >
              <GitBranch className="w-4 h-4" />
              Pipeline Gate
            </Link>
            <Link
              href="/methodology"
              className="inline-flex items-center gap-2 border border-zinc-700 hover:border-cyan-500/50 px-6 py-3 rounded-lg text-zinc-300 hover:text-white transition-all duration-200 text-sm"
            >
              <Shield className="w-4 h-4" />
              Methodology
            </Link>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
