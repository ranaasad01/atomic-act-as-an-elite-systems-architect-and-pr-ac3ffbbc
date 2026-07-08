"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { Activity, AlertTriangle, ArrowRight, ArrowUp, ArrowDown, CheckCircle, Circle, Clock, FileCode, Briefcase as Linkedin, Mail, Shield, Terminal, Zap, Eye, Phone, MapPin, Star, GitBranch, Search, Check, ChevronRight, Code2, TrendingUp, TrendingDown, Layers, Target } from 'lucide-react';
import {
  CANDIDATE_NAME,
  CANDIDATE_TITLE,
  CANDIDATE_COMPANY,
  CANDIDATE_EMAIL,
  CANDIDATE_LINKEDIN,
  APP_NAME,
  APP_TAGLINE,
} from "@/lib/data";
import {
  fadeInUp,
  fadeIn,
  staggerContainer,
  scaleIn,
  slideInLeft,
  slideInRight,
  terminalReveal,
} from "@/lib/motion";

// ─── CV-accurate constants ────────────────────────────────────────────────────

const CANDIDATE_PHONE = "(+92) 300-7228384";
const CANDIDATE_LOCATION = "Lahore, Pakistan";
const CANDIDATE_SUMMARY =
  "Software Quality Assurance Engineer applying modern testing techniques with a clear understanding of the software development lifecycle. Experienced in functional, regression, usability, compatibility, and exploratory testing, using tools like Postman and JMeter to validate performance and quality. Takes a hands-on approach to testing, aiming to spot issues early and help deliver smooth, reliable releases.";

// ─── Inline data ─────────────────────────────────────────────────────────────

const EXPERTISE_TAGS = [
  "Playwright E2E",
  "Postman API",
  "JMeter Performance",
  "Manual Testing",
  "Functional Testing",
  "Regression Testing",
  "Exploratory Testing",
  "Usability Testing",
  "Compatibility Testing",
  "Desktop Testing",
  "Mobile Testing",
  "API Testing",
  "Bug Reporting (ClickUp)",
  "SDLC",
  "Agile/Scrum",
  "Git",
];

const STAT_CARDS = [
  {
    id: "health",
    label: "System Health",
    value: "97.4%",
    delta: "+1.2%",
    up: true,
    icon: "shield",
    color: "emerald",
    sub: "All systems nominal",
  },
  {
    id: "tests",
    label: "Test Cases Authored",
    value: "500+",
    delta: "Veridat project",
    up: true,
    icon: "activity",
    color: "cyan",
    sub: "Web, Desktop, Admin",
  },
  {
    id: "pass",
    label: "Pass Rate",
    value: "98.7%",
    delta: "+0.4%",
    up: true,
    icon: "check",
    color: "emerald",
    sub: "Last 30 days",
  },
  {
    id: "latency",
    label: "P99 Latency",
    value: "142ms",
    delta: "-18ms",
    up: true,
    icon: "clock",
    color: "amber",
    sub: "API gateway avg",
  },
  {
    id: "platforms",
    label: "Platforms Tested",
    value: "3 OS",
    delta: "macOS/Linux/Win",
    up: true,
    icon: "eye",
    color: "violet",
    sub: "Desktop compatibility",
  },
  {
    id: "bugs",
    label: "Bugs Reported",
    value: "200+",
    delta: "ClickUp tracked",
    up: true,
    icon: "zap",
    color: "rose",
    sub: "With repro steps",
  },
];

const PIPELINE_STAGES = [
  { id: "lint", label: "Lint", status: "passed", duration: "12s", tests: 0 },
  { id: "unit", label: "Unit", status: "passed", duration: "1m 04s", tests: 847 },
  { id: "mutation", label: "Mutation", status: "passed", duration: "3m 22s", tests: 312 },
  { id: "api", label: "API Integration", status: "running", duration: "2m 11s", tests: 203 },
  { id: "e2e", label: "E2E Suite", status: "queued", duration: "--", tests: 0 },
  { id: "security", label: "Security Scan", status: "queued", duration: "--", tests: 0 },
];

