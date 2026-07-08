"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import Link from "next/link";
import { Activity, CheckCircle, XCircle, Clock, Zap, Play, Pause, RotateCcw, Terminal, GitBranch, Shield, Search, Filter, ChevronDown, ChevronRight, AlertTriangle, TrendingUp, TrendingDown, Circle, Square, Star, Eye, FileText, Settings, Download, ArrowRight, Check, Minus } from 'lucide-react';
import { fadeInUp, fadeIn, staggerContainer, scaleIn, slideInLeft, slideInRight } from "@/lib/motion";
import { CANDIDATE_NAME, CANDIDATE_TITLE, CANDIDATE_COMPANY } from "@/lib/data";

// ─── Types ───────────────────────────────────────────────────────────────────

type TestStatus = "passed" | "failed" | "running" | "skipped" | "flaky";
type SuiteCategory = "E2E" | "Unit" | "API" | "Performance" | "Security";

interface TestCase {
  id: string;
  name: string;
  suite: string;
  category: SuiteCategory;
  status: TestStatus;
  duration: number;
  retries: number;
  lastRun: string;
  file: string;
  assertions: number;
  tags: string[];
}

interface SuiteMetric {
  label: string;
  value: number;
  unit: string;
  delta: number;
  trend: "up" | "down" | "flat";
  color: string;
  icon: React.ReactNode;
}

interface SparkPoint {
  v: number;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const SUITE_METRICS: SuiteMetric[] = [
  {
    label: "Test Cases",
    value: 500,
    unit: "+",
    delta: 143,
    trend: "up",
    color: "emerald",
    icon: <CheckCircle className="w-5 h-5" />,
  },
  {
    label: "Pass Rate",
    value: 97.4,
    unit: "%",
    delta: 1.2,
    trend: "up",
    color: "cyan",
    icon: <TrendingUp className="w-5 h-5" />,
  },
  {
    label: "Avg Duration",
    value: 4.2,
    unit: "s",
    delta: -0.8,
    trend: "down",
    color: "amber",
    icon: <Clock className="w-5 h-5" />,
  },
  {
    label: "Platforms",
    value: 3,
    unit: " OS",
    delta: 0,
    trend: "flat",
    color: "violet",
    icon: <Activity className="w-5 h-5" />,
  },
];

const TEST_CASES: TestCase[] = [
  {
    id: "tc-001",
    name: "Veridat — User authentication & OTP verification",
    suite: "Auth Suite",
    category: "E2E",
    status: "passed",
    duration: 3.2,
    retries: 0,
    lastRun: "2m ago",
    file: "tests/auth/login.spec.ts",
    assertions: 12,
    tags: ["critical", "auth", "regression"],
  },
  {
    id: "tc-002",
    name: "Veridat — Stripe payment & KYC onboarding flow",
    suite: "Payments Suite",
    category: "API",
    status: "passed",
    duration: 2.1,
    retries: 0,
    lastRun: "2m ago",
    file: "tests/api/payments.spec.ts",
    assertions: 18,
    tags: ["critical", "payments"],
  },
  {
    id: "tc-003",
    name: "Veridat — Large file upload & cloud import (Google Drive)",
    suite: "Dataset Suite",
    category: "E2E",
    status: "running",
    duration: 0,
    retries: 0,
    lastRun: "now",
    file: "tests/e2e/upload.spec.ts",
    assertions: 0,
    tags: ["upload", "cloud"],
  },
  {
    id: "tc-004",
    name: "Veridat — Malware scanning & encryption/decryption",
    suite: "Security Suite",
    category: "Security",
    status: "passed",
    duration: 5.4,
    retries: 0,
    lastRun: "5m ago",
    file: "tests/security/scan.spec.ts",
    assertions: 14,
    tags: ["security", "encryption"],
  },
  {
    id: "tc-005",
    name: "Veridat — Role-based access control (RBAC) validation",
    suite: "Auth Suite",
    category: "E2E",
    status: "passed",
    duration: 2.8,
    retries: 0,
    lastRun: "5m ago",
    file: "tests/auth/rbac.spec.ts",
    assertions: 22,
    tags: ["rbac", "security"],
  },
  {
    id: "tc-006",
    name: "Veridat — Real-time buyer/seller chat ordering",
    suite: "Chat Suite",
    category: "E2E",
    status: "passed",
    duration: 3.6,
    retries: 1,
    lastRun: "8m ago",
    file: "tests/e2e/chat.spec.ts",
    assertions: 16,
    tags: ["chat", "realtime"],
  },
  {
    id: "tc-007",
    name: "Postman — Dataset API endpoint validation",
    suite: "API Suite",
    category: "API",
    status: "passed",
    duration: 1.2,
    retries: 0,
    lastRun: "10m ago",
    file: "tests/api/dataset.spec.ts",
    assertions: 28,
    tags: ["api", "postman"],
  },
  {
    id: "tc-008",
    name: "JMeter — Veridat platform load test (concurrent users)",
    suite: "Performance Suite",
    category: "Performance",
    status: "failed",
    duration: 12.1,
    retries: 1,
    lastRun: "15m ago",
    file: "tests/perf/load.jmx",
    assertions: 8,
    tags: ["performance", "jmeter"],
  },
  {
    id: "tc-009",
    name: "Desktop — macOS compatibility & UI validation",
    suite: "Desktop Suite",
    category: "E2E",
    status: "passed",
    duration: 4.7,
    retries: 0,
    lastRun: "20m ago",
    file: "tests/desktop/macos.spec.ts",
    assertions: 19,
    tags: ["desktop", "macos"],
  },
  {
    id: "tc-010",
    name: "Veridat — Transactional email & notification workflow",
    suite: "Notifications Suite",
    category: "E2E",
    status: "passed",
    duration: 2.3,
    retries: 0,
    lastRun: "22m ago",
    file: "tests/e2e/notifications.spec.ts",
    assertions: 11,
    tags: ["email", "notifications"],
  },
];

const CATEGORY_COLORS: Record<SuiteCategory, string> = {
  E2E: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
  Unit: "text-cyan-400 bg-cyan-500/10 border-cyan-500/30",
  API: "text-amber-400 bg-amber-500/10 border-amber-500/30",
  Performance: "text-violet-400 bg-violet-500/10 border-violet-500/30",
  Security: "text-rose-400 bg-rose-500/10 border-rose-500/30",
};

const STATUS_CONFIG: Record<TestStatus, { color: string; icon: React.ReactNode; label: string }> = {
  passed: {
    color: "text-emerald-400",
    icon: <CheckCircle className="w-4 h-4" />,
    label: "PASSED",
  },
  failed: {
    color: "text-red-400",
    icon: <XCircle className="w-4 h-4" />,
    label: "FAILED",
  },
  running: {
    color: "text-amber-400",
    icon: <Circle className="w-4 h-4 animate-pulse" />,
    label: "RUNNING",
  },
  skipped: {
    color: "text-zinc-500",
    icon: <Minus className="w-4 h-4" />,
    label: "SKIPPED",
  },
  flaky: {
    color: "text-orange-400",
    icon: <AlertTriangle className="w-4 h-4" />,
    label: "FLAKY",
  },
};

// ─── Sparkline Component ─────────────────────────────────────────────────────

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

