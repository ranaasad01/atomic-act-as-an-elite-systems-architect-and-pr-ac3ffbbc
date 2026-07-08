"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { Activity, AlertTriangle, ArrowRight, ArrowUp, ArrowDown, CheckCircle, Circle, Clock, FileCode, Code2 as Github, Briefcase as Linkedin, Mail, Shield, Sparkles, Terminal, Zap, AlertCircle, Eye, Star, GitBranch, Search } from 'lucide-react';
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
import {
  fadeInUp,
  fadeIn,
  staggerContainer,
  scaleIn,
  slideInLeft,
  slideInRight,
  terminalReveal,
} from "@/lib/motion";

// ─── Inline mock data ────────────────────────────────────────────────────────

const EXPERTISE_TAGS = [
  "Playwright E2E",
  "Cypress",
  "JMeter",
  "k6 Load",
  "Postman/Newman",
  "Python pytest",
  "TypeScript",
  "Docker",
  "GitHub Actions",
  "Jenkins CI",
  "REST API Testing",
  "GraphQL Testing",
  "Security Scanning",
  "Chaos Engineering",
  "BDD/Gherkin",
  "Page Object Model",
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
    label: "Tests Executed",
    value: "14,832",
    delta: "+342 today",
    up: true,
    icon: "activity",
    color: "cyan",
    sub: "Across 6 pipelines",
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
    id: "coverage",
    label: "Code Coverage",
    value: "91.3%",
    delta: "+3.1%",
    up: true,
    icon: "eye",
    color: "violet",
    sub: "Branch + statement",
  },
  {
    id: "flakiness",
    label: "Flakiness Index",
    value: "0.8%",
    delta: "-0.3%",
    up: true,
    icon: "zap",
    color: "rose",
    sub: "7-day rolling avg",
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
    suite: "Playwright E2E — Checkout Flow",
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
    suite: "k6 Load — API Gateway",
    branch: "main",
    passed: 1,
    failed: 0,
    skipped: 0,
    duration: "10m 00s",
    status: "passed",
    time: "14m ago",
  },
  {
    id: "run-003",
    suite: "pytest — ML Model Inference",
    branch: "main",
    passed: 318,
    failed: 0,
    skipped: 12,
    duration: "2m 47s",
    status: "passed",
    time: "31m ago",
  },
  {
    id: "run-004",
    suite: "Newman — Auth API Collection",
    branch: "fix/token-refresh",
    passed: 88,
    failed: 5,
    skipped: 0,
    duration: "1m 02s",
    status: "failed",
    time: "1h ago",
  },
  {
    id: "run-005",
    suite: "Cypress — Dashboard UI",
    branch: "main",
    passed: 204,
    failed: 0,
    skipped: 7,
    duration: "6m 33s",
    status: "passed",
    time: "2h ago",
  },
];

const TERMINAL_LINES = [
  { id: 1, type: "info", text: '▶  playwright test --project=chromium --grep "@critical"' },
  { id: 2, type: "pass", text: "  ✓  [checkout] user can add item to cart (342ms)" },
  { id: 3, type: "pass", text: "  ✓  [checkout] guest checkout completes successfully (891ms)" },
  { id: 4, type: "pass", text: "  ✓  [auth] JWT refresh token rotates on expiry (204ms)" },
  { id: 5, type: "warn", text: "  ⚠  [payment] Stripe webhook retry — attempt 2/3 (1204ms)" },
  { id: 6, type: "pass", text: "  ✓  [payment] Stripe webhook retry succeeds (1891ms)" },
  { id: 7, type: "fail", text: "  ✗  [cart] concurrent add-to-cart race condition (timeout 5000ms)" },
  { id: 8, type: "info", text: "  ℹ  Retrying flaky test — attempt 1/2..." },
  { id: 9, type: "pass", text: "  ✓  [cart] concurrent add-to-cart race condition (3201ms) [retry]" },
  { id: 10, type: "info", text: "  142 passed, 2 failed, 4 skipped — 4m 18s" },
  { id: 11, type: "info", text: '▶  k6 run --vus 500 --duration 10m load/api-gateway.js' },
  { id: 12, type: "pass", text: "  ✓  http_req_duration p(99)=142ms threshold=200ms" },
  { id: 13, type: "pass", text: "  ✓  http_req_failed rate=0.12% threshold=1%" },
  { id: 14, type: "info", text: "  Throughput: 4,821 req/s  |  VUs: 500  |  Duration: 10m" },
];