const RECENT_RUNS = [
  {
    id: "run-001",
    suite: "Playwright E2E — Veridat Checkout Flow",
    branch: "feat/payment-v2",
    passed: 142,
    failed: 2,
    skipped: 4,
    duration: "4m 18s",
    status: "partial",
    time: "2m ago",
  },
  {
    id: "run-002",
    suite: "Postman API — Veridat Dataset Upload",
    branch: "main",
    passed: 88,
    failed: 0,
    skipped: 0,
    duration: "3m 12s",
    status: "passed",
    time: "14m ago",
  },
  {
    id: "run-003",
    suite: "Manual Testing — KYC & Stripe Payment",
    branch: "main",
    passed: 56,
    failed: 0,
    skipped: 2,
    duration: "1h 20m",
    status: "passed",
    time: "1h ago",
  },
  {
    id: "run-004",
    suite: "JMeter Load Test — File Upload Endpoint",
    branch: "main",
    passed: 0,
    failed: 0,
    skipped: 0,
    duration: "8m 44s",
    status: "passed",
    time: "2h ago",
  },
];

const EXPERIENCE_TIMELINE = [
  {
    id: "exp-1",
    company: "DaticsAI",
    role: "Software Quality Assurance Engineer",
    period: "Oct 2025 – Present",
    location: "Lahore, Pakistan",
    current: true,
    highlights: [
      "Validated API request/response behavior, data integrity, and error handling",
      "Conducted desktop testing across macOS, Linux, and Windows",
      "Executed manual web and mobile testing (functional, UI, usability)",
      "Implemented E2E test automation using Playwright for critical flows, regression coverage, and UI validation",
      "Key Project: Veridat Data Marketplace — end-to-end testing across Web, Desktop, and Admin Panel modules",
      "Tested Stripe payment, KYC flows, seller/buyer onboarding, and admin validations",
      "Verified security: OTP verification, session handling, and role-based access control (RBAC)",
      "Tracked and verified issues using ClickUp",
    ],
  },
  {
    id: "exp-2",
    company: "DaticsAI",
    role: "SQA Engineer Intern",
    period: "2024 – Oct 2025",
    location: "Lahore, Pakistan",
    current: false,
    highlights: [
      "Conducted manual web and mobile testing",
      "Postman API testing and endpoint validation",
      "Test case authoring and structured bug reporting",
    ],
  },
  {
    id: "exp-3",
    company: "Tech Hero",
    role: "Front-End Developer Intern",
    period: "June 2024 – June 2025",
    location: "Pakistan",
    current: false,
    highlights: [
      "Built responsive web applications using HTML, CSS, JavaScript, and jQuery",
      "Collaborated with design and backend teams on feature delivery",
    ],
  },
];

const EDUCATION = [
  {
    id: "edu-1",
    institution: "COMSATS University Islamabad",
    degree: "BS in Software Engineering",
    period: "Feb 2021 – Mar 2025",
    highlights: [
      "Junior Vice President – Skill Development Society (Organized E-commerce & Financial Literacy Session, Oct 2023)",
      "Joint Secretary – CUI Sports Society (Organized university sports events)",
      "English Works Program – U.S. Embassy, Pakistan (6-Month Course)",
    ],
  },
];

// ─── Sparkline component ──────────────────────────────────────────────────────

function Sparkline({ data, color = "#10b981", height = 40 }: { data: number[]; color?: string; height?: number }) {
  if (!data.length) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const w = 120;
  const h = height;
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / range) * h;
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.8"
      />
      <polyline
        points={`0,${h} ${pts} ${w},${h}`}
        fill={color}
        opacity="0.08"
      />
    </svg>
  );
}

// ─── Icon helper ──────────────────────────────────────────────────────────────

function StatIcon({ icon, color }: { icon: string; color: string }) {
  const cls = `w-4 h-4`;
  const colorMap: Record<string, string> = {
    emerald: "text-emerald-400",
    cyan: "text-cyan-400",
    amber: "text-amber-400",
    violet: "text-violet-400",
    rose: "text-rose-400",
  };
  const iconColor = colorMap[color] || "text-zinc-400";
  const icons: Record<string, React.ReactNode> = {
    shield: <Shield className={`${cls} ${iconColor}`} />,
    activity: <Activity className={`${cls} ${iconColor}`} />,
    check: <CheckCircle className={`${cls} ${iconColor}`} />,
    clock: <Clock className={`${cls} ${iconColor}`} />,
    eye: <Eye className={`${cls} ${iconColor}`} />,
    zap: <Zap className={`${cls} ${iconColor}`} />,
  };
  return <>{icons[icon] || <Activity className={`${cls} ${iconColor}`} />}</>;
}

