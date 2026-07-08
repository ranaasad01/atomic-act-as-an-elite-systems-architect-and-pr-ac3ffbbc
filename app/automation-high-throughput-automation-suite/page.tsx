"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import Link from "next/link";
import { Activity, CheckCircle, XCircle, Clock, Zap, Play, Pause, RotateCcw, Terminal, GitBranch, Shield, Search, Filter, ChevronDown, ChevronRight, AlertTriangle, TrendingUp, TrendingDown, Circle, Square, Star, Eye, FileText, Settings, Download, ArrowRight, Check, Minus, Loader } from 'lucide-react';
import {
  fadeInUp,
  fadeIn,
  staggerContainer,
  scaleIn,
  slideInLeft,
  slideInRight,
} from "@/lib/motion";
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
    name: "Veridat — OneDrive cloud import & download integrity",
    suite: "Dataset Suite",
    category: "E2E",
    status: "passed",
    duration: 4.1,
    retries: 0,
    lastRun: "10m ago",
    file: "tests/e2e/cloud-import.spec.ts",
    assertions: 19,
    tags: ["cloud", "onedrive"],
  },
  {
    id: "tc-008",
    name: "Veridat — Admin panel seller/buyer onboarding validation",
    suite: "Admin Suite",
    category: "E2E",
    status: "passed",
    duration: 2.9,
    retries: 0,
    lastRun: "12m ago",
    file: "tests/admin/onboarding.spec.ts",
    assertions: 11,
    tags: ["admin", "onboarding"],
  },
  {
    id: "tc-009",
    name: "Postman — Veridat dataset upload API endpoint",
    suite: "API Suite",
    category: "API",
    status: "passed",
    duration: 1.4,
    retries: 0,
    lastRun: "15m ago",
    file: "collections/veridat-upload.postman.json",
    assertions: 8,
    tags: ["api", "upload"],
  },
  {
    id: "tc-010",
    name: "JMeter — Veridat API load test (500 concurrent users)",
    suite: "Performance Suite",
    category: "Performance",
    status: "passed",
    duration: 18.7,
    retries: 0,
    lastRun: "20m ago",
    file: "jmeter/veridat-load.jmx",
    assertions: 6,
    tags: ["performance", "load"],
  },
  {
    id: "tc-011",
    name: "Veridat — Transactional email & notification workflow",
    suite: "Notifications Suite",
    category: "E2E",
    status: "failed",
    duration: 6.2,
    retries: 2,
    lastRun: "22m ago",
    file: "tests/e2e/notifications.spec.ts",
    assertions: 9,
    tags: ["email", "notifications"],
  },
  {
    id: "tc-012",
    name: "Veridat — Session handling & token expiry",
    suite: "Auth Suite",
    category: "Security",
    status: "passed",
    duration: 2.3,
    retries: 0,
    lastRun: "25m ago",
    file: "tests/security/session.spec.ts",
    assertions: 10,
    tags: ["session", "auth"],
  },
  {
    id: "tc-013",
    name: "Desktop — macOS compatibility & UI rendering",
    suite: "Compatibility Suite",
    category: "E2E",
    status: "passed",
    duration: 7.1,
    retries: 0,
    lastRun: "30m ago",
    file: "tests/desktop/macos.spec.ts",
    assertions: 15,
    tags: ["desktop", "macos"],
  },
  {
    id: "tc-014",
    name: "Desktop — Windows compatibility & UI rendering",
    suite: "Compatibility Suite",
    category: "E2E",
    status: "passed",
    duration: 7.4,
    retries: 0,
    lastRun: "30m ago",
    file: "tests/desktop/windows.spec.ts",
    assertions: 15,
    tags: ["desktop", "windows"],
  },
  {
    id: "tc-015",
    name: "Postman — Veridat error handling & edge cases",
    suite: "API Suite",
    category: "API",
    status: "skipped",
    duration: 0,
    retries: 0,
    lastRun: "35m ago",
    file: "collections/veridat-errors.postman.json",
    assertions: 0,
    tags: ["api", "edge-cases"],
  },
];

const CATEGORY_COLORS: Record<SuiteCategory, string> = {
  E2E: "cyan",
  Unit: "emerald",
  API: "violet",
  Performance: "amber",
  Security: "rose",
};