const SKILLS_RADAR = [
  { skill: "E2E Automation", level: 95, color: "#10b981" },
  { skill: "Performance Testing", level: 88, color: "#06b6d4" },
  { skill: "API Testing", level: 92, color: "#8b5cf6" },
  { skill: "Security Testing", level: 78, color: "#f59e0b" },
  { skill: "CI/CD Integration", level: 90, color: "#10b981" },
  { skill: "Chaos Engineering", level: 82, color: "#ef4444" },
  { skill: "BDD/TDD", level: 87, color: "#06b6d4" },
  { skill: "Test Architecture", level: 91, color: "#8b5cf6" },
];

const EXPERIENCE_ITEMS = [
  {
    id: "exp-1",
    company: "DaticsAI",
    role: "SQA Engineer",
    period: "2023 — Present",
    type: "current",
    highlights: [
      "Architected Playwright E2E suite covering 200+ critical user journeys",
      "Reduced regression cycle from 4 hours to 18 minutes via parallel execution",
      "Implemented k6 load testing catching 3 production-level bottlenecks pre-release",
      "Built chaos engineering framework simulating network partitions and pod failures",
    ],
  },
  {
    id: "exp-2",
    company: "Previous Role",
    role: "QA Engineer",
    period: "2021 — 2023",
    type: "past",
    highlights: [
      "Developed 800+ automated test cases using Cypress and pytest",
      "Integrated Newman API collections into Jenkins CI pipeline",
      "Achieved 91% code coverage across microservices test suite",
      "Mentored 3 junior QA engineers on automation best practices",
    ],
  },
];

const CHAOS_EVENTS = [
  { id: "c1", event: "Network Partition", severity: "high", resolved: true, duration: "4m 12s" },
  { id: "c2", event: "Pod Memory Spike", severity: "medium", resolved: true, duration: "2m 08s" },
  { id: "c3", event: "Latency Injection 500ms", severity: "low", resolved: true, duration: "10m 00s" },
  { id: "c4", event: "DB Connection Pool Exhaust", severity: "high", resolved: false, duration: "ongoing" },
];

// ─── Sparkline component ─────────────────────────────────────────────────────

function Sparkline({
  data,
  color,
  height = 40,
}: {
  data: number[];
  color: string;
  height?: number;
}) {
  const max = Math.max(...data);
  const min = Math.min(...data);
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
      <defs>
        <linearGradient id={`sg-${color}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

// ─── Animated counter ────────────────────────────────────────────────────────

function AnimatedBar({ level, color }: { level: number; color: string }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setWidth(level), 400);
    return () => clearTimeout(t);
  }, [level]);
  return (
    <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden flex-1">
      <div
        className="h-full rounded-full transition-all duration-1000 ease-out"
        style={{ width: `${width}%`, backgroundColor: color }}
      />
    </div>
  );
}

// ─── Status badge ────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    passed: { label: "PASSED", cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
    failed: { label: "FAILED", cls: "bg-red-500/15 text-red-400 border-red-500/30" },
    partial: { label: "PARTIAL", cls: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
    running: { label: "RUNNING", cls: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30" },
    queued: { label: "QUEUED", cls: "bg-zinc-700/50 text-zinc-400 border-zinc-600/30" },
  };
  const cfg = map[status] ?? map["queued"];
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-semibold border tracking-wider ${cfg.cls}`}
    >
      {status === "running" && (
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mr-1.5 animate-pulse" />
      )}
      {cfg.label}
    </span>
  );
}

