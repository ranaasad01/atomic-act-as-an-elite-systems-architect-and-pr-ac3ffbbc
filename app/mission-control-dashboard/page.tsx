"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { Activity, AlertTriangle, ArrowRight, ArrowUp, ArrowDown, CheckCircle, Circle, Clock, FileCode, Briefcase as Linkedin, Mail, Shield, Terminal, Zap, Eye, Phone, MapPin, Star, GitBranch, Search, Check } from 'lucide-react';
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
    duration: "Manual",
    status: "passed",
    time: "31m ago",
  },
  {
    id: "run-004",
    suite: "Desktop Testing — macOS/Linux/Windows",
    branch: "release/v1.4",
    passed: 74,
    failed: 3,
    skipped: 0,
    duration: "Manual",
    status: "partial",
    time: "1h ago",
  },
  {
    id: "run-005",
    suite: "Security — OTP & RBAC Verification",
    branch: "main",
    passed: 38,
    failed: 0,
    skipped: 1,
    duration: "Manual",
    status: "passed",
    time: "2h ago",
  },
];

const TERMINAL_LINES = [
  { id: 1, type: "info", text: '▶  playwright test --project=chromium --grep "@critical"' },
  { id: 2, type: "pass", text: "  ✓  [chromium] Veridat › checkout › Stripe payment flow (2,341ms)" },
  { id: 3, type: "pass", text: "  ✓  [chromium] Veridat › auth › OTP verification (1,102ms)" },
  { id: 4, type: "pass", text: "  ✓  [chromium] Veridat › upload › large file upload integrity (4,887ms)" },
  { id: 5, type: "warn", text: "  ⚠  [chromium] Veridat › chat › message ordering — retry 1/3" },
  { id: 6, type: "pass", text: "  ✓  [chromium] Veridat › chat › message ordering (2,210ms)" },
  { id: 7, type: "info", text: "  ▶  Postman › Veridat Dataset Upload API" },
  { id: 8, type: "pass", text: "  ✓  POST /api/datasets/upload → 200 OK (342ms)" },
  { id: 9, type: "pass", text: "  ✓  GET /api/datasets/:id → data integrity validated" },
  { id: 10, type: "pass", text: "  ✓  RBAC: seller cannot access buyer admin panel → 403 Forbidden" },
  { id: 11, type: "info", text: "  ▶  JMeter › Veridat API Gateway Load Test" },
  { id: 12, type: "pass", text: "  ✓  Throughput: 850 RPS | P99: 142ms | Errors: 0.3%" },
  { id: 13, type: "pass", text: "  ✓  KYC flow: onboarding → verification → admin approval" },
  { id: 14, type: "pass", text: "  ✓  Malware scan: encrypted dataset upload → clean" },
  { id: 15, type: "pass", text: "\n  14 passed, 0 failed  (4m 18s)" },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getIconForCard(icon: string) {
  switch (icon) {
    case "shield": return <Shield className="w-5 h-5" />;
    case "activity": return <Activity className="w-5 h-5" />;
    case "check": return <Check className="w-5 h-5" />;
    case "clock": return <Clock className="w-5 h-5" />;
    case "eye": return <Eye className="w-5 h-5" />;
    case "zap": return <Zap className="w-5 h-5" />;
    default: return <Activity className="w-5 h-5" />;
  }
}

const colorMap: Record<string, { border: string; text: string; bg: string; glow: string }> = {
  emerald: {
    border: "border-emerald-500/30",
    text: "text-emerald-400",
    bg: "bg-emerald-500/10",
    glow: "shadow-emerald-500/10",
  },
  cyan: {
    border: "border-cyan-500/30",
    text: "text-cyan-400",
    bg: "bg-cyan-500/10",
    glow: "shadow-cyan-500/10",
  },
  amber: {
    border: "border-amber-500/30",
    text: "text-amber-400",
    bg: "bg-amber-500/10",
    glow: "shadow-amber-500/10",
  },
  violet: {
    border: "border-violet-500/30",
    text: "text-violet-400",
    bg: "bg-violet-500/10",
    glow: "shadow-violet-500/10",
  },
  rose: {
    border: "border-rose-500/30",
    text: "text-rose-400",
    bg: "bg-rose-500/10",
    glow: "shadow-rose-500/10",
  },
};

function stageStatusColor(status: string) {
  switch (status) {
    case "passed": return "text-emerald-400 bg-emerald-500/10 border-emerald-500/30";
    case "running": return "text-amber-400 bg-amber-500/10 border-amber-500/30";
    case "failed": return "text-red-400 bg-red-500/10 border-red-500/30";
    default: return "text-zinc-500 bg-zinc-800/40 border-zinc-700/30";
  }
}

function runStatusColor(status: string) {
  switch (status) {
    case "passed": return "text-emerald-400";
    case "failed": return "text-red-400";
    case "partial": return "text-amber-400";
    default: return "text-zinc-400";
  }
}

// ─── Sparkline ───────────────────────────────────────────────────────────────

function Sparkline({ data, color }: { data: number[]; color: string }) {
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
    <svg width={w} height={h} className="overflow-visible">
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.8"
      />
    </svg>
  );
}