const STATUS_CONFIG: Record<
  TestStatus,
  { label: string; color: string; bgColor: string; borderColor: string }
> = {
  passed: {
    label: "PASSED",
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/10",
    borderColor: "border-emerald-500/30",
  },
  failed: {
    label: "FAILED",
    color: "text-red-400",
    bgColor: "bg-red-500/10",
    borderColor: "border-red-500/30",
  },
  running: {
    label: "RUNNING",
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30",
  },
  skipped: {
    label: "SKIPPED",
    color: "text-zinc-500",
    bgColor: "bg-zinc-800/40",
    borderColor: "border-zinc-700/30",
  },
  flaky: {
    label: "FLAKY",
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30",
  },
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatusIcon({ status }: { status: TestStatus }) {
  if (status === "passed")
    return <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />;
  if (status === "failed")
    return <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />;
  if (status === "running")
    return (
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
        className="flex-shrink-0"
      >
        <Loader className="w-4 h-4 text-amber-400" />
      </motion.div>
    );
  if (status === "flaky")
    return <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />;
  return <Circle className="w-4 h-4 text-zinc-600 flex-shrink-0" />;
}

function CategoryBadge({ category }: { category: SuiteCategory }) {
  const colorMap: Record<SuiteCategory, string> = {
    E2E: "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20",
    Unit: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
    API: "bg-violet-500/10 text-violet-400 border border-violet-500/20",
    Performance: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
    Security: "bg-rose-500/10 text-rose-400 border border-rose-500/20",
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-semibold tracking-wider uppercase ${
        colorMap[category]
      }`}
    >
      {category}
    </span>
  );
}

function MiniSparkline({ color }: { color: string }) {
  const points = Array.from({ length: 12 }, (_, i) => ({
    v: 40 + Math.sin(i * 0.8) * 20 + Math.random() * 15,
  }));
  const max = Math.max(...points.map((p) => p.v));
  const min = Math.min(...points.map((p) => p.v));
  const range = max - min || 1;
  const h = 28;
  const w = 80;
  const pts = points
    .map(
      (p, i) =>
        `${(i / (points.length - 1)) * w},${h - ((p.v - min) / range) * h}`
    )
    .join(" ");
  const colorMap: Record<string, string> = {
    emerald: "#10b981",
    cyan: "#06b6d4",
    amber: "#f59e0b",
    violet: "#8b5cf6",
    rose: "#f43f5e",
  };
  const stroke = colorMap[color] || "#10b981";
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="opacity-70">
      <polyline
        points={pts}
        fill="none"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function HighThroughputSuitePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<SuiteCategory | "All">(
    "All"
  );
  const [activeStatus, setActiveStatus] = useState<TestStatus | "All">("All");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [runProgress, setRunProgress] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Simulate a test run progress
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setRunProgress((p) => {
          if (p >= 100) {
            setIsRunning(false);
            return 100;
          }
          return p + 2;
        });
      }, 80);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  const handleRunToggle = () => {
    if (isRunning) {
      setIsRunning(false);
    } else {
      setRunProgress(0);
      setIsRunning(true);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setRunProgress(0);
  };

  const categories: Array<SuiteCategory | "All"> = [
    "All",
    "E2E",
    "API",
    "Security",
    "Performance",
    "Unit",
  ];
  const statuses: Array<TestStatus | "All"> = [
    "All",
    "passed",
    "failed",
    "running",
    "skipped",
  ];

  const filtered = TEST_CASES.filter((tc) => {
    const matchesSearch =
      searchQuery === "" ||
      tc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tc.suite.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tc.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory =
      activeCategory === "All" || tc.category === activeCategory;
    const matchesStatus = activeStatus === "All" || tc.status === activeStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const totalPassed = TEST_CASES.filter((t) => t.status === "passed").length;
  const totalFailed = TEST_CASES.filter((t) => t.status === "failed").length;
  const totalRunning = TEST_CASES.filter((t) => t.status === "running").length;
  const totalSkipped = TEST_CASES.filter((t) => t.status === "skipped").length;

  return (
    <div className="min-h-screen">
      {/* ── Page Container ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">

        {/* ── Page Header ── */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="pt-8 pb-6"
        >
          <motion.div variants={fadeInUp} className="mb-2">
            <span className="inline-flex items-center gap-2 text-[10px] font-mono font-semibold tracking-[0.2em] uppercase text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              HIGH-THROUGHPUT SUITE
            </span>
          </motion.div>
          <motion.h1
            variants={fadeInUp}
            className="text-3xl sm:text-4xl font-bold text-zinc-100 tracking-tight mb-3"
          >
            Automation Test Suite
          </motion.h1>
          <motion.p
            variants={fadeInUp}
            className="text-zinc-400 text-base leading-relaxed max-w-2xl"
          >
            End-to-end, API, performance, and security test cases for the Veridat Data Marketplace
            — covering web, desktop, and admin panel modules across macOS, Linux, and Windows.
          </motion.p>

          {/* Run controls */}
          <motion.div
            variants={fadeInUp}
            className="flex flex-wrap items-center gap-3 mt-5"
          >
            <button
              onClick={handleRunToggle}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                isRunning
                  ? "bg-amber-500/20 border border-amber-500/40 text-amber-400 hover:bg-amber-500/30"
                  : "bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/30"
              }`}
            >
              {isRunning ? (
                <>
                  <Pause className="w-4 h-4" /> Pause Run
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" /> Run All Tests
                </>
              )}
            </button>
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-zinc-800/60 border border-zinc-700/60 text-zinc-400 hover:text-zinc-200 hover:border-zinc-600 transition-all duration-200"
            >
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
            {/* Progress bar */}
            {(isRunning || runProgress > 0) && (
              <div className="flex items-center gap-2 flex-1 min-w-[160px] max-w-xs">
                <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-emerald-500 rounded-full"
                    style={{ width: `${runProgress}%` }}
                    transition={{ duration: 0.1 }}
                  />
                </div>
                <span className="text-xs font-mono text-zinc-500">{runProgress}%</span>
              </div>
            )}
          </motion.div>
        </motion.div>

        {/* ── Suite Metrics Cards ── */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
        >
          {SUITE_METRICS.map((metric, idx) => {
            const isPositiveDelta =
              metric.trend === "up" ||
              (metric.trend === "down" && metric.label === "Avg Duration");
            const deltaPositive =
              metric.label === "Avg Duration"
                ? metric.delta < 0
                : metric.delta > 0;
            return (
              <motion.div
                key={metric.label}
                variants={scaleIn}
                className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-5 hover:border-zinc-700/80 hover:bg-zinc-900/80 transition-all duration-200 group"
              >
                {/* Icon + delta */}
                <div className="flex items-start justify-between mb-3">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                      metric.color === "emerald"
                        ? "bg-emerald-500/15 text-emerald-400"
                        : metric.color === "cyan"
                        ? "bg-cyan-500/15 text-cyan-400"
                        : metric.color === "amber"
                        ? "bg-amber-500/15 text-amber-400"
                        : "bg-violet-500/15 text-violet-400"
                    }`}
                  >
                    {metric.icon}
                  </div>
                  {metric.delta !== 0 && (
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold ${
                        deltaPositive
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : "bg-red-500/10 text-red-400 border border-red-500/20"
                      }`}
                    >
                      {deltaPositive ? (
                        <TrendingUp className="w-2.5 h-2.5" />
                      ) : (
                        <TrendingDown className="w-2.5 h-2.5" />
                      )}
                      {metric.delta > 0 ? "+" : ""}{metric.delta}
                    </span>
                  )}
                </div>

                {/* Value */}
                <div
                  className={`text-2xl font-bold font-mono mb-1 ${
                    metric.color === "emerald"
                      ? "text-emerald-400"
                      : metric.color === "cyan"
                      ? "text-cyan-400"
                      : metric.color === "amber"
                      ? "text-amber-400"
                      : "text-violet-400"
                  }`}
                >
                  {metric.value}
                  <span className="text-base font-normal opacity-70">{metric.unit}</span>
                </div>

                {/* Label */}
                <div className="text-[10px] font-mono font-semibold tracking-widest uppercase text-zinc-500">
                  {metric.label}
                </div>

                {/* Sparkline */}
                <div className="mt-3 opacity-60 group-hover:opacity-100 transition-opacity">
                  <MiniSparkline color={metric.color} />
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* ── Run Summary Bar ── */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="bg-zinc-900/40 border border-zinc-800/60 rounded-xl p-4 mb-6 flex flex-wrap items-center gap-4"
        >
          <span className="text-xs font-mono text-zinc-500 uppercase tracking-widest">Run Summary</span>
          <div className="flex flex-wrap items-center gap-3 ml-auto">
            <span className="inline-flex items-center gap-1.5 text-sm font-mono">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400 font-semibold">{totalPassed}</span>
              <span className="text-zinc-600">passed</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm font-mono">
              <XCircle className="w-3.5 h-3.5 text-red-400" />
              <span className="text-red-400 font-semibold">{totalFailed}</span>
              <span className="text-zinc-600">failed</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm font-mono">
              <Loader className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-amber-400 font-semibold">{totalRunning}</span>
              <span className="text-zinc-600">running</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm font-mono">
              <Circle className="w-3.5 h-3.5 text-zinc-600" />
              <span className="text-zinc-500 font-semibold">{totalSkipped}</span>
              <span className="text-zinc-600">skipped</span>
            </span>
          </div>
        </motion.div>

        {/* ── Filter / Search Bar ── */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-3 flex flex-wrap gap-3 mb-6 items-center"
        >
          {/* Search */}
          <div className="flex items-center gap-2 flex-1 min-w-[180px] bg-zinc-800/50 border border-zinc-700/50 rounded-lg px-3 py-2">
            <Search className="w-3.5 h-3.5 text-zinc-500 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search tests, suites, tags…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-0 text-zinc-200 placeholder-zinc-600 focus:outline-none text-sm w-full"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="text-zinc-600 hover:text-zinc-400 transition-colors"
              >
                <XCircle className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category filters */}
          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold tracking-wider uppercase transition-all duration-150 ${
                  activeCategory === cat
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                    : "bg-zinc-800/50 text-zinc-500 border border-zinc-700/50 hover:text-zinc-300 hover:border-zinc-600"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Status filters */}
          <div className="flex flex-wrap items-center gap-1.5">
            {statuses.map((st) => (
              <button
                key={st}
                onClick={() => setActiveStatus(st)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold tracking-wider uppercase transition-all duration-150 ${
                  activeStatus === st
                    ? st === "All"
                      ? "bg-zinc-700 text-zinc-200 border border-zinc-600"
                      : st === "passed"
                      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                      : st === "failed"
                      ? "bg-red-500/20 text-red-400 border border-red-500/40"
                      : st === "running"
                      ? "bg-amber-500/20 text-amber-400 border border-amber-500/40"
                      : "bg-zinc-700 text-zinc-400 border border-zinc-600"
                    : "bg-zinc-800/50 text-zinc-500 border border-zinc-700/50 hover:text-zinc-300 hover:border-zinc-600"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {/* Result count */}
          <span className="text-xs font-mono text-zinc-600 ml-auto whitespace-nowrap">
            {filtered.length} / {TEST_CASES.length} tests
          </span>
        </motion.div>

        {/* ── Test Cases List ── */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="space-y-2"
        >
          <AnimatePresence mode="popLayout">
            {filtered.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center py-16 text-zinc-600"
              >
                <Search className="w-8 h-8 mx-auto mb-3 opacity-40" />
                <p className="text-sm font-mono">No tests match your filters.</p>
              </motion.div>
            ) : (
              filtered.map((tc) => {
                const isExpanded = expandedId === tc.id;
                const cfg = STATUS_CONFIG[tc.status];
                return (
                  <motion.div
                    key={tc.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className={`bg-zinc-900/60 border rounded-xl overflow-hidden transition-all duration-200 hover:bg-zinc-900/80 ${
                      isExpanded
                        ? "border-zinc-700/80"
                        : "border-zinc-800/70 hover:border-zinc-700/60"
                    }`}
                  >
                    {/* Row */}
                    <button
                      onClick={() =>
                        setExpandedId(isExpanded ? null : tc.id)
                      }
                      className="w-full text-left p-4"
                    >
                      <div className="flex items-center gap-3">
                        {/* Status icon */}
                        <StatusIcon status={tc.status} />

                        {/* Name + meta */}
                        <div className="flex-1 min-w-0">
                          {/* Top row: name */}
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-sm font-medium text-zinc-200 truncate">
                              {tc.name}
                            </span>
                          </div>

                          {/* Bottom row: metadata — wraps on mobile */}
                          <div className="flex flex-wrap items-center gap-2 mt-1.5">
                            <CategoryBadge category={tc.category} />
                            <span className="text-[10px] font-mono text-zinc-600">
                              {tc.suite}
                            </span>
                            {tc.tags.slice(0, 2).map((tag) => (
                              <span
                                key={tag}
                                className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-zinc-800/60 text-zinc-500 border border-zinc-700/40"
                              >
                                #{tag}
                              </span>
                            ))}
                            {tc.retries > 0 && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                ↺ {tc.retries} retr{tc.retries === 1 ? "y" : "ies"}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Right side: duration + assertions + chevron */}
                        <div className="flex items-center gap-4 flex-shrink-0">
                          {/* Duration */}
                          <div className="hidden sm:flex flex-col items-end">
                            <span className="font-mono text-xs text-zinc-400">
                              {tc.status === "running" ? (
                                <span className="text-amber-400">running…</span>
                              ) : tc.duration > 0 ? (
                                `${tc.duration}s`
                              ) : (
                                "—"
                              )}
                            </span>
                            {tc.assertions > 0 && (
                              <span className="text-[10px] font-mono text-zinc-600">
                                {tc.assertions} assertions
                              </span>
                            )}
                          </div>

                          {/* Status badge */}
                          <span
                            className={`hidden md:inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-semibold border ${
                              cfg.color
                            } ${cfg.bgColor} ${cfg.borderColor}`}
                          >
                            {cfg.label}
                          </span>

                          {/* Chevron */}
                          <ChevronDown
                            className={`w-4 h-4 text-zinc-600 transition-transform duration-200 ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                          />
                        </div>
                      </div>

                      {/* Mobile: duration row */}
                      <div className="flex sm:hidden items-center gap-3 mt-2 pl-7">
                        <span className="font-mono text-xs text-zinc-500">
                          {tc.status === "running" ? (
                            <span className="text-amber-400">running…</span>
                          ) : tc.duration > 0 ? (
                            `${tc.duration}s`
                          ) : (
                            "—"
                          )}
                        </span>
                        {tc.assertions > 0 && (
                          <span className="text-[10px] font-mono text-zinc-600">
                            {tc.assertions} assertions
                          </span>
                        )}
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-semibold border ${
                            cfg.color
                          } ${cfg.bgColor} ${cfg.borderColor}`}
                        >
                          {cfg.label}
                        </span>
                      </div>
                    </button>

                    {/* Expanded detail */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          key="detail"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22, ease: "easeInOut" }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-zinc-800/60 px-4 py-4 bg-zinc-950/40">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                              <div>
                                <p className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest mb-1">
                                  File
                                </p>
                                <p className="text-xs font-mono text-zinc-400 break-all">
                                  {tc.file}
                                </p>
                              </div>
                              <div>
                                <p className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest mb-1">
                                  Last Run
                                </p>
                                <p className="text-xs font-mono text-zinc-400">
                                  {tc.lastRun}
                                </p>
                              </div>
                              <div>
                                <p className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest mb-1">
                                  All Tags
                                </p>
                                <div className="flex flex-wrap gap-1">
                                  {tc.tags.map((tag) => (
                                    <span
                                      key={tag}
                                      className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-zinc-800/60 text-zinc-500 border border-zinc-700/40"
                                    >
                                      #{tag}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </motion.div>

        {/* ── Footer note ── */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
          className="mt-10 pt-6 border-t border-zinc-800/40 flex flex-wrap items-center justify-between gap-4"
        >
          <p className="text-xs font-mono text-zinc-600">
            Veridat Data Marketplace ·{" "}
            <a
              href="https://veridat-demo.daticsai.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-500/70 hover:text-cyan-400 transition-colors"
            >
              veridat-demo.daticsai.com
            </a>
          </p>
          <Link
            href="/pipeline"
            className="inline-flex items-center gap-2 text-xs font-mono text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            View Pipeline Gate <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