  const colorMap: Record<string, string> = {
    emerald: "#10b981",
    cyan: "#06b6d4",
    amber: "#f59e0b",
    violet: "#8b5cf6",
    rose: "#f43f5e",
  };
  const stroke = colorMap[color] ?? "#10b981";

  return (
    <svg width={w} height={h} className="overflow-visible">
      <polyline
        points={pts}
        fill="none"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.8}
      />
      <circle
        cx={parseFloat(pts.split(" ").at(-1)?.split(",")[0] ?? "0")}
        cy={parseFloat(pts.split(" ").at(-1)?.split(",")[1] ?? "0")}
        r="2.5"
        fill={stroke}
      />
    </svg>
  );
}

// ─── Terminal Log Component ──────────────────────────────────────────────────

const TERMINAL_LINES = [
  { id: 1, type: "info",    text: "▶  playwright test --project=chromium --grep \"@critical\"" },
  { id: 2, type: "pass",    text: "  ✓  [auth] Veridat — User authentication & OTP verification (3.2s)" },
  { id: 3, type: "pass",    text: "  ✓  [payments] Veridat — Stripe payment & KYC onboarding flow (2.1s)" },
  { id: 4, type: "info",    text: "  ●  [dataset] Veridat — Large file upload & cloud import (Google Drive) — RUNNING" },
  { id: 5, type: "pass",    text: "  ✓  [security] Veridat — Malware scanning & encryption/decryption (5.4s)" },
  { id: 6, type: "pass",    text: "  ✓  [auth] Veridat — Role-based access control (RBAC) validation (2.8s)" },
  { id: 7, type: "pass",    text: "  ✓  [chat] Veridat — Real-time buyer/seller chat ordering (3.6s)" },
  { id: 8, type: "pass",    text: "  ✓  [api] Postman — Dataset API endpoint validation (1.2s)" },
  { id: 9, type: "fail",    text: "  ✗  [perf] JMeter — Veridat platform load test (concurrent users) — FAILED (12.1s)" },
  { id: 10, type: "pass",   text: "  ✓  [desktop] Desktop — macOS compatibility & UI validation (4.7s)" },
  { id: 11, type: "pass",   text: "  ✓  [notifications] Veridat — Transactional email & notification workflow (2.3s)" },
  { id: 12, type: "info",   text: "  ─  Suite complete: 9 passed, 1 failed, 1 running" },
  { id: 13, type: "info",   text: "▶  postman run tests/api/dataset.spec.ts --env veridat-staging" },
  { id: 14, type: "pass",   text: "  ✓  GET /api/v1/datasets → 200 OK (87ms)" },
  { id: 15, type: "pass",   text: "  ✓  POST /api/v1/datasets/upload → 201 Created (312ms)" },
  { id: 16, type: "pass",   text: "  ✓  GET /api/v1/datasets/:id/status → 200 OK (54ms)" },
  { id: 17, type: "warn",   text: "  ⚠  GET /api/v1/datasets/:id/download → 200 OK (1842ms) — latency threshold 1500ms" },
  { id: 18, type: "info",   text: "▶  jmeter -n -t tests/perf/load.jmx -l results/load_$(date +%Y%m%d).jtl" },
  { id: 19, type: "fail",   text: "  ✗  Throughput SLA breach: 95th pct = 2340ms (threshold: 2000ms)" },
  { id: 20, type: "info",   text: "  ─  Concurrent users: 150 | Ramp-up: 60s | Duration: 300s" },
];