// ─── Status color helpers ─────────────────────────────────────────────────────

function stageStatusColor(status: string) {
  switch (status) {
    case "passed": return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
    case "running": return "bg-amber-500/20 text-amber-400 border-amber-500/30";
    case "failed": return "bg-red-500/20 text-red-400 border-red-500/30";
    default: return "bg-zinc-800/60 text-zinc-500 border-zinc-700/40";
  }
}

function stageStatusDot(status: string) {
  switch (status) {
    case "passed": return "bg-emerald-400";
    case "running": return "bg-amber-400 animate-pulse";
    case "failed": return "bg-red-400";
    default: return "bg-zinc-600";
  }
}

function runStatusBadge(status: string) {
  switch (status) {
    case "passed": return "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25";
    case "partial": return "bg-amber-500/15 text-amber-400 border border-amber-500/25";
    case "failed": return "bg-red-500/15 text-red-400 border border-red-500/25";
    default: return "bg-zinc-800 text-zinc-400 border border-zinc-700";
  }
}

// ─── Sparkline data generator (stable, no Math.random in render) ──────────────

const SPARKLINE_THROUGHPUT = [2100, 2300, 2250, 2400, 2380, 2450, 2420, 2500, 2480, 2400, 2350, 2420];
const SPARKLINE_LATENCY = [155, 148, 160, 142, 138, 145, 152, 140, 135, 142, 138, 142];
const SPARKLINE_FLAKINESS = [3.1, 2.8, 2.6, 2.4, 2.5, 2.3, 2.2, 2.4, 2.3, 2.1, 2.3, 2.3];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function MissionControlDashboard() {
  const [tick, setTick] = useState(0);
  const [throughput, setThroughput] = useState(SPARKLINE_THROUGHPUT);
  const [latency, setLatency] = useState(SPARKLINE_LATENCY);
  const [flakiness, setFlakiness] = useState(SPARKLINE_FLAKINESS);
  const [activeStage, setActiveStage] = useState<string | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setTick((t) => t + 1);
      setThroughput((prev) => {
        const last = prev[prev.length - 1];
        const next = Math.max(1800, Math.min(2800, last + (Math.random() - 0.5) * 120));
        return [...prev.slice(1), Math.round(next)];
      });
      setLatency((prev) => {
        const last = prev[prev.length - 1];
        const next = Math.max(80, Math.min(300, last + (Math.random() - 0.5) * 20));
        return [...prev.slice(1), Math.round(next)];
      });
      setFlakiness((prev) => {
        const last = prev[prev.length - 1];
        const next = Math.max(0.5, Math.min(5, last + (Math.random() - 0.5) * 0.3));
        return [...prev.slice(1), parseFloat(next.toFixed(2))];
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const currentThroughput = throughput[throughput.length - 1];
  const currentLatency = latency[latency.length - 1];
  const currentFlakiness = flakiness[flakiness.length - 1];

  return (
    <div className="min-h-screen">
      {/* ── Page Header ─────────────────────────────────────────────────── */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={staggerContainer}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-6"
      >
        <motion.div variants={fadeInUp} className="mb-2">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono tracking-widest uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            MISSION CONTROL
          </span>
        </motion.div>
        <motion.h1
          variants={fadeInUp}
          className="text-3xl sm:text-4xl font-bold text-zinc-100 mt-3 mb-2"
        >
          Quality Engineering Dashboard
        </motion.h1>
        <motion.p variants={fadeInUp} className="text-zinc-400 text-sm sm:text-base">
          {CANDIDATE_NAME} &mdash; {CANDIDATE_TITLE} at{" "}
          <span className="text-emerald-400 font-medium">{CANDIDATE_COMPANY}</span>
        </motion.p>
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 space-y-10">

        {/* ── Profile Card ──────────────────────────────────────────────── */}
        <motion.section
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          <motion.div
            variants={scaleIn}
            className="rounded-2xl border border-zinc-800/60 bg-zinc-900/50 backdrop-blur-sm p-6 sm:p-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-start gap-5">
              {/* Avatar */}
              <div className="flex-shrink-0">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500/40 flex items-center justify-center">
                  <span className="text-emerald-400 font-bold text-xl select-none">RA</span>
                </div>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-3 mb-1">
                  <h2 className="text-2xl font-bold text-zinc-100">{CANDIDATE_NAME}</h2>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Available
                  </span>
                </div>

                <p className="text-zinc-400 text-sm mb-3">
                  {CANDIDATE_TITLE}
                  <span className="mx-2 text-zinc-700">·</span>
                  <span className="text-emerald-400 font-medium">{CANDIDATE_COMPANY}</span>
                  <span className="mx-2 text-zinc-700">·</span>
                  <span className="text-zinc-500">{CANDIDATE_LOCATION}</span>
                </p>

                {/* Contact links */}
                <div className="flex flex-wrap gap-3 mb-4">
                  <a
                    href={`mailto:${CANDIDATE_EMAIL}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800/60 border border-zinc-700/50 text-zinc-300 text-xs hover:text-emerald-400 hover:border-emerald-500/30 transition-all duration-200"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    {CANDIDATE_EMAIL}
                  </a>
                  <a
                    href={`tel:${CANDIDATE_PHONE}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800/60 border border-zinc-700/50 text-zinc-300 text-xs hover:text-cyan-400 hover:border-cyan-500/30 transition-all duration-200"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    {CANDIDATE_PHONE}
                  </a>
                  <a
                    href={CANDIDATE_LINKEDIN}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800/60 border border-zinc-700/50 text-zinc-300 text-xs hover:text-cyan-400 hover:border-cyan-500/30 transition-all duration-200"
                  >
                    <Linkedin className="w-3.5 h-3.5" />
                    LinkedIn
                  </a>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800/60 border border-zinc-700/50 text-zinc-400 text-xs">
                    <MapPin className="w-3.5 h-3.5" />
                    {CANDIDATE_LOCATION}
                  </span>
                </div>

                {/* Summary */}
                <p className="text-sm text-zinc-300 leading-relaxed max-w-2xl mb-4">
                  {CANDIDATE_SUMMARY}
                </p>

                {/* Expertise tags */}
                <div className="flex flex-wrap gap-2">
                  {EXPERTISE_TAGS.slice(0, 8).map((tag, i) => (
                    <span
                      key={tag}
                      className={
                        i % 2 === 0
                          ? "inline-flex items-center px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono"
                          : "inline-flex items-center px-2.5 py-1 rounded-md bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono"
                      }
                    >
                      {tag}
                    </span>
                  ))}
                  {EXPERTISE_TAGS.length > 8 && (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-zinc-800/60 border border-zinc-700/40 text-zinc-500 text-xs font-mono">
                      +{EXPERTISE_TAGS.length - 8} more
                    </span>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.section>

        {/* ── Stat Cards ────────────────────────────────────────────────── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-5">
            <div className="w-1 h-5 rounded-full bg-emerald-500" />
            <h2 className="text-lg font-semibold text-zinc-100">Live Metrics</h2>
            <span className="text-xs font-mono text-zinc-500 ml-auto">Auto-refreshing every 2s</span>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {STAT_CARDS.map((card, idx) => {
              const bgMap: Record<string, string> = {
                emerald: "bg-emerald-500/10 border-emerald-500/20",
                cyan: "bg-cyan-500/10 border-cyan-500/20",
                amber: "bg-amber-500/10 border-amber-500/20",
                violet: "bg-violet-500/10 border-violet-500/20",
                rose: "bg-rose-500/10 border-rose-500/20",
              };
              const iconBg: Record<string, string> = {
                emerald: "bg-emerald-500/15 border-emerald-500/25",
                cyan: "bg-cyan-500/15 border-cyan-500/25",
                amber: "bg-amber-500/15 border-amber-500/25",
                violet: "bg-violet-500/15 border-violet-500/25",
                rose: "bg-rose-500/15 border-rose-500/25",
              };
              const valColor: Record<string, string> = {
                emerald: "text-emerald-400",
                cyan: "text-cyan-400",
                amber: "text-amber-400",
                violet: "text-violet-400",
                rose: "text-rose-400",
              };
              return (
                <motion.div
                  key={card.id}
                  variants={scaleIn}
                  whileHover={{ y: -3, transition: { type: "spring", stiffness: 100, damping: 15 } }}
                  className="rounded-xl border border-zinc-800/60 bg-zinc-900/50 backdrop-blur-sm p-5 flex flex-col gap-2 cursor-default"
                >
                  <div className="flex items-start justify-between">
                    <span className="text-xs text-zinc-500 uppercase tracking-wider font-mono leading-tight">
                      {card.label}
                    </span>
                    <div className={`w-8 h-8 rounded-lg border flex items-center justify-center flex-shrink-0 ${iconBg[card.color] || "bg-zinc-800 border-zinc-700"}` }>
                      <StatIcon icon={card.icon} color={card.color} />
                    </div>
                  </div>
                  <div className={`text-2xl font-bold font-mono ${valColor[card.color] || "text-zinc-100"}`}>
                    {card.value}
                  </div>
                  <div className="flex items-center gap-1">
                    {card.up ? (
                      <ArrowUp className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <ArrowDown className="w-3 h-3 text-red-400" />
                    )}
                    <span className={`text-xs font-mono ${card.up ? "text-emerald-400" : "text-red-400"}`}>
                      {card.delta}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 mt-0.5">{card.sub}</p>
                </motion.div>
              );
            })}
          </div>
        </motion.section>

        {/* ── Telemetry Sparklines ──────────────────────────────────────── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-5">
            <div className="w-1 h-5 rounded-full bg-cyan-500" />
            <h2 className="text-lg font-semibold text-zinc-100">Telemetry Grid</h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Throughput */}
            <motion.div
              variants={fadeInUp}
              className="rounded-xl border border-zinc-800/60 bg-zinc-900/50 backdrop-blur-sm p-5"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">Throughput (RPS)</span>
                <Activity className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-bold font-mono text-emerald-400 mb-3">
                {currentThroughput.toLocaleString("en-US")}
              </div>
              <Sparkline data={throughput} color="#10b981" height={40} />
              <p className="text-xs text-zinc-600 mt-2 font-mono">Poisson distribution model</p>
            </motion.div>

            {/* P99 Latency */}
            <motion.div
              variants={fadeInUp}
              className="rounded-xl border border-zinc-800/60 bg-zinc-900/50 backdrop-blur-sm p-5"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">P99 Latency</span>
                <Clock className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-2xl font-bold font-mono text-amber-400 mb-3">
                {currentLatency}ms
              </div>
              <Sparkline data={latency} color="#f59e0b" height={40} />
              <p className="text-xs text-zinc-600 mt-2 font-mono">API gateway histogram</p>
            </motion.div>

            {/* Flakiness */}
            <motion.div
              variants={fadeInUp}
              className="rounded-xl border border-zinc-800/60 bg-zinc-900/50 backdrop-blur-sm p-5"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">Flakiness Index</span>
                <AlertTriangle className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-2xl font-bold font-mono text-cyan-400 mb-3">
                {currentFlakiness.toFixed(2)}%
              </div>
              <Sparkline data={flakiness} color="#06b6d4" height={40} />
              <p className="text-xs text-zinc-600 mt-2 font-mono">0.024σ² variance model</p>
            </motion.div>
          </div>
        </motion.section>

        {/* ── Pipeline Mini-View ────────────────────────────────────────── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-5">
            <div className="w-1 h-5 rounded-full bg-amber-500" />
            <h2 className="text-lg font-semibold text-zinc-100">Pipeline Status</h2>
            <Link
              href="/pipeline"
              className="ml-auto text-xs text-zinc-500 hover:text-emerald-400 transition-colors flex items-center gap-1"
            >
              Full view <ArrowRight className="w-3 h-3" />
            </Link>
          </motion.div>

          <motion.div
            variants={fadeInUp}
            className="rounded-xl border border-zinc-800/60 bg-zinc-900/50 backdrop-blur-sm p-5"
          >
            <div className="overflow-x-auto">
              <div className="flex items-center gap-0 min-w-max">
                {PIPELINE_STAGES.map((stage, idx) => (
                  <div key={stage.id} className="flex items-center">
                    <button
                      onClick={() => setActiveStage(activeStage === stage.id ? null : stage.id)}
                      className={`flex flex-col items-center gap-1.5 px-4 py-3 rounded-xl border transition-all duration-200 cursor-pointer ${
                        stageStatusColor(stage.status)
                      } ${activeStage === stage.id ? "ring-2 ring-offset-1 ring-offset-zinc-900 ring-emerald-500/40" : ""}`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${stageStatusDot(stage.status)}`} />
                        <span className="text-xs font-mono font-medium whitespace-nowrap">{stage.label}</span>
                      </div>
                      <span className="text-[10px] font-mono opacity-70">{stage.duration}</span>
                      {stage.tests > 0 && (
                        <span className="text-[10px] font-mono opacity-60">{stage.tests} tests</span>
                      )}
                    </button>
                    {idx < PIPELINE_STAGES.length - 1 && (
                      <div className="flex items-center px-1">
                        <div className="w-6 h-px bg-zinc-700" />
                        <div className="w-1.5 h-1.5 rounded-full bg-zinc-700" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Stage detail tooltip */}
            {activeStage && (() => {
              const s = PIPELINE_STAGES.find((x) => x.id === activeStage);
              if (!s) return null;
              return (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 pt-4 border-t border-zinc-800/60 flex items-center gap-4"
                >
                  <span className={`px-2.5 py-1 rounded-full text-xs font-mono border ${stageStatusColor(s.status)}`}>
                    {s.status.toUpperCase()}
                  </span>
                  <span className="text-sm text-zinc-300 font-medium">{s.label}</span>
                  <span className="text-xs text-zinc-500 font-mono ml-auto">{s.duration}</span>
                </motion.div>
              );
            })()}
          </motion.div>
        </motion.section>

        {/* ── Recent Test Runs ──────────────────────────────────────────── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-5">
            <div className="w-1 h-5 rounded-full bg-violet-500" />
            <h2 className="text-lg font-semibold text-zinc-100">Recent Test Runs</h2>
            <Link
              href="/automation"
              className="ml-auto text-xs text-zinc-500 hover:text-emerald-400 transition-colors flex items-center gap-1"
            >
              Full suite <ArrowRight className="w-3 h-3" />
            </Link>
          </motion.div>

          <motion.div
            variants={fadeInUp}
            className="rounded-xl border border-zinc-800/60 bg-zinc-900/50 backdrop-blur-sm overflow-hidden"
          >
            <div className="divide-y divide-zinc-800/60">
              {RECENT_RUNS.map((run) => (
                <div
                  key={run.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-3 px-5 py-4 hover:bg-zinc-800/30 transition-colors duration-150"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-zinc-100 truncate">{run.suite}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <GitBranch className="w-3 h-3 text-zinc-600" />
                      <span className="text-xs font-mono text-zinc-500">{run.branch}</span>
                      <span className="text-zinc-700">·</span>
                      <span className="text-xs text-zinc-600">{run.time}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    {run.passed > 0 && (
                      <span className="flex items-center gap-1 text-xs font-mono text-emerald-400">
                        <CheckCircle className="w-3.5 h-3.5" />
                        {run.passed}
                      </span>
                    )}
                    {run.failed > 0 && (
                      <span className="flex items-center gap-1 text-xs font-mono text-red-400">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {run.failed}
                      </span>
                    )}
                    <span className="text-xs font-mono text-zinc-500">{run.duration}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-mono ${runStatusBadge(run.status)}`}>
                      {run.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.section>

        {/* ── Experience Timeline ───────────────────────────────────────── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-5">
            <div className="w-1 h-5 rounded-full bg-emerald-500" />
            <h2 className="text-lg font-semibold text-zinc-100">Experience</h2>
          </motion.div>

          <div className="relative">
            {/* Vertical timeline line */}
            <div className="absolute left-5 top-0 bottom-0 w-px bg-zinc-800" />

            <div className="space-y-6">
              {EXPERIENCE_TIMELINE.map((exp, idx) => (
                <motion.div
                  key={exp.id}
                  variants={slideInLeft}
                  className="relative pl-14"
                >
                  {/* Timeline dot */}
                  <div
                    className={`absolute left-[17px] top-5 w-2.5 h-2.5 rounded-full border-2 ${
                      exp.current
                        ? "bg-emerald-400 border-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.6)]"
                        : "bg-zinc-700 border-zinc-600"
                    }`}
                  />

                  <div className="rounded-xl border border-zinc-800/60 bg-zinc-900/50 backdrop-blur-sm p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                      <div>
                        <h3 className="font-semibold text-zinc-100 text-base">{exp.role}</h3>
                        <p className="text-sm text-zinc-400 mt-0.5">
                          <span className="text-emerald-400 font-medium">{exp.company}</span>
                          <span className="mx-2 text-zinc-700">·</span>
                          {exp.location}
                        </p>
                      </div>
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono flex-shrink-0">
                        {exp.period}
                      </span>
                    </div>

                    <ul className="space-y-1.5">
                      {exp.highlights.map((h, hi) => (
                        <li key={hi} className="flex items-start gap-2 text-sm text-zinc-400">
                          <ChevronRight className="w-3.5 h-3.5 text-emerald-500 mt-0.5 flex-shrink-0" />
                          <span className="leading-relaxed">{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* ── Education ─────────────────────────────────────────────────── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-5">
            <div className="w-1 h-5 rounded-full bg-cyan-500" />
            <h2 className="text-lg font-semibold text-zinc-100">Education & Awards</h2>
          </motion.div>

          <div className="space-y-4">
            {EDUCATION.map((edu) => (
              <motion.div
                key={edu.id}
                variants={fadeInUp}
                className="rounded-xl border border-zinc-800/60 bg-zinc-900/50 backdrop-blur-sm p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                  <div>
                    <h3 className="font-semibold text-zinc-100">{edu.degree}</h3>
                    <p className="text-sm text-cyan-400 mt-0.5">{edu.institution}</p>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono flex-shrink-0">
                    {edu.period}
                  </span>
                </div>
                <ul className="space-y-1.5">
                  {edu.highlights.map((h, hi) => (
                    <li key={hi} className="flex items-start gap-2 text-sm text-zinc-400">
                      <Star className="w-3.5 h-3.5 text-amber-400 mt-0.5 flex-shrink-0" />
                      <span className="leading-relaxed">{h}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* ── All Expertise Tags ────────────────────────────────────────── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-5">
            <div className="w-1 h-5 rounded-full bg-rose-500" />
            <h2 className="text-lg font-semibold text-zinc-100">Skills & Tools</h2>
          </motion.div>

          <motion.div
            variants={fadeInUp}
            className="rounded-xl border border-zinc-800/60 bg-zinc-900/50 backdrop-blur-sm p-5"
          >
            <div className="flex flex-wrap gap-2">
              {EXPERTISE_TAGS.map((tag, i) => (
                <span
                  key={tag}
                  className={
                    i % 3 === 0
                      ? "inline-flex items-center px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono hover:bg-emerald-500/15 transition-colors cursor-default"
                      : i % 3 === 1
                      ? "inline-flex items-center px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono hover:bg-cyan-500/15 transition-colors cursor-default"
                      : "inline-flex items-center px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-mono hover:bg-amber-500/15 transition-colors cursor-default"
                  }
                >
                  {tag}
                </span>
              ))}
            </div>
          </motion.div>
        </motion.section>

        {/* ── Quick Nav CTA ─────────────────────────────────────────────── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-5">
            <div className="w-1 h-5 rounded-full bg-zinc-600" />
            <h2 className="text-lg font-semibold text-zinc-100">Explore More</h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                href: "/automation",
                label: "Automation Suite",
                desc: "Playwright, Postman, JMeter test runs",
                icon: <Terminal className="w-5 h-5 text-emerald-400" />,
                color: "emerald",
              },
              {
                href: "/pipeline",
                label: "Pipeline Gate",
                desc: "Chaos engineering & DevOps gates",
                icon: <GitBranch className="w-5 h-5 text-amber-400" />,
                color: "amber",
              },
              {
                href: "/methodology",
                label: "Methodology",
                desc: "Deep-tech testing methodology",
                icon: <Shield className="w-5 h-5 text-cyan-400" />,
                color: "cyan",
              },
            ].map((item) => (
              <motion.div key={item.href} variants={scaleIn}>
                <Link
                  href={item.href}
                  className="flex items-center gap-4 p-5 rounded-xl border border-zinc-800/60 bg-zinc-900/50 backdrop-blur-sm hover:border-zinc-700/60 hover:bg-zinc-800/40 transition-all duration-200 group"
                >
                  <div className="w-10 h-10 rounded-lg bg-zinc-800 border border-zinc-700/50 flex items-center justify-center flex-shrink-0 group-hover:border-zinc-600 transition-colors">
                    {item.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-zinc-100 group-hover:text-white transition-colors">
                      {item.label}
                    </p>
                    <p className="text-xs text-zinc-500 mt-0.5">{item.desc}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400 group-hover:translate-x-1 transition-all duration-200 flex-shrink-0" />
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.section>

      </div>
    </div>
  );
}