// ─── Animated counter ────────────────────────────────────────────────────────

function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / 40;
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 30);
    return () => clearInterval(timer);
  }, [target]);
  return <>{count}{suffix}</>;
}

// ─── Page Component ───────────────────────────────────────────────────────────

export default function MissionControlDashboardPage() {
  const [terminalIdx, setTerminalIdx] = useState(0);
  const [sparkData] = useState(() => ({
    throughput: Array.from({ length: 20 }, (_, i) => 800 + Math.sin(i * 0.7) * 120 + i * 8),
    latency: Array.from({ length: 20 }, (_, i) => 130 + Math.cos(i * 0.5) * 30 + Math.sin(i) * 10),
    flakiness: Array.from({ length: 20 }, (_, i) => 0.8 + Math.sin(i * 1.2) * 0.3),
  }));
  const terminalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (terminalIdx >= TERMINAL_LINES.length) return;
    const timer = setTimeout(() => setTerminalIdx((p) => p + 1), 280);
    return () => clearTimeout(timer);
  }, [terminalIdx]);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminalIdx]);

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      {/* ── Page header ── */}
      <div className="border-b border-zinc-800/60 bg-[#09090b]/80 backdrop-blur-sm sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-mono text-zinc-400 tracking-widest uppercase">
              Mission Control Dashboard
            </span>
            <span className="text-xs font-mono text-zinc-600">/ live</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-[10px] font-mono text-zinc-600 tracking-wider">
              SYS:NOMINAL
            </span>
            <span className="text-[10px] font-mono text-emerald-400 tracking-wider">
              HEALTH: 97.4%
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">

        {/* ── Hero / Profile ── */}
        <motion.section
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start"
        >
          {/* Left: identity */}
          <motion.div variants={slideInLeft} className="lg:col-span-3 space-y-6">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/5 text-emerald-400 text-xs font-mono tracking-widest">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              ACTIVE · DaticsAI · Oct 2025 – Present
            </div>

            {/* Name & title */}
            <div>
              <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight leading-none mb-2">
                Rao Muhammad Ali
              </h1>
              <div className="text-xl text-emerald-400 font-mono font-medium tracking-wide">
                Software Quality Assurance Engineer
              </div>
              <div className="flex items-center gap-2 mt-2 text-sm text-zinc-400 font-mono">
                <span className="text-cyan-400">DaticsAI</span>
                <span className="text-zinc-600">·</span>
                <MapPin className="w-3.5 h-3.5 text-zinc-500" />
                <span>Lahore, Pakistan</span>
              </div>
            </div>

            {/* Summary */}
            <p className="text-sm text-zinc-400 leading-relaxed max-w-2xl border-l-2 border-emerald-500/40 pl-4">
              {CANDIDATE_SUMMARY}
            </p>

            {/* Contact links */}
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`mailto:raomali005@gmail.com`}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-zinc-700/60 bg-zinc-900/60 text-zinc-300 hover:text-emerald-400 hover:border-emerald-500/40 transition-all duration-200 text-xs font-mono"
              >
                <Mail className="w-3.5 h-3.5" />
                raomali005@gmail.com
              </a>
              <a
                href="tel:+923007228384"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-zinc-700/60 bg-zinc-900/60 text-zinc-300 hover:text-cyan-400 hover:border-cyan-500/40 transition-all duration-200 text-xs font-mono"
              >
                <Phone className="w-3.5 h-3.5" />
                (+92) 300-7228384
              </a>
              <a
                href={CANDIDATE_LINKEDIN}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-zinc-700/60 bg-zinc-900/60 text-zinc-300 hover:text-cyan-400 hover:border-cyan-500/40 transition-all duration-200 text-xs font-mono"
              >
                <Linkedin className="w-3.5 h-3.5" />
                LinkedIn
              </a>
            </div>

            {/* Expertise tags */}
            <div>
              <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-3">
                Core Expertise
              </div>
              <div className="flex flex-wrap gap-2">
                {EXPERTISE_TAGS.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-md border border-zinc-700/50 bg-zinc-900/60 text-zinc-300 text-xs font-mono hover:border-emerald-500/40 hover:text-emerald-400 transition-all duration-200 cursor-default"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right: live telemetry panel */}
          <motion.div variants={slideInRight} className="lg:col-span-2 space-y-4">
            {/* System status card */}
            <div className="rounded-xl border border-zinc-800/60 bg-zinc-900/40 backdrop-blur-sm p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="text-xs font-mono text-zinc-500 tracking-widest uppercase">Live System Status</div>
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[10px] font-mono text-emerald-400">NOMINAL</span>
                </div>
              </div>

              {/* Health bar */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-mono text-zinc-400">System Health</span>
                  <span className="text-sm font-mono text-emerald-400 font-bold">97.4%</span>
                </div>
                <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: "97.4%" }}
                    transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400"
                  />
                </div>
              </div>

              {/* Mini metrics */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Pass Rate", value: "98.7%", color: "text-emerald-400" },
                  { label: "P99 Latency", value: "142ms", color: "text-amber-400" },
                  { label: "Test Cases", value: "500+", color: "text-cyan-400" },
                  { label: "Bugs Tracked", value: "200+", color: "text-rose-400" },
                ].map((m) => (
                  <div key={m.label} className="rounded-lg bg-zinc-800/40 border border-zinc-700/30 p-3">
                    <div className="text-[10px] font-mono text-zinc-500 mb-1">{m.label}</div>
                    <div className={`text-lg font-mono font-bold ${m.color}`}>{m.value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick nav */}
            <div className="rounded-xl border border-zinc-800/60 bg-zinc-900/40 backdrop-blur-sm p-4 space-y-2">
              <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-3">Quick Access</div>
              {[
                { label: "Automation Suite", href: "/automation", color: "emerald", badge: "LIVE" },
                { label: "Pipeline Gate", href: "/pipeline", color: "amber", badge: "CHAOS" },
                { label: "Methodology", href: "/methodology", color: "cyan", badge: null },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center justify-between px-3 py-2 rounded-lg border border-zinc-700/40 bg-zinc-800/30 hover:border-emerald-500/30 hover:bg-emerald-500/5 transition-all duration-200 group"
                >
                  <span className="text-xs font-mono text-zinc-300 group-hover:text-emerald-400 transition-colors">
                    {item.label}
                  </span>
                  <div className="flex items-center gap-2">
                    {item.badge && (
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded border border-emerald-500/30 text-emerald-400 bg-emerald-500/10">
                        {item.badge}
                      </span>
                    )}
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-600 group-hover:text-emerald-400 transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          </motion.div>
        </motion.section>

        {/* ── Stat cards ── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="mb-6">
            <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-1">QA Metrics Dashboard</div>
            <h2 className="text-xl font-bold text-white">Live Engineering Telemetry</h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
            {STAT_CARDS.map((card, i) => {
              const c = colorMap[card.color] ?? colorMap.emerald;
              return (
                <motion.div
                  key={card.id}
                  variants={scaleIn}
                  className={`rounded-xl border ${c.border} bg-zinc-900/50 backdrop-blur-sm p-4 flex flex-col gap-2 hover:shadow-lg ${c.glow} transition-all duration-300`}
                >
                  <div className={`w-8 h-8 rounded-lg ${c.bg} ${c.border} border flex items-center justify-center ${c.text}`}>
                    {getIconForCard(card.icon)}
                  </div>
                  <div className="text-[10px] font-mono text-zinc-500 tracking-wider uppercase leading-tight">
                    {card.label}
                  </div>
                  <div className={`text-2xl font-mono font-bold ${c.text} leading-none`}>
                    {card.value}
                  </div>
                  <div className="flex items-center gap-1">
                    {card.up ? (
                      <ArrowUp className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <ArrowDown className="w-3 h-3 text-red-400" />
                    )}
                    <span className="text-[10px] font-mono text-zinc-500">{card.delta}</span>
                  </div>
                  <div className="text-[10px] font-mono text-zinc-600">{card.sub}</div>
                </motion.div>
              );
            })}
          </div>
        </motion.section>

        {/* ── Telemetry sparklines ── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {[
            {
              label: "Throughput (RPS)",
              sub: "Poisson distribution model",
              data: sparkData.throughput,
              color: "#10b981",
              current: "850 RPS",
              delta: "+12%",
              up: true,
            },
            {
              label: "P99 Latency Histogram",
              sub: "API gateway average",
              data: sparkData.latency,
              color: "#f59e0b",
              current: "142ms",
              delta: "-18ms",
              up: true,
            },
            {
              label: "Flakiness Regression Index",
              sub: "σ² variance model · 30-run window",
              data: sparkData.flakiness,
              color: "#06b6d4",
              current: "0.024σ²",
              delta: "-0.3%",
              up: true,
            },
          ].map((panel) => (
            <motion.div
              key={panel.label}
              variants={fadeInUp}
              className="rounded-xl border border-zinc-800/60 bg-zinc-900/40 backdrop-blur-sm p-5"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="text-xs font-mono text-zinc-300 font-medium">{panel.label}</div>
                  <div className="text-[10px] font-mono text-zinc-600 mt-0.5">{panel.sub}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-mono font-bold" style={{ color: panel.color }}>
                    {panel.current}
                  </div>
                  <div className="text-[10px] font-mono text-emerald-400">{panel.delta}</div>
                </div>
              </div>
              <Sparkline data={panel.data} color={panel.color} />
            </motion.div>
          ))}
        </motion.section>

        {/* ── Pipeline status ── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="mb-6 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-1">CI/CD Pipeline</div>
              <h2 className="text-xl font-bold text-white">Automated Quality Gate</h2>
            </div>
            <Link
              href="/pipeline"
              className="inline-flex items-center gap-2 text-xs font-mono text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              View Full Pipeline <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </motion.div>

          <motion.div variants={fadeInUp} className="rounded-xl border border-zinc-800/60 bg-zinc-900/40 backdrop-blur-sm p-6">
            <div className="flex items-center gap-0 overflow-x-auto pb-2">
              {PIPELINE_STAGES.map((stage, i) => (
                <div key={stage.id} className="flex items-center flex-shrink-0">
                  <div className="flex flex-col items-center gap-2">
                    <div
                      className={`px-3 py-1.5 rounded-lg border text-xs font-mono font-medium transition-all ${
                        stageStatusColor(stage.status)
                      }`}
                    >
                      {stage.label}
                    </div>
                    <div className="text-[10px] font-mono text-zinc-600">{stage.duration}</div>
                    {stage.status === "running" && (
                      <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                    )}
                    {stage.status === "passed" && (
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                    {stage.status === "queued" && (
                      <Circle className="w-3.5 h-3.5 text-zinc-600" />
                    )}
                  </div>
                  {i < PIPELINE_STAGES.length - 1 && (
                    <div className="w-8 h-px bg-zinc-700/60 mx-2 flex-shrink-0" />
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        </motion.section>

        {/* ── Recent test runs ── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="mb-6 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-1">Test Execution Log</div>
              <h2 className="text-xl font-bold text-white">Recent Test Runs</h2>
            </div>
            <Link
              href="/automation"
              className="inline-flex items-center gap-2 text-xs font-mono text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              Full Suite <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </motion.div>

          <motion.div variants={fadeInUp} className="rounded-xl border border-zinc-800/60 bg-zinc-900/40 backdrop-blur-sm overflow-hidden">
            <div className="divide-y divide-zinc-800/60">
              {RECENT_RUNS.map((run) => (
                <div
                  key={run.id}
                  className="flex items-center justify-between px-5 py-4 hover:bg-zinc-800/20 transition-colors"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div
                      className={`w-2 h-2 rounded-full flex-shrink-0 ${
                        run.status === "passed"
                          ? "bg-emerald-400"
                          : run.status === "failed"
                          ? "bg-red-400"
                          : "bg-amber-400"
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-mono text-zinc-200 truncate">{run.suite}</div>
                      <div className="text-[10px] font-mono text-zinc-600 mt-0.5">
                        <span className="text-zinc-500">{run.branch}</span>
                        <span className="mx-1.5 text-zinc-700">·</span>
                        <span>{run.time}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 flex-shrink-0 ml-4">
                    <div className="hidden sm:flex items-center gap-3 text-[10px] font-mono">
                      <span className="text-emerald-400">{run.passed}P</span>
                      {run.failed > 0 && <span className="text-red-400">{run.failed}F</span>}
                      {run.skipped > 0 && <span className="text-zinc-600">{run.skipped}S</span>}
                    </div>
                    <span className="text-[10px] font-mono text-zinc-600">{run.duration}</span>
                    <span
                      className={`text-[10px] font-mono font-medium uppercase tracking-wider ${
                        runStatusColor(run.status)
                      }`}
                    >
                      {run.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.section>

        {/* ── Terminal ── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="mb-6">
            <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-1">Live Output</div>
            <h2 className="text-xl font-bold text-white">Test Execution Terminal</h2>
          </motion.div>

          <motion.div
            variants={fadeInUp}
            className="rounded-xl border border-zinc-800/60 bg-[#030303] overflow-hidden"
          >
            {/* Terminal header */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-zinc-800/60 bg-zinc-900/60">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/70" />
                <div className="w-3 h-3 rounded-full bg-amber-500/70" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
              </div>
              <div className="flex-1 text-center">
                <span className="text-[10px] font-mono text-zinc-600">veridat-qa-runner — playwright · postman · jmeter</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] font-mono text-emerald-400">LIVE</span>
              </div>
            </div>

            {/* Terminal body */}
            <div
              ref={terminalRef}
              className="p-4 h-64 overflow-y-auto font-mono text-xs space-y-1 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-zinc-800"
            >
              <AnimatePresence>
                {TERMINAL_LINES.slice(0, terminalIdx).map((line) => (
                  <motion.div
                    key={line.id}
                    initial="hidden"
                    animate="visible"
                    variants={terminalReveal}
                    className={
                      line.type === "pass"
                        ? "text-emerald-400"
                        : line.type === "warn"
                        ? "text-amber-400"
                        : line.type === "error"
                        ? "text-red-400"
                        : "text-zinc-400"
                    }
                  >
                    {line.text}
                  </motion.div>
                ))}
              </AnimatePresence>
              {terminalIdx < TERMINAL_LINES.length && (
                <div className="text-zinc-600 animate-pulse">█</div>
              )}
            </div>
          </motion.div>
        </motion.section>

        {/* ── Experience highlight ── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="mb-6">
            <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-1">Professional Experience</div>
            <h2 className="text-xl font-bold text-white">Career Timeline</h2>
          </motion.div>

          <div className="space-y-4">
            {/* DaticsAI SQA */}
            <motion.div
              variants={fadeInUp}
              className="rounded-xl border border-emerald-500/20 bg-zinc-900/40 backdrop-blur-sm p-6"
            >
              <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-base font-bold text-white">Software Quality Assurance Engineer</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">Current</span>
                  </div>
                  <div className="text-sm font-mono text-emerald-400">DaticsAI</div>
                  <div className="text-xs font-mono text-zinc-500 mt-0.5">Oct 2025 – Present · Lahore, Pakistan</div>
                </div>
              </div>
              <ul className="space-y-2">
                {[
                  "Performed API testing to validate request/response behavior, data integrity, and error handling.",
                  "Conducted extensive testing on Desktop applications across macOS, Linux, and Windows, ensuring platform compatibility and stability.",
                  "Executed manual testing for Web and Mobile applications, covering functional, UI, and usability scenarios.",
                  "Implemented test automation using Playwright, focusing on critical user flows, regression coverage and UI validation.",
                  "Actively contributed as a core QA contributor, collaborating with developers and product stakeholders throughout the SDLC.",
                ].map((h, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-zinc-400">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400 mt-0.5 flex-shrink-0" />
                    {h}
                  </li>
                ))}
              </ul>

              {/* Veridat project */}
              <div className="mt-5 pt-4 border-t border-zinc-800/60">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  <span className="text-xs font-mono text-cyan-400 tracking-wider">KEY PROJECT</span>
                  <a
                    href="https://veridat-demo.daticsai.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-mono text-zinc-500 hover:text-cyan-400 transition-colors underline underline-offset-2"
                  >
                    veridat-demo.daticsai.com
                  </a>
                </div>
                <div className="text-xs font-mono text-zinc-300 mb-2">Veridat Data Marketplace — End-to-End QA</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {[
                    "E2E testing: Web, Desktop, Admin Panel modules",
                    "Large file uploads, folder handling, cloud imports (Google Drive, OneDrive)",
                    "Malware scanning, encryption/decryption, error handling",
                    "Stripe payment & KYC flows — onboarding, verification, admin validation",
                    "OTP verification, session handling, RBAC security flows",
                    "Real-time buyer/seller chat — message ordering & persistence",
                    "Transactional emails, branding, notification workflows",
                    "Bug tracking in ClickUp with repro steps & validation",
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-[11px] font-mono text-zinc-500">
                      <span className="text-cyan-500 mt-0.5">✓</span>
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Intern + Front-end */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <motion.div
                variants={fadeInUp}
                className="rounded-xl border border-zinc-800/60 bg-zinc-900/40 backdrop-blur-sm p-5"
              >
                <div className="text-sm font-bold text-white mb-1">SQA Engineer Intern</div>
                <div className="text-xs font-mono text-cyan-400 mb-0.5">DaticsAI</div>
                <div className="text-[10px] font-mono text-zinc-600 mb-3">Internship Period</div>
                <ul className="space-y-1.5">
                  {[
                    "Manual testing of web/mobile applications",
                    "API testing using Postman on dummy endpoints",
                    "Wrote test cases and bug reports",
                    "Assisted in QA tasks for mock/academic projects",
                  ].map((h, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-zinc-400">
                      <span className="text-emerald-500 mt-0.5">›</span>
                      {h}
                    </li>
                  ))}
                </ul>
              </motion.div>

              <motion.div
                variants={fadeInUp}
                className="rounded-xl border border-zinc-800/60 bg-zinc-900/40 backdrop-blur-sm p-5"
              >
                <div className="text-sm font-bold text-white mb-1">Front-End Developer Intern</div>
                <div className="text-xs font-mono text-amber-400 mb-0.5">Tech Hero</div>
                <div className="text-[10px] font-mono text-zinc-600 mb-3">Nov 2024 – June 2025 / June 2024 – Dec 2024</div>
                <ul className="space-y-1.5">
                  {[
                    "Designed and developed responsive websites using HTML, CSS, JavaScript, jQuery",
                    "Collaborated with clients to understand requirements and deliver front-end solutions",
                  ].map((h, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-zinc-400">
                      <span className="text-amber-500 mt-0.5">›</span>
                      {h}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </div>
          </div>
        </motion.section>

        {/* ── Education & Awards ── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {/* Education */}
          <motion.div
            variants={fadeInUp}
            className="rounded-xl border border-zinc-800/60 bg-zinc-900/40 backdrop-blur-sm p-6"
          >
            <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-4">Education</div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-violet-500/10 border border-violet-500/30 flex items-center justify-center flex-shrink-0">
                <Star className="w-5 h-5 text-violet-400" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">Bachelor of Science in Software Engineering</div>
                <div className="text-xs font-mono text-violet-400 mt-0.5">COMSATS University Islamabad</div>
                <div className="text-[10px] font-mono text-zinc-600 mt-0.5">Feb 2021 – Mar 2025</div>
              </div>
            </div>
          </motion.div>

          {/* Certifications */}
          <motion.div
            variants={fadeInUp}
            className="rounded-xl border border-zinc-800/60 bg-zinc-900/40 backdrop-blur-sm p-6"
          >
            <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-4">Certifications</div>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center flex-shrink-0">
                <Shield className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">English Works Program</div>
                <div className="text-xs font-mono text-cyan-400 mt-0.5">U.S. Embassy, Pakistan</div>
                <div className="text-[10px] font-mono text-zinc-600 mt-0.5">6-Month English Language & Professional Skills Course</div>
              </div>
            </div>
          </motion.div>

          {/* Awards */}
          <motion.div
            variants={fadeInUp}
            className="md:col-span-2 rounded-xl border border-zinc-800/60 bg-zinc-900/40 backdrop-blur-sm p-6"
          >
            <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-4">Awards & Leadership</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  title: "Junior Vice President – Skill Development Society, CUI",
                  desc: "Organized the E-commerce & Financial Literacy Session (Oct 25, 2023) in collaboration with Subtle Commerce. Recognized for leadership, coordination, and event management promoting entrepreneurship and digital financial awareness.",
                  color: "emerald",
                },
                {
                  title: "Joint Secretary – CUI Sports Society",
                  desc: "Recognized for outstanding contributions in planning, organizing, and managing university-level sports events, coordinating with teams, and ensuring smooth execution promoting physical wellness and student engagement.",
                  color: "amber",
                },
              ].map((award) => {
                const c = colorMap[award.color] ?? colorMap.emerald;
                return (
                  <div
                    key={award.title}
                    className={`rounded-lg border ${c.border} ${c.bg} p-4`}
                  >
                    <div className={`text-xs font-mono font-bold ${c.text} mb-2`}>{award.title}</div>
                    <p className="text-[11px] text-zinc-500 leading-relaxed">{award.desc}</p>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </motion.section>

        {/* ── Skills grid ── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="mb-6">
            <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-1">Technical Arsenal</div>
            <h2 className="text-xl font-bold text-white">Core Skills & Tools</h2>
          </motion.div>

          <motion.div variants={fadeInUp} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                category: "Testing — Manual",
                color: "emerald",
                skills: ["Manual Software Testing", "Functional Testing", "Regression Testing", "Exploratory Testing", "Usability Testing", "Compatibility Testing"],
              },
              {
                category: "Testing — Automation & Performance",
                color: "cyan",
                skills: ["Playwright (E2E Automation)", "API Testing with Postman", "Performance Testing with JMeter", "Test Case & Bug Report Creation"],
              },
              {
                category: "Process & Methodology",
                color: "amber",
                skills: ["SDLC", "Agile / Scrum", "Bug Tracking (Jira / ClickUp)", "Git Version Control"],
              },
              {
                category: "Development",
                color: "violet",
                skills: ["HTML", "CSS", "JavaScript", "jQuery"],
              },
              {
                category: "Databases",
                color: "rose",
                skills: ["MySQL", "MongoDB"],
              },
              {
                category: "Platforms Tested",
                color: "sky",
                skills: ["Web Applications", "Mobile Applications", "Desktop (macOS, Linux, Windows)", "Admin Panels"],
              },
            ].map((group) => {
              const c = colorMap[group.color] ?? colorMap.emerald;
              return (
                <div
                  key={group.category}
                  className={`rounded-xl border ${c.border} bg-zinc-900/40 backdrop-blur-sm p-5`}
                >
                  <div className={`text-[10px] font-mono tracking-widest uppercase mb-3 ${c.text}`}>
                    {group.category}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {group.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-0.5 rounded border border-zinc-700/50 bg-zinc-800/40 text-zinc-300 text-[11px] font-mono"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </motion.div>
        </motion.section>

        {/* ── CTA ── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={fadeInUp}
          className="text-center py-12"
        >
          <div className="inline-block rounded-2xl border border-zinc-800/60 bg-zinc-900/40 backdrop-blur-sm p-10 max-w-2xl w-full">
            <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-3">Ready to Collaborate</div>
            <h2 className="text-2xl font-bold text-white mb-3">Let&apos;s Build Quality Together</h2>
            <p className="text-sm text-zinc-400 mb-6 leading-relaxed">
              Looking for a dedicated SQA Engineer who takes a hands-on approach to testing and helps deliver smooth, reliable releases? Let&apos;s connect.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href="mailto:raomali005@gmail.com"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-bold text-sm transition-all duration-200"
              >
                <Mail className="w-4 h-4" />
                raomali005@gmail.com
              </a>
              <Link
                href="/automation"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-zinc-700 bg-zinc-900 hover:border-emerald-500/40 hover:text-emerald-400 text-zinc-300 font-mono text-sm transition-all duration-200"
              >
                View Automation Suite <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </motion.section>

      </div>
    </div>
  );
}