// ─── Pipeline stage dot ──────────────────────────────────────────────────────

function StageDot({ status }: { status: string }) {
  if (status === "passed")
    return <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />;
  if (status === "failed")
    return <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />;
  if (status === "running")
    return (
      <div className="w-4 h-4 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin shrink-0" />
    );
  return <Circle className="w-4 h-4 text-zinc-600 shrink-0" />;
}

// ─── Sparkline data generator (static, no Math.random in render) ─────────────

const THROUGHPUT_DATA = [312, 428, 391, 502, 487, 611, 578, 643, 598, 712, 689, 748, 721, 803, 782];
const LATENCY_DATA = [180, 162, 175, 148, 155, 142, 160, 138, 145, 132, 149, 142, 136, 144, 142];
const FLAKINESS_DATA = [2.1, 1.8, 1.6, 1.9, 1.4, 1.2, 1.5, 1.1, 0.9, 1.0, 0.8, 1.1, 0.9, 0.8, 0.8];

// ─── Main page ───────────────────────────────────────────────────────────────

export default function MissionControlDashboard() {
  const [terminalVisible, setTerminalVisible] = useState(12);
  const [activeTab, setActiveTab] = useState<"runs" | "chaos">("runs");
  const terminalRef = useRef<HTMLDivElement>(null);

  // Simulate terminal streaming
  useEffect(() => {
    const interval = setInterval(() => {
      setTerminalVisible((prev) => (prev >= TERMINAL_LINES.length ? 1 : prev + 1));
    }, 1400);
    return () => clearInterval(interval);
  }, []);

  // Auto-scroll terminal
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminalVisible]);

  const terminalLineColor = (type: string) => {
    if (type === "pass") return "text-emerald-400";
    if (type === "fail") return "text-red-400";
    if (type === "warn") return "text-amber-400";
    return "text-zinc-400";
  };

  const iconForStat = (icon: string) => {
    const cls = "w-5 h-5";
    if (icon === "shield") return <Shield className={cls} />;
    if (icon === "activity") return <Activity className={cls} />;
    if (icon === "check") return <CheckCircle className={cls} />;
    if (icon === "clock") return <Clock className={cls} />;
    if (icon === "eye") return <Eye className={cls} />;
    if (icon === "zap") return <Zap className={cls} />;
    return <Circle className={cls} />;
  };

  const colorMap: Record<string, { text: string; border: string; bg: string; glow: string }> = {
    emerald: {
      text: "text-emerald-400",
      border: "border-emerald-500/30",
      bg: "bg-emerald-500/10",
      glow: "shadow-[0_0_20px_rgba(16,185,129,0.12)]",
    },
    cyan: {
      text: "text-cyan-400",
      border: "border-cyan-500/30",
      bg: "bg-cyan-500/10",
      glow: "shadow-[0_0_20px_rgba(6,182,212,0.12)]",
    },
    amber: {
      text: "text-amber-400",
      border: "border-amber-500/30",
      bg: "bg-amber-500/10",
      glow: "shadow-[0_0_20px_rgba(245,158,11,0.12)]",
    },
    violet: {
      text: "text-violet-400",
      border: "border-violet-500/30",
      bg: "bg-violet-500/10",
      glow: "shadow-[0_0_20px_rgba(139,92,246,0.12)]",
    },
    rose: {
      text: "text-rose-400",
      border: "border-rose-500/30",
      bg: "bg-rose-500/10",
      glow: "shadow-[0_0_20px_rgba(244,63,94,0.12)]",
    },
  };

  return (
    <main className="min-h-screen bg-[#09090b] text-zinc-100 overflow-x-hidden">
      {/* Grid matrix background */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(16,185,129,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.03) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      {/* Radial glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none z-0" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-32">

        {/* ── Hero / Profile ─────────────────────────────────────────────── */}
        <motion.section
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="mb-16"
        >
          <motion.div variants={fadeIn} className="flex items-center gap-2 mb-6">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
              Mission Control — Live
            </span>
            <span className="ml-auto text-xs font-mono text-zinc-600">
              QE-CMD v2.4.1
            </span>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
            {/* Profile card */}
            <motion.div
              variants={slideInLeft}
              className="lg:col-span-2 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-6 backdrop-blur-sm shadow-[0_1px_2px_rgba(0,0,0,0.4),0_8px_32px_-8px_rgba(0,0,0,0.6)]"
            >
              {/* Avatar */}
              <div className="flex items-start gap-4 mb-6">
                <div className="relative shrink-0">
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-emerald-500/30 to-cyan-500/20 border border-emerald-500/40 flex items-center justify-center text-2xl font-bold text-emerald-400 font-mono">
                    RA
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#09090b] flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-white" />
                  </div>
                </div>
                <div>
                  <h1 className="text-xl font-bold text-zinc-100 tracking-tight">
                    {CANDIDATE_NAME}
                  </h1>
                  <div className="text-sm text-emerald-400 font-mono mt-0.5">
                    {CANDIDATE_TITLE}
                  </div>
                  <div className="text-xs text-zinc-500 font-mono mt-0.5">
                    {CANDIDATE_COMPANY}
                  </div>
                </div>
              </div>

              <p className="text-sm text-zinc-400 leading-relaxed mb-5">
                Quality engineering specialist focused on building resilient, observable test
                infrastructure. Passionate about chaos engineering, performance at scale, and
                shifting quality left in the SDLC.
              </p>

              {/* Contact links */}
              <div className="flex flex-wrap gap-2 mb-5">
                <a
                  href={CANDIDATE_GITHUB}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800/80 border border-zinc-700/60 text-xs text-zinc-300 hover:text-emerald-400 hover:border-emerald-500/40 transition-all duration-200"
                >
                  <Github className="w-3.5 h-3.5" />
                  GitHub
                </a>
                <a
                  href={CANDIDATE_LINKEDIN}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800/80 border border-zinc-700/60 text-xs text-zinc-300 hover:text-cyan-400 hover:border-cyan-500/40 transition-all duration-200"
                >
                  <Linkedin className="w-3.5 h-3.5" />
                  LinkedIn
                </a>
                <a
                  href={`mailto:${CANDIDATE_EMAIL}`}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800/80 border border-zinc-700/60 text-xs text-zinc-300 hover:text-amber-400 hover:border-amber-500/40 transition-all duration-200"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Email
                </a>
              </div>

              {/* Expertise tags */}
              <div className="flex flex-wrap gap-1.5">
                {EXPERTISE_TAGS.slice(0, 10).map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-md bg-zinc-800/60 border border-zinc-700/40 text-[10px] font-mono text-zinc-400"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>

            {/* Telemetry panels */}
            <motion.div variants={slideInRight} className="lg:col-span-3 space-y-4">
              {/* Telemetry header */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-zinc-500 uppercase tracking-widest">
                  Live Telemetry
                </span>
                <span className="flex items-center gap-1.5 text-xs font-mono text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Streaming
                </span>
              </div>

              {/* Three telemetry cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    label: "Throughput",
                    value: "4,821 req/s",
                    data: THROUGHPUT_DATA,
                    color: "#10b981",
                    unit: "RPS",
                  },
                  {
                    label: "P99 Latency",
                    value: "142 ms",
                    data: LATENCY_DATA,
                    color: "#f59e0b",
                    unit: "ms",
                  },
                  {
                    label: "Flakiness",
                    value: "0.8%",
                    data: FLAKINESS_DATA,
                    color: "#ef4444",
                    unit: "%",
                  },
                ].map((panel) => (
                  <div
                    key={panel.label}
                    className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4 backdrop-blur-sm"
                  >
                    <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-1">
                      {panel.label}
                    </div>
                    <div
                      className="text-lg font-bold font-mono mb-2"
                      style={{ color: panel.color }}
                    >
                      {panel.value}
                    </div>
                    <Sparkline data={panel.data} color={panel.color} height={36} />
                  </div>
                ))}
              </div>

              {/* Pipeline status strip */}
              <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono text-zinc-500 uppercase tracking-widest">
                    Active Pipeline — feat/payment-v2
                  </span>
                  <StatusBadge status="running" />
                </div>
                <div className="flex items-center gap-1 overflow-x-auto pb-1">
                  {PIPELINE_STAGES.map((stage, i) => (
                    <div key={stage.id} className="flex items-center gap-1 shrink-0">
                      <div className="flex flex-col items-center gap-1">
                        <StageDot status={stage.status} />
                        <span className="text-[9px] font-mono text-zinc-500 whitespace-nowrap">
                          {stage.label}
                        </span>
                        {stage.duration !== "--" && (
                          <span className="text-[9px] font-mono text-zinc-600">
                            {stage.duration}
                          </span>
                        )}
                      </div>
                      {i < PIPELINE_STAGES.length - 1 && (
                        <div
                          className={`w-6 h-px mb-4 ${
                            stage.status === "passed"
                              ? "bg-emerald-500/50"
                              : "bg-zinc-700/50"
                          }`}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </motion.section>

        {/* ── Stat cards ─────────────────────────────────────────────────── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={staggerContainer}
          className="mb-16"
        >
          <motion.div variants={fadeInUp} className="mb-6">
            <h2 className="text-lg font-bold text-zinc-100 tracking-tight">
              System Metrics
            </h2>
            <p className="text-sm text-zinc-500 mt-1">
              Real-time quality engineering KPIs across all active test suites.
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
            {STAT_CARDS.map((card) => {
              const c = colorMap[card.color] ?? colorMap["emerald"];
              return (
                <motion.div
                  key={card.id}
                  variants={scaleIn}
                  whileHover={{ scale: 1.03, y: -2 }}
                  className={`bg-zinc-900/60 border ${c.border} rounded-xl p-4 backdrop-blur-sm ${c.glow} transition-all duration-300 cursor-default`}
                >
                  <div className={`${c.bg} ${c.text} w-8 h-8 rounded-lg flex items-center justify-center mb-3`}>
                    {iconForStat(card.icon)}
                  </div>
                  <div className={`text-xl font-bold font-mono ${c.text} mb-0.5`}>
                    {card.value}
                  </div>
                  <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-1">
                    {card.label}
                  </div>
                  <div className="flex items-center gap-1">
                    {card.up ? (
                      <ArrowUp className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <ArrowDown className="w-3 h-3 text-red-400" />
                    )}
                    <span className="text-[10px] font-mono text-zinc-500">{card.delta}</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.section>

        {/* ── Skills radar + Experience ───────────────────────────────────── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={staggerContainer}
          className="mb-16 grid grid-cols-1 lg:grid-cols-5 gap-6"
        >
          {/* Skills */}
          <motion.div
            variants={slideInLeft}
            className="lg:col-span-2 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-6 backdrop-blur-sm"
          >
            <div className="flex items-center gap-2 mb-5">
              <Star className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-bold text-zinc-100 tracking-tight uppercase font-mono">
                Skill Proficiency
              </h2>
            </div>
            <div className="space-y-3">
              {SKILLS_RADAR.map((s) => (
                <div key={s.skill} className="flex items-center gap-3">
                  <span className="text-xs font-mono text-zinc-400 w-36 shrink-0">
                    {s.skill}
                  </span>
                  <AnimatedBar level={s.level} color={s.color} />
                  <span
                    className="text-xs font-mono w-8 text-right shrink-0"
                    style={{ color: s.color }}
                  >
                    {s.level}%
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Experience */}
          <motion.div
            variants={slideInRight}
            className="lg:col-span-3 space-y-4"
          >
            <div className="flex items-center gap-2 mb-1">
              <GitBranch className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-bold text-zinc-100 tracking-tight uppercase font-mono">
                Engineering Experience
              </h2>
            </div>
            {EXPERIENCE_ITEMS.map((exp) => (
              <motion.div
                key={exp.id}
                variants={fadeInUp}
                className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-5 backdrop-blur-sm"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-zinc-100">{exp.role}</span>
                      {exp.type === "current" && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 tracking-wider">
                          CURRENT
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-emerald-400 font-mono mt-0.5">
                      {exp.company}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-600 shrink-0">
                    {exp.period}
                  </span>
                </div>
                <ul className="space-y-1.5">
                  {exp.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-zinc-400">
                      <span className="text-emerald-500 mt-0.5 shrink-0">▸</span>
                      {h}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </motion.div>
        </motion.section>

        {/* ── Terminal + Runs/Chaos tabs ──────────────────────────────────── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={staggerContainer}
          className="mb-16 grid grid-cols-1 lg:grid-cols-5 gap-6"
        >
          {/* Terminal */}
          <motion.div
            variants={slideInLeft}
            className="lg:col-span-3 bg-zinc-950/80 border border-zinc-800/80 rounded-2xl overflow-hidden backdrop-blur-sm"
          >
            {/* Terminal header */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-zinc-800/60 bg-zinc-900/40">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-red-500/70" />
                <span className="w-3 h-3 rounded-full bg-amber-500/70" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/70" />
              </div>
              <div className="flex items-center gap-2 ml-2">
                <Terminal className="w-3.5 h-3.5 text-zinc-500" />
                <span className="text-xs font-mono text-zinc-500">
                  qe-terminal — playwright + k6 stream
                </span>
              </div>
              <div className="ml-auto flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] font-mono text-emerald-400">LIVE</span>
              </div>
            </div>

            {/* Terminal body */}
            <div
              ref={terminalRef}
              className="h-72 overflow-y-auto p-4 space-y-1 font-mono text-xs scrollbar-thin scrollbar-track-transparent scrollbar-thumb-zinc-800"
            >
              <AnimatePresence initial={false}>
                {TERMINAL_LINES.slice(0, terminalVisible).map((line) => (
                  <motion.div
                    key={line.id}
                    variants={terminalReveal}
                    initial="hidden"
                    animate="visible"
                    className={`leading-relaxed ${terminalLineColor(line.type)}`}
                  >
                    {line.text}
                  </motion.div>
                ))}
              </AnimatePresence>
              <div className="flex items-center gap-1 text-emerald-400 mt-2">
                <span>$</span>
                <span className="w-2 h-4 bg-emerald-400 animate-pulse inline-block" />
              </div>
            </div>
          </motion.div>

          {/* Runs / Chaos tabs */}
          <motion.div
            variants={slideInRight}
            className="lg:col-span-2 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl overflow-hidden backdrop-blur-sm"
          >
            {/* Tab header */}
            <div className="flex border-b border-zinc-800/60">
              {(["runs", "chaos"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 px-4 py-3 text-xs font-mono uppercase tracking-widest transition-all duration-200 ${
                    activeTab === tab
                      ? "text-emerald-400 border-b-2 border-emerald-500 bg-emerald-500/5"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {tab === "runs" ? "Recent Runs" : "Chaos Events"}
                </button>
              ))}
            </div>

            <div className="h-72 overflow-y-auto">
              <AnimatePresence mode="wait">
                {activeTab === "runs" ? (
                  <motion.div
                    key="runs"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                    className="divide-y divide-zinc-800/40"
                  >
                    {RECENT_RUNS.map((run) => (
                      <div key={run.id} className="px-4 py-3">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <span className="text-xs text-zinc-300 leading-tight line-clamp-1">
                            {run.suite}
                          </span>
                          <StatusBadge status={run.status} />
                        </div>
                        <div className="flex items-center gap-3 text-[10px] font-mono text-zinc-600">
                          <span className="text-zinc-500">{run.branch}</span>
                          <span className="text-emerald-500">{run.passed}P</span>
                          {run.failed > 0 && (
                            <span className="text-red-400">{run.failed}F</span>
                          )}
                          <span>{run.duration}</span>
                          <span className="ml-auto">{run.time}</span>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                ) : (
                  <motion.div
                    key="chaos"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    className="divide-y divide-zinc-800/40"
                  >
                    {CHAOS_EVENTS.map((ev) => (
                      <div key={ev.id} className="px-4 py-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-zinc-300">{ev.event}</span>
                          {ev.resolved ? (
                            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded">
                              RESOLVED
                            </span>
                          ) : (
                            <span className="text-[10px] font-mono text-red-400 bg-red-500/10 border border-red-500/20 px-1.5 py-0.5 rounded animate-pulse">
                              ACTIVE
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-[10px] font-mono text-zinc-600">
                          <span
                            className={
                              ev.severity === "high"
                                ? "text-red-400"
                                : ev.severity === "medium"
                                ? "text-amber-400"
                                : "text-zinc-500"
                            }
                          >
                            {ev.severity.toUpperCase()}
                          </span>
                          <span>{ev.duration}</span>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.section>

        {/* ── Navigation CTAs ─────────────────────────────────────────────── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={staggerContainer}
          className="mb-8"
        >
          <motion.div variants={fadeInUp} className="mb-6">
            <h2 className="text-lg font-bold text-zinc-100 tracking-tight">
              Explore the Command Center
            </h2>
            <p className="text-sm text-zinc-500 mt-1">
              Deep-dive into each engineering domain.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                href: "/automation",
                label: "Automation Suite",
                desc: "High-throughput Playwright, Cypress, and pytest frameworks with POM architecture and parallel execution.",
                badge: "LIVE",
                icon: <FileCode className="w-5 h-5" />,
                color: "emerald",
              },
              {
                href: "/pipeline",
                label: "Pipeline Gate",
                desc: "Chaos engineering controls, fault injection, and DevOps gate timeline from Lint to Security scan.",
                badge: "CHAOS",
                icon: <AlertTriangle className="w-5 h-5" />,
                color: "amber",
              },
              {
                href: "/methodology",
                label: "Methodology",
                desc: "Deep-tech testing philosophy: shift-left, BDD, risk-based testing, and observability-driven QA.",
                badge: null,
                icon: <Sparkles className="w-5 h-5" />,
                color: "violet",
              },
            ].map((card) => {
              const c = colorMap[card.color] ?? colorMap["emerald"];
              return (
                <motion.div key={card.href} variants={scaleIn}>
                  <Link href={card.href} className="block group">
                    <motion.div
                      whileHover={{ scale: 1.02, y: -3 }}
                      transition={{ type: "spring", stiffness: 200, damping: 20 }}
                      className={`bg-zinc-900/60 border ${c.border} rounded-xl p-5 backdrop-blur-sm ${c.glow} transition-all duration-300 h-full`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className={`${c.bg} ${c.text} w-9 h-9 rounded-lg flex items-center justify-center`}>
                          {card.icon}
                        </div>
                        {card.badge && (
                          <span
                            className={`text-[9px] font-mono px-1.5 py-0.5 rounded border tracking-widest ${c.bg} ${c.text} ${c.border}`}
                          >
                            {card.badge}
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-bold text-zinc-100 mb-1.5 group-hover:text-emerald-300 transition-colors duration-200">
                        {card.label}
                      </div>
                      <p className="text-xs text-zinc-500 leading-relaxed mb-4">
                        {card.desc}
                      </p>
                      <div className={`flex items-center gap-1 text-xs font-mono ${c.text}`}>
                        <span>Explore</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-200" />
                      </div>
                    </motion.div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </motion.section>

        {/* ── Footer note ─────────────────────────────────────────────────── */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeIn}
          className="text-center pt-8 border-t border-zinc-800/40"
        >
          <p className="text-xs font-mono text-zinc-600">
            {APP_NAME} · {APP_TAGLINE} · Built by {CANDIDATE_NAME}
          </p>
        </motion.div>
      </div>
    </main>
  );
}