// ─── Page Component ──────────────────────────────────────────────────────────

export default function HighThroughputAutomationSuitePage() {
  const [activeCategory, setActiveCategory] = useState<SuiteCategory | "All">("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedTest, setExpandedTest] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [terminalVisible, setTerminalVisible] = useState(true);
  const [terminalLine, setTerminalLine] = useState(0);
  const [sparkData, setSparkData] = useState<Record<string, number[]>>({});
  const terminalRef = useRef<HTMLDivElement>(null);

  // Generate stable sparkline data on mount
  useEffect(() => {
    const seeds: Record<string, number[]> = {
      emerald: [420, 445, 460, 448, 472, 481, 490, 488, 495, 500],
      cyan:    [95.2, 96.1, 96.8, 97.0, 96.5, 97.1, 97.3, 97.2, 97.4, 97.4],
      amber:   [5.8, 5.4, 5.1, 4.9, 4.7, 4.5, 4.4, 4.3, 4.2, 4.2],
      violet:  [1, 2, 2, 3, 3, 3, 3, 3, 3, 3],
    };
    setSparkData(seeds);
  }, []);

  // Terminal streaming
  useEffect(() => {
    if (!terminalVisible) return;
    const interval = setInterval(() => {
      setTerminalLine((prev) => (prev + 1) % TERMINAL_LINES.length);
    }, 1400);
    return () => clearInterval(interval);
  }, [terminalVisible]);

  // Auto-scroll terminal
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminalLine]);

  const categories: Array<SuiteCategory | "All"> = ["All", "E2E", "API", "Security", "Performance"];

  const filteredTests = TEST_CASES.filter((tc) => {
    const matchCat = activeCategory === "All" || tc.category === activeCategory;
    const matchSearch =
      searchQuery === "" ||
      tc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tc.suite.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tc.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchCat && matchSearch;
  });

  const passedCount = TEST_CASES.filter((t) => t.status === "passed").length;
  const failedCount = TEST_CASES.filter((t) => t.status === "failed").length;
  const runningCount = TEST_CASES.filter((t) => t.status === "running").length;

  const colorMap: Record<string, string> = {
    emerald: "text-emerald-400 border-emerald-500/40 bg-emerald-500/10",
    cyan: "text-cyan-400 border-cyan-500/40 bg-cyan-500/10",
    amber: "text-amber-400 border-amber-500/40 bg-amber-500/10",
    violet: "text-violet-400 border-violet-500/40 bg-violet-500/10",
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      {/* ── Page Header ── */}
      <motion.section
        initial="hidden"
        animate="visible"
        variants={staggerContainer}
        className="relative pt-24 pb-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
      >
        {/* Breadcrumb */}
        <motion.div variants={fadeInUp} className="flex items-center gap-2 text-xs font-mono text-zinc-600 mb-6">
          <Link href="/" className="hover:text-emerald-400 transition-colors">Mission Control</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-zinc-400">Automation Suite</span>
          <ChevronRight className="w-3 h-3" />
          <span className="text-emerald-400">High-Throughput</span>
        </motion.div>

        {/* Title block */}
        <motion.div variants={fadeInUp} className="mb-2">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
              <Zap className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="text-[10px] font-mono text-emerald-400 tracking-widest uppercase">
                DaticsAI · {CANDIDATE_COMPANY} · {CANDIDATE_TITLE}
              </div>
              <div className="text-[10px] font-mono text-zinc-600 tracking-wider">
                Veridat Data Marketplace — QA Test Suite
              </div>
            </div>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-zinc-100 tracking-tight">
            High-Throughput{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
              Automation Suite
            </span>
          </h1>
          <p className="mt-2 text-sm text-zinc-400 max-w-2xl font-mono">
            End-to-end test coverage for the{" "}
            <a
              href="https://veridat-demo.daticsai.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-400 hover:text-cyan-300 underline underline-offset-2 transition-colors"
            >
              Veridat Data Marketplace
            </a>
            {" "}— Web, Desktop, Admin Panel, API, Security &amp; Performance suites authored and maintained by{" "}
            <span className="text-emerald-400">{CANDIDATE_NAME}</span>.
          </p>
        </motion.div>

        {/* Live status bar */}
        <motion.div
          variants={fadeInUp}
          className="mt-6 flex flex-wrap items-center gap-4 text-xs font-mono"
        >
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-emerald-400">{passedCount} PASSED</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-400" />
            <span className="text-red-400">{failedCount} FAILED</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-amber-400">{runningCount} RUNNING</span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-zinc-600">Platforms:</span>
            <span className="text-zinc-300">macOS · Linux · Windows</span>
          </div>
        </motion.div>
      </motion.section>

      {/* ── Metrics Row ── */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto mb-10">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {SUITE_METRICS.map((metric, i) => {
            const spark = sparkData[metric.color] ?? [];
            return (
              <motion.div
                key={metric.label}
                variants={scaleIn}
                className={`relative rounded-xl border bg-zinc-900/60 backdrop-blur-sm p-4 overflow-hidden ${
                  colorMap[metric.color] ?? "border-zinc-800"
                }`}
              >
                {/* Glow */}
                <div
                  className={`absolute inset-0 opacity-5 ${
                    metric.color === "emerald"
                      ? "bg-emerald-500"
                      : metric.color === "cyan"
                      ? "bg-cyan-500"
                      : metric.color === "amber"
                      ? "bg-amber-500"
                      : "bg-violet-500"
                  }`}
                />
                <div className="relative">
                  <div className="flex items-start justify-between mb-2">
                    <div
                      className={`${
                        metric.color === "emerald"
                          ? "text-emerald-400"
                          : metric.color === "cyan"
                          ? "text-cyan-400"
                          : metric.color === "amber"
                          ? "text-amber-400"
                          : "text-violet-400"
                      }`}
                    >
                      {metric.icon}
                    </div>
                    {spark.length > 0 && <Sparkline data={spark} color={metric.color} />}
                  </div>
                  <div className="text-2xl font-bold font-mono text-zinc-100">
                    {metric.value}
                    <span className="text-sm font-normal text-zinc-400">{metric.unit}</span>
                  </div>
                  <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider mt-0.5">
                    {metric.label}
                  </div>
                  <div className="flex items-center gap-1 mt-2">
                    {metric.trend === "up" ? (
                      <TrendingUp className="w-3 h-3 text-emerald-400" />
                    ) : metric.trend === "down" ? (
                      <TrendingDown className="w-3 h-3 text-amber-400" />
                    ) : (
                      <Minus className="w-3 h-3 text-zinc-500" />
                    )}
                    <span
                      className={`text-[10px] font-mono ${
                        metric.trend === "up"
                          ? "text-emerald-400"
                          : metric.trend === "down"
                          ? "text-amber-400"
                          : "text-zinc-500"
                      }`}
                    >
                      {metric.delta > 0 ? "+" : ""}{metric.delta !== 0 ? metric.delta : "—"}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* ── Main Content ── */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-24">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* ── Test Case Table ── */}
          <div className="xl:col-span-2 space-y-4">
            {/* Toolbar */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
              className="flex flex-col sm:flex-row gap-3"
            >
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                <input
                  type="text"
                  placeholder="Search tests, suites, tags…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-sm font-mono text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all"
                />
              </div>

              {/* Category filter */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-all ${
                      activeCategory === cat
                        ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-400"
                        : "bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Test list */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={staggerContainer}
              className="space-y-2"
            >
              <AnimatePresence mode="popLayout">
                {filteredTests.map((tc) => {
                  const statusCfg = STATUS_CONFIG[tc.status];
                  const isExpanded = expandedTest === tc.id;

                  return (
                    <motion.div
                      key={tc.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="rounded-xl border border-zinc-800/60 bg-zinc-900/50 backdrop-blur-sm overflow-hidden"
                    >
                      {/* Row */}
                      <button
                        onClick={() => setExpandedTest(isExpanded ? null : tc.id)}
                        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-zinc-800/30 transition-colors"
                      >
                        {/* Status icon */}
                        <span className={statusCfg.color}>{statusCfg.icon}</span>

                        {/* Name */}
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-mono text-zinc-200 truncate">{tc.name}</div>
                          <div className="text-[10px] font-mono text-zinc-600 mt-0.5">
                            {tc.suite} · {tc.file}
                          </div>
                        </div>

                        {/* Category badge */}
                        <span
                          className={`hidden sm:inline-flex px-2 py-0.5 rounded text-[10px] font-mono border ${
                            CATEGORY_COLORS[tc.category]
                          }`}
                        >
                          {tc.category}
                        </span>

                        {/* Duration */}
                        <span className="hidden md:block text-xs font-mono text-zinc-500 w-12 text-right">
                          {tc.status === "running" ? "…" : `${tc.duration}s`}
                        </span>

                        {/* Last run */}
                        <span className="hidden lg:block text-[10px] font-mono text-zinc-600 w-16 text-right">
                          {tc.lastRun}
                        </span>

                        {/* Expand */}
                        <ChevronRight
                          className={`w-4 h-4 text-zinc-600 transition-transform ${
                            isExpanded ? "rotate-90" : ""
                          }`}
                        />
                      </button>

                      {/* Expanded detail */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="overflow-hidden"
                          >
                            <div className="px-4 pb-4 pt-1 border-t border-zinc-800/60">
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                                <div>
                                  <div className="text-[10px] font-mono text-zinc-600 uppercase tracking-wider">Status</div>
                                  <div className={`text-xs font-mono mt-0.5 ${statusCfg.color}`}>{statusCfg.label}</div>
                                </div>
                                <div>
                                  <div className="text-[10px] font-mono text-zinc-600 uppercase tracking-wider">Assertions</div>
                                  <div className="text-xs font-mono text-zinc-300 mt-0.5">{tc.assertions}</div>
                                </div>
                                <div>
                                  <div className="text-[10px] font-mono text-zinc-600 uppercase tracking-wider">Retries</div>
                                  <div className={`text-xs font-mono mt-0.5 ${tc.retries > 0 ? "text-amber-400" : "text-zinc-300"}`}>
                                    {tc.retries}
                                  </div>
                                </div>
                                <div>
                                  <div className="text-[10px] font-mono text-zinc-600 uppercase tracking-wider">Duration</div>
                                  <div className="text-xs font-mono text-zinc-300 mt-0.5">
                                    {tc.status === "running" ? "In progress…" : `${tc.duration}s`}
                                  </div>
                                </div>
                              </div>

                              {/* Tags */}
                              <div className="flex flex-wrap gap-1.5">
                                {tc.tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className="px-2 py-0.5 rounded text-[10px] font-mono bg-zinc-800 border border-zinc-700 text-zinc-400"
                                  >
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {filteredTests.length === 0 && (
                <div className="text-center py-12 text-zinc-600 font-mono text-sm">
                  No tests match your filter.
                </div>
              )}
            </motion.div>
          </div>

          {/* ── Right Panel ── */}
          <div className="space-y-5">
            {/* Terminal */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
              className="rounded-xl border border-zinc-800/60 bg-zinc-950/80 backdrop-blur-sm overflow-hidden"
            >
              {/* Terminal header */}
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-800/60 bg-zinc-900/60">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-mono text-zinc-400">qa-runner · veridat-staging</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500/70" />
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
                </div>
              </div>

              {/* Terminal body */}
              <div
                ref={terminalRef}
                className="p-4 h-72 overflow-y-auto space-y-1 font-mono text-[11px] leading-relaxed"
              >
                {TERMINAL_LINES.slice(0, terminalLine + 1).map((line) => (
                  <motion.div
                    key={line.id}
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2 }}
                    className={
                      line.type === "pass"
                        ? "text-emerald-400"
                        : line.type === "fail"
                        ? "text-red-400"
                        : line.type === "warn"
                        ? "text-amber-400"
                        : "text-zinc-500"
                    }
                  >
                    {line.text}
                  </motion.div>
                ))}
                {/* Cursor */}
                <span className="inline-block w-2 h-3.5 bg-emerald-400 animate-pulse" />
              </div>
            </motion.div>

            {/* Suite summary */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
              className="rounded-xl border border-zinc-800/60 bg-zinc-900/50 backdrop-blur-sm p-4"
            >
              <div className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest mb-3">
                Suite Breakdown
              </div>
              <div className="space-y-2">
                {[
                  { suite: "Auth Suite",          count: 2, color: "emerald" },
                  { suite: "Payments Suite",       count: 1, color: "cyan" },
                  { suite: "Dataset Suite",        count: 1, color: "amber" },
                  { suite: "Security Suite",       count: 1, color: "rose" },
                  { suite: "Chat Suite",           count: 1, color: "violet" },
                  { suite: "API Suite",            count: 1, color: "amber" },
                  { suite: "Performance Suite",    count: 1, color: "violet" },
                  { suite: "Desktop Suite",        count: 1, color: "cyan" },
                  { suite: "Notifications Suite",  count: 1, color: "emerald" },
                ].map((s) => (
                  <div key={s.suite} className="flex items-center justify-between">
                    <span className="text-xs font-mono text-zinc-400">{s.suite}</span>
                    <span
                      className={`text-xs font-mono ${
                        s.color === "emerald"
                          ? "text-emerald-400"
                          : s.color === "cyan"
                          ? "text-cyan-400"
                          : s.color === "amber"
                          ? "text-amber-400"
                          : s.color === "rose"
                          ? "text-rose-400"
                          : "text-violet-400"
                      }`}
                    >
                      {s.count} test{s.count !== 1 ? "s" : ""}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Platform coverage */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
              className="rounded-xl border border-zinc-800/60 bg-zinc-900/50 backdrop-blur-sm p-4"
            >
              <div className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest mb-3">
                Platform Coverage
              </div>
              <div className="space-y-2">
                {[
                  { platform: "macOS",   status: "passed", icon: "🍎" },
                  { platform: "Linux",   status: "passed", icon: "🐧" },
                  { platform: "Windows", status: "passed", icon: "🪟" },
                ].map((p) => (
                  <div key={p.platform} className="flex items-center gap-3">
                    <span className="text-base">{p.icon}</span>
                    <span className="text-xs font-mono text-zinc-300 flex-1">{p.platform}</span>
                    <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-400">
                      <CheckCircle className="w-3 h-3" />
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Tools used */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
              className="rounded-xl border border-zinc-800/60 bg-zinc-900/50 backdrop-blur-sm p-4"
            >
              <div className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest mb-3">
                Tools &amp; Frameworks
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  "Playwright", "Postman", "JMeter", "ClickUp",
                  "Git", "Agile/Scrum", "SDLC", "REST API",
                  "MySQL", "MongoDB",
                ].map((tool) => (
                  <span
                    key={tool}
                    className="px-2 py-1 rounded text-[10px] font-mono bg-zinc-800 border border-zinc-700/60 text-zinc-400"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </motion.div>

            {/* CTA */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
              className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4"
            >
              <div className="text-xs font-mono text-emerald-400 mb-1">Live Project</div>
              <div className="text-sm font-semibold text-zinc-200 mb-2">Veridat Data Marketplace</div>
              <p className="text-[11px] text-zinc-500 font-mono mb-3">
                Full QA coverage across Web, Desktop, Admin Panel, API, Security &amp; Performance layers.
              </p>
              <a
                href="https://veridat-demo.daticsai.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                Open Veridat Demo <ArrowRight className="w-3 h-3" />
              </a>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
