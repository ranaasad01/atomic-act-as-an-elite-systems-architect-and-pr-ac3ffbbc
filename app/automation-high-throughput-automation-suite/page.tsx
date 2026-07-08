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
    label: "Total Tests",
    value: 2847,
    unit: "",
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
    label: "Flakiness Index",
    value: 0.8,
    unit: "%",
    delta: -0.3,
    trend: "down",
    color: "violet",
    icon: <Activity className="w-5 h-5" />,
  },
];

const TEST_CASES: TestCase[] = [
  {
    id: "tc-001",
    name: "User authentication flow — OAuth2 PKCE",
    suite: "Auth Suite",
    category: "E2E",
    status: "passed",
    duration: 3.2,
    retries: 0,
    lastRun: "2m ago",
    file: "tests/auth/oauth.spec.ts",
    assertions: 18,
    tags: ["critical", "auth", "regression"],
  },
  {
    id: "tc-002",
    name: "Payment gateway — Stripe webhook validation",
    suite: "Payments Suite",
    category: "API",
    status: "passed",
    duration: 1.8,
    retries: 0,
    lastRun: "2m ago",
    file: "tests/api/payments.spec.ts",
    assertions: 24,
    tags: ["critical", "payments"],
  },
  {
    id: "tc-003",
    name: "Dashboard data grid — 10k row virtualization",
    suite: "UI Performance",
    category: "Performance",
    status: "running",
    duration: 0,
    retries: 0,
    lastRun: "now",
    file: "tests/perf/datagrid.spec.ts",
    assertions: 0,
    tags: ["performance", "ui"],
  },
  {
    id: "tc-004",
    name: "SQL injection prevention — login endpoint",
    suite: "Security Suite",
    category: "Security",
    status: "passed",
    duration: 0.9,
    retries: 0,
    lastRun: "5m ago",
    file: "tests/security/sqli.spec.ts",
    assertions: 32,
    tags: ["security", "critical"],
  },
  {
    id: "tc-005",
    name: "Notification service — email delivery retry",
    suite: "Notifications",
    category: "Unit",
    status: "flaky",
    duration: 2.1,
    retries: 2,
    lastRun: "8m ago",
    file: "tests/unit/notifications.spec.ts",
    assertions: 9,
    tags: ["flaky", "notifications"],
  },
  {
    id: "tc-006",
    name: "File upload — multipart boundary edge cases",
    suite: "File Service",
    category: "API",
    status: "failed",
    duration: 5.7,
    retries: 1,
    lastRun: "12m ago",
    file: "tests/api/upload.spec.ts",
    assertions: 14,
    tags: ["upload", "regression"],
  },
  {
    id: "tc-007",
    name: "Role-based access control — admin escalation",
    suite: "Auth Suite",
    category: "Security",
    status: "passed",
    duration: 2.4,
    retries: 0,
    lastRun: "15m ago",
    file: "tests/security/rbac.spec.ts",
    assertions: 41,
    tags: ["security", "auth", "critical"],
  },
  {
    id: "tc-008",
    name: "Search autocomplete — debounce + cache hit",
    suite: "Search Suite",
    category: "E2E",
    status: "passed",
    duration: 1.5,
    retries: 0,
    lastRun: "18m ago",
    file: "tests/e2e/search.spec.ts",
    assertions: 11,
    tags: ["search", "ux"],
  },
  {
    id: "tc-009",
    name: "WebSocket reconnection — exponential backoff",
    suite: "Realtime Suite",
    category: "E2E",
    status: "passed",
    duration: 6.3,
    retries: 0,
    lastRun: "22m ago",
    file: "tests/e2e/websocket.spec.ts",
    assertions: 7,
    tags: ["realtime", "resilience"],
  },
  {
    id: "tc-010",
    name: "Report generation — PDF rendering timeout",
    suite: "Reports Suite",
    category: "E2E",
    status: "skipped",
    duration: 0,
    retries: 0,
    lastRun: "30m ago",
    file: "tests/e2e/reports.spec.ts",
    assertions: 0,
    tags: ["reports", "pdf"],
  },
  {
    id: "tc-011",
    name: "GraphQL mutation — optimistic update rollback",
    suite: "GraphQL Suite",
    category: "API",
    status: "passed",
    duration: 2.9,
    retries: 0,
    lastRun: "35m ago",
    file: "tests/api/graphql.spec.ts",
    assertions: 19,
    tags: ["graphql", "api"],
  },
  {
    id: "tc-012",
    name: "Load test — 500 concurrent users checkout",
    suite: "Load Suite",
    category: "Performance",
    status: "passed",
    duration: 120.4,
    retries: 0,
    lastRun: "1h ago",
    file: "tests/perf/checkout-load.spec.ts",
    assertions: 6,
    tags: ["load", "performance", "critical"],
  },
];

const FRAMEWORK_COVERAGE = [
  { name: "Playwright", tests: 1240, color: "#10b981", pct: 43 },
  { name: "Cypress", tests: 680, color: "#06b6d4", pct: 24 },
  { name: "Jest / Vitest", tests: 520, color: "#8b5cf6", pct: 18 },
  { name: "k6 / JMeter", tests: 280, color: "#f59e0b", pct: 10 },
  { name: "OWASP ZAP", tests: 127, color: "#ef4444", pct: 5 },
];

const TERMINAL_LINES = [
  { t: 0, text: "▶  npx playwright test --workers=8 --reporter=json", type: "cmd" },
  { t: 300, text: "  [1/8] Running Auth Suite (oauth.spec.ts)…", type: "info" },
  { t: 600, text: "  ✓ User authentication flow — OAuth2 PKCE (3.2s)", type: "pass" },
  { t: 900, text: "  ✓ Token refresh — silent renew cycle (1.1s)", type: "pass" },
  { t: 1200, text: "  [2/8] Running Payments Suite (payments.spec.ts)…", type: "info" },
  { t: 1500, text: "  ✓ Stripe webhook validation (1.8s)", type: "pass" },
  { t: 1800, text: "  ✓ Refund idempotency key check (0.9s)", type: "pass" },
  { t: 2100, text: "  [3/8] Running Security Suite (sqli.spec.ts)…", type: "info" },
  { t: 2400, text: "  ✓ SQL injection prevention (0.9s)", type: "pass" },
  { t: 2700, text: "  ✓ XSS payload sanitization (1.2s)", type: "pass" },
  { t: 3000, text: "  [4/8] Running File Service (upload.spec.ts)…", type: "info" },
  { t: 3300, text: "  ✗ File upload — multipart boundary edge cases (5.7s)", type: "fail" },
  { t: 3600, text: "    Error: Expected status 200, received 413 (Payload Too Large)", type: "error" },
  { t: 3900, text: "    at tests/api/upload.spec.ts:47:12", type: "error" },
  { t: 4200, text: "  [5/8] Running Notifications (notifications.spec.ts)…", type: "info" },
  { t: 4500, text: "  ~ Email delivery retry — attempt 1 (flaky, retrying…)", type: "warn" },
  { t: 4800, text: "  ~ Email delivery retry — attempt 2 (flaky, retrying…)", type: "warn" },
  { t: 5100, text: "  ✓ Email delivery retry — passed on retry 2 (2.1s)", type: "pass" },
  { t: 5400, text: "  [6/8] Running Search Suite (search.spec.ts)…", type: "info" },
  { t: 5700, text: "  ✓ Autocomplete debounce + cache hit (1.5s)", type: "pass" },
  { t: 6000, text: "  [7/8] Running Realtime Suite (websocket.spec.ts)…", type: "info" },
  { t: 6300, text: "  ✓ WebSocket reconnection — exponential backoff (6.3s)", type: "pass" },
  { t: 6600, text: "  [8/8] Running GraphQL Suite (graphql.spec.ts)…", type: "info" },
  { t: 6900, text: "  ✓ Mutation optimistic update rollback (2.9s)", type: "pass" },
  { t: 7200, text: "", type: "info" },
  { t: 7500, text: "  Results: 21 passed, 1 failed, 2 flaky, 1 skipped", type: "summary" },
  { t: 7800, text: "  Duration: 47.3s  |  Workers: 8  |  Shards: 1", type: "summary" },
];

const AUTOMATION_TOOLS = [
  {
    name: "Playwright",
    version: "1.44",
    role: "E2E & Cross-browser",
    status: "active",
    tests: 1240,
    desc: "Multi-browser automation with trace viewer, network interception, and parallel sharding across 8 workers.",
    tags: ["Chromium", "Firefox", "WebKit", "TypeScript"],
  },
  {
    name: "Cypress",
    version: "13.9",
    role: "Component & Integration",
    status: "active",
    tests: 680,
    desc: "Real-time component testing with time-travel debugging and automatic waiting for DOM stability.",
    tags: ["React", "Vue", "Stubs", "Intercept"],
  },
  {
    name: "k6",
    version: "0.51",
    role: "Load & Stress Testing",
    status: "active",
    tests: 180,
    desc: "Scripted load scenarios with VU ramp-up, threshold assertions, and Grafana Cloud streaming.",
    tags: ["VUs", "Thresholds", "Scenarios", "Grafana"],
  },
  {
    name: "JMeter",
    version: "5.6",
    role: "Performance Benchmarking",
    status: "active",
    tests: 100,
    desc: "Distributed load generation with JDBC samplers, BeanShell scripting, and HTML report generation.",
    tags: ["Distributed", "JDBC", "BeanShell", "Reports"],
  },
  {
    name: "OWASP ZAP",
    version: "2.15",
    role: "Security Scanning",
    status: "active",
    tests: 127,
    desc: "Automated DAST scanning integrated into CI with custom scan policies and false-positive suppression.",
    tags: ["DAST", "OWASP Top 10", "CI/CD", "Alerts"],
  },
  {
    name: "Postman / Newman",
    version: "11.x",
    role: "API Contract Testing",
    status: "active",
    tests: 320,
    desc: "Collection-driven API testing with environment variables, pre-request scripts, and Newman CLI in pipelines.",
    tags: ["REST", "GraphQL", "Newman", "Monitors"],
  },
];

// ─── Sparkline Component ──────────────────────────────────────────────────────

function Sparkline({ data, color, height = 40 }: { data: number[]; color: string; height?: number }) {
  const max = Math.max(...data, 1);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 120;
  const h = height;
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / range) * (h - 4) - 2;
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
        strokeLinejoin="round"
        strokeLinecap="round"
        opacity={0.9}
      />
      <polyline
        points={`0,${h} ${pts} ${w},${h}`}
        fill={color}
        opacity={0.08}
        strokeWidth="0"
      />
    </svg>
  );
}

// ─── Status Badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: TestStatus }) {
  const map: Record<TestStatus, { label: string; cls: string }> = {
    passed: { label: "PASSED", cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
    failed: { label: "FAILED", cls: "bg-red-500/15 text-red-400 border-red-500/30" },
    running: { label: "RUNNING", cls: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30" },
    skipped: { label: "SKIPPED", cls: "bg-zinc-700/40 text-zinc-500 border-zinc-700/50" },
    flaky: { label: "FLAKY", cls: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
  };
  const { label, cls } = map[status] ?? map.skipped;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold border tracking-widest ${cls}`}>
      {status === "running" && (
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
      )}
      {label}
    </span>
  );
}

// ─── Category Badge ───────────────────────────────────────────────────────────

function CategoryBadge({ cat }: { cat: SuiteCategory }) {
  const map: Record<SuiteCategory, string> = {
    E2E: "text-violet-400 bg-violet-500/10 border-violet-500/20",
    Unit: "text-blue-400 bg-blue-500/10 border-blue-500/20",
    API: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
    Performance: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    Security: "text-red-400 bg-red-500/10 border-red-500/20",
  };
  return (
    <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-mono border tracking-wider ${map[cat] ?? ""}`}>
      {cat}
    </span>
  );
}

// ─── Animated Counter ─────────────────────────────────────────────────────────

function AnimatedCounter({ target, unit = "", decimals = 0 }: { target: number; unit?: string; decimals?: number }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef(false);

  useEffect(() => {
    if (ref.current) return;
    ref.current = true;
    const start = 0;
    const duration = 1400;
    const startTime = performance.now();
    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(start + (target - start) * eased);
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [target]);

  return (
    <span>
      {decimals > 0 ? display.toFixed(decimals) : Math.round(display).toLocaleString("en-US")}
      {unit}
    </span>
  );
}

// ─── Terminal Component ───────────────────────────────────────────────────────

function LiveTerminal() {
  const [visibleLines, setVisibleLines] = useState<typeof TERMINAL_LINES>([]);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const startRun = () => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
    setVisibleLines([]);
    setRunning(true);
    setDone(false);

    TERMINAL_LINES.forEach((line, idx) => {
      const t = setTimeout(() => {
        setVisibleLines((prev) => [...prev, line]);
        if (containerRef.current) {
          containerRef.current.scrollTop = containerRef.current.scrollHeight;
        }
        if (idx === TERMINAL_LINES.length - 1) {
          setRunning(false);
          setDone(true);
        }
      }, line.t + 200);
      timeoutsRef.current.push(t);
    });
  };

  const reset = () => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
    setVisibleLines([]);
    setRunning(false);
    setDone(false);
  };

  useEffect(() => () => timeoutsRef.current.forEach(clearTimeout), []);

  const lineColor: Record<string, string> = {
    cmd: "text-emerald-400",
    info: "text-zinc-400",
    pass: "text-emerald-300",
    fail: "text-red-400",
    error: "text-red-500",
    warn: "text-amber-400",
    summary: "text-cyan-300",
  };

  return (
    <div className="rounded-xl border border-zinc-800 bg-[#0a0a0f] overflow-hidden shadow-[0_4px_32px_rgba(0,0,0,0.4)]">
      {/* Terminal header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-800 bg-zinc-900/60">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-red-500/70" />
          <span className="w-3 h-3 rounded-full bg-amber-500/70" />
          <span className="w-3 h-3 rounded-full bg-emerald-500/70" />
          <span className="ml-3 text-xs font-mono text-zinc-500">playwright-runner — bash</span>
        </div>
        <div className="flex items-center gap-2">
          {running && (
            <span className="flex items-center gap-1.5 text-[10px] font-mono text-cyan-400">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              RUNNING
            </span>
          )}
          {done && (
            <span className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-400">
              <Check className="w-3 h-3" />
              COMPLETE
            </span>
          )}
          <button
            onClick={running ? reset : startRun}
            className="flex items-center gap-1.5 px-3 py-1 rounded-md text-[10px] font-mono border border-zinc-700 text-zinc-400 hover:text-emerald-400 hover:border-emerald-500/40 transition-all duration-200"
          >
            {running ? <><Pause className="w-3 h-3" /> Stop</> : done ? <><RotateCcw className="w-3 h-3" /> Replay</> : <><Play className="w-3 h-3" /> Run Suite</>}
          </button>
        </div>
      </div>

      {/* Terminal body */}
      <div
        ref={containerRef}
        className="h-64 overflow-y-auto p-4 font-mono text-xs leading-relaxed space-y-0.5 scrollbar-thin"
        style={{ scrollbarColor: "#27272a transparent" }}
      >
        {visibleLines.length === 0 && !running && (
          <p className="text-zinc-600 italic">Press &quot;Run Suite&quot; to stream live Playwright output…</p>
        )}
        <AnimatePresence>
          {visibleLines.map((line, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
              className={`whitespace-pre ${lineColor[line.type] ?? "text-zinc-400"}`}
            >
              {line.text || "\u00A0"}
            </motion.div>
          ))}
        </AnimatePresence>
        {running && (
          <motion.span
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 0.8, repeat: Infinity }}
            className="inline-block w-2 h-4 bg-emerald-400 ml-1 align-middle"
          />
        )}
      </div>
    </div>
  );
}

// ─── Donut Chart ──────────────────────────────────────────────────────────────

function DonutChart({ data }: { data: typeof FRAMEWORK_COVERAGE }) {
  const total = data.reduce((s, d) => s + d.tests, 0);
  let cumulative = 0;
  const r = 52;
  const cx = 70;
  const cy = 70;
  const circumference = 2 * Math.PI * r;

  const segments = data.map((d) => {
    const pct = d.tests / total;
    const offset = circumference * (1 - cumulative - pct);
    const dashArray = `${circumference * pct} ${circumference * (1 - pct)}`;
    cumulative += pct;
    return { ...d, dashArray, offset };
  });

  return (
    <div className="flex items-center gap-6">
      <svg width={140} height={140} viewBox="0 0 140 140">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#18181b" strokeWidth={18} />
        {segments.map((seg, i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={seg.color}
            strokeWidth={18}
            strokeDasharray={seg.dashArray}
            strokeDashoffset={seg.offset}
            strokeLinecap="butt"
            transform={`rotate(-90 ${cx} ${cy})`}
            opacity={0.85}
          />
        ))}
        <text x={cx} y={cy - 6} textAnchor="middle" fill="#e4e4e7" fontSize={18} fontWeight="700" fontFamily="monospace">
          {total.toLocaleString("en-US")}
        </text>
        <text x={cx} y={cy + 12} textAnchor="middle" fill="#71717a" fontSize={9} fontFamily="monospace">
          TESTS
        </text>
      </svg>
      <div className="space-y-2">
        {data.map((d) => (
          <div key={d.name} className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: d.color }} />
            <span className="text-xs font-mono text-zinc-400 w-28 truncate">{d.name}</span>
            <span className="text-xs font-mono text-zinc-300 ml-auto">{d.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const filterVariants: Variants = {
  hidden: { opacity: 0, y: -8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25 } },
};

export default function AutomationPage() {
  const [activeFilter, setActiveFilter] = useState<TestStatus | "all">("all");
  const [activeCategory, setActiveCategory] = useState<SuiteCategory | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedTool, setExpandedTool] = useState<string | null>(null);
  const [sparkData] = useState<Record<string, number[]>>(() => {
    const gen = (base: number, variance: number) =>
      Array.from({ length: 20 }, (_, i) => base + Math.sin(i * 0.7) * variance + (i % 3 === 0 ? variance * 0.5 : 0));
    return {
      throughput: gen(340, 60),
      latency: gen(42, 18),
      passRate: gen(97, 1.5),
      flakiness: gen(0.8, 0.4),
    };
  });

  const filteredTests = TEST_CASES.filter((tc) => {
    const matchStatus = activeFilter === "all" || tc.status === activeFilter;
    const matchCat = activeCategory === "all" || tc.category === activeCategory;
    const matchSearch =
      searchQuery === "" ||
      tc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tc.suite.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tc.file.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchCat && matchSearch;
  });

  const statusFilters: Array<{ value: TestStatus | "all"; label: string }> = [
    { value: "all", label: "All" },
    { value: "passed", label: "Passed" },
    { value: "failed", label: "Failed" },
    { value: "running", label: "Running" },
    { value: "flaky", label: "Flaky" },
    { value: "skipped", label: "Skipped" },
  ];

  const categoryFilters: Array<{ value: SuiteCategory | "all"; label: string }> = [
    { value: "all", label: "All Categories" },
    { value: "E2E", label: "E2E" },
    { value: "Unit", label: "Unit" },
    { value: "API", label: "API" },
    { value: "Performance", label: "Performance" },
    { value: "Security", label: "Security" },
  ];

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      {/* Grid overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-0 opacity-[0.025]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(16,185,129,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.6) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-32">

        {/* ── Page Header ── */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="mb-12"
        >
          <motion.div variants={fadeIn} className="flex items-center gap-2 mb-4">
            <span className="text-[10px] font-mono text-emerald-400 tracking-widest uppercase border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 rounded-full">
              Live Suite
            </span>
            <span className="text-[10px] font-mono text-zinc-600 tracking-widest">
              / automation
            </span>
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-balance mb-4"
          >
            High-Throughput{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
              Automation Suite
            </span>
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="text-lg text-zinc-400 leading-relaxed max-w-2xl text-pretty"
          >
            {CANDIDATE_NAME}&apos;s production test infrastructure at {CANDIDATE_COMPANY}. 2,847 tests across 6 frameworks,
            running in parallel across 8 workers with real-time telemetry, flakiness tracking, and CI gate enforcement.
          </motion.p>
        </motion.div>

        {/* ── Metric Cards ── */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10"
        >
          {SUITE_METRICS.map((m, i) => (
            <motion.div
              key={m.label}
              variants={scaleIn}
              whileHover={{ scale: 1.02, y: -2 }}
              className="relative rounded-xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm p-5 overflow-hidden group cursor-default"
              style={{
                boxShadow: "0 1px 2px rgba(0,0,0,0.08), 0 8px 24px -8px rgba(0,0,0,0.2)",
              }}
            >
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{
                  background: `radial-gradient(ellipse at 50% 0%, ${
                    m.color === "emerald"
                      ? "rgba(16,185,129,0.06)"
                      : m.color === "cyan"
                      ? "rgba(6,182,212,0.06)"
                      : m.color === "amber"
                      ? "rgba(245,158,11,0.06)"
                      : "rgba(139,92,246,0.06)"
                  } 0%, transparent 70%)`,
                }}
              />
              <div className="flex items-start justify-between mb-3">
                <div
                  className={`p-2 rounded-lg ${
                    m.color === "emerald"
                      ? "bg-emerald-500/15 text-emerald-400"
                      : m.color === "cyan"
                      ? "bg-cyan-500/15 text-cyan-400"
                      : m.color === "amber"
                      ? "bg-amber-500/15 text-amber-400"
                      : "bg-violet-500/15 text-violet-400"
                  }`}
                >
                  {m.icon}
                </div>
                <div className="text-right">
                  <Sparkline
                    data={
                      i === 0
                        ? sparkData.throughput
                        : i === 1
                        ? sparkData.passRate
                        : i === 2
                        ? sparkData.latency
                        : sparkData.flakiness
                    }
                    color={
                      m.color === "emerald"
                        ? "#10b981"
                        : m.color === "cyan"
                        ? "#06b6d4"
                        : m.color === "amber"
                        ? "#f59e0b"
                        : "#8b5cf6"
                    }
                    height={32}
                  />
                </div>
              </div>
              <div className="text-2xl font-black font-mono tracking-tight mb-0.5">
                <AnimatedCounter target={m.value} unit={m.unit} decimals={m.unit === "%" || m.unit === "s" ? 1 : 0} />
              </div>
              <div className="text-xs text-zinc-500 mb-2">{m.label}</div>
              <div
                className={`flex items-center gap-1 text-[10px] font-mono ${
                  m.trend === "up" && m.label !== "Avg Duration" && m.label !== "Flakiness Index"
                    ? "text-emerald-400"
                    : m.trend === "down" && (m.label === "Avg Duration" || m.label === "Flakiness Index")
                    ? "text-emerald-400"
                    : "text-red-400"
                }`}
              >
                {m.trend === "up" ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {m.delta > 0 ? "+" : ""}
                {m.delta}
                {m.unit} vs last run
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* ── Two-column: Terminal + Donut ── */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10"
        >
          {/* Terminal */}
          <motion.div variants={slideInLeft} className="lg:col-span-2">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-mono text-zinc-300 font-semibold">Live Test Runner</span>
              </div>
              <span className="text-[10px] font-mono text-zinc-600">playwright v1.44 · 8 workers</span>
            </div>
            <LiveTerminal />
          </motion.div>

          {/* Framework Coverage */}
          <motion.div
            variants={slideInRight}
            className="rounded-xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm p-6"
          >
            <div className="flex items-center gap-2 mb-5">
              <GitBranch className="w-4 h-4 text-cyan-400" />
              <span className="text-sm font-mono text-zinc-300 font-semibold">Framework Coverage</span>
            </div>
            <DonutChart data={FRAMEWORK_COVERAGE} />
            <div className="mt-5 pt-4 border-t border-zinc-800">
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center">
                  <div className="text-xl font-black font-mono text-emerald-400">6</div>
                  <div className="text-[10px] font-mono text-zinc-600 mt-0.5">Frameworks</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-black font-mono text-cyan-400">8</div>
                  <div className="text-[10px] font-mono text-zinc-600 mt-0.5">Parallel Workers</div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* ── Test Case Table ── */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={fadeInUp}
          className="mb-10"
        >
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 backdrop-blur-sm overflow-hidden">
            {/* Table header / filters */}
            <div className="px-5 py-4 border-b border-zinc-800 bg-zinc-900/60">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex items-center gap-2 flex-1">
                  <Search className="w-4 h-4 text-zinc-500 flex-shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search tests, suites, files…"
                    className="flex-1 bg-transparent text-sm font-mono text-zinc-300 placeholder-zinc-600 outline-none"
                  />
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {statusFilters.map((f) => (
                    <button
                      key={f.value}
                      onClick={() => setActiveFilter(f.value)}
                      className={`px-2.5 py-1 rounded-md text-[10px] font-mono tracking-wider border transition-all duration-200 ${
                        activeFilter === f.value
                          ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400"
                          : "border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-400"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                  <div className="w-px h-4 bg-zinc-800" />
                  <select
                    value={activeCategory}
                    onChange={(e) => setActiveCategory(e.target.value as SuiteCategory | "all")}
                    className="bg-zinc-900 border border-zinc-800 text-zinc-400 text-[10px] font-mono rounded-md px-2 py-1 outline-none cursor-pointer hover:border-zinc-700 transition-colors"
                  >
                    {categoryFilters.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono">
                <thead>
                  <tr className="border-b border-zinc-800/60">
                    <th className="text-left px-5 py-3 text-[10px] text-zinc-600 tracking-widest uppercase font-semibold">Test Name</th>
                    <th className="text-left px-3 py-3 text-[10px] text-zinc-600 tracking-widest uppercase font-semibold hidden md:table-cell">Category</th>
                    <th className="text-left px-3 py-3 text-[10px] text-zinc-600 tracking-widest uppercase font-semibold">Status</th>
                    <th className="text-right px-3 py-3 text-[10px] text-zinc-600 tracking-widest uppercase font-semibold hidden lg:table-cell">Duration</th>
                    <th className="text-right px-3 py-3 text-[10px] text-zinc-600 tracking-widest uppercase font-semibold hidden lg:table-cell">Assertions</th>
                    <th className="text-right px-5 py-3 text-[10px] text-zinc-600 tracking-widest uppercase font-semibold hidden sm:table-cell">Last Run</th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence>
                    {filteredTests.map((tc, i) => (
                      <motion.tr
                        key={tc.id}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 12 }}
                        transition={{ duration: 0.2, delay: i * 0.03 }}
                        className="border-b border-zinc-800/40 hover:bg-zinc-800/30 transition-colors duration-150 group"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex flex-col gap-1">
                            <span className="text-zinc-200 text-xs leading-snug group-hover:text-white transition-colors">
                              {tc.name}
                            </span>
                            <span className="text-zinc-600 text-[10px]">{tc.file}</span>
                            <div className="flex gap-1 flex-wrap mt-0.5">
                              {tc.tags.slice(0, 3).map((tag) => (
                                <span key={tag} className="px-1.5 py-0.5 rounded text-[9px] bg-zinc-800 text-zinc-500 border border-zinc-700/50">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3.5 hidden md:table-cell">
                          <CategoryBadge cat={tc.category} />
                        </td>
                        <td className="px-3 py-3.5">
                          <StatusBadge status={tc.status} />
                          {tc.retries > 0 && (
                            <div className="text-[9px] text-amber-500 mt-1">{tc.retries}x retry</div>
                          )}
                        </td>
                        <td className="px-3 py-3.5 text-right text-zinc-400 hidden lg:table-cell">
                          {tc.duration > 0 ? `${tc.duration.toFixed(1)}s` : "—"}
                        </td>
                        <td className="px-3 py-3.5 text-right text-zinc-400 hidden lg:table-cell">
                          {tc.assertions > 0 ? tc.assertions : "—"}
                        </td>
                        <td className="px-5 py-3.5 text-right text-zinc-500 hidden sm:table-cell">
                          {tc.lastRun}
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                  {filteredTests.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-5 py-12 text-center text-zinc-600 font-mono text-sm">
                        No tests match the current filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="px-5 py-3 border-t border-zinc-800/60 bg-zinc-900/40 flex items-center justify-between">
              <span className="text-[10px] font-mono text-zinc-600">
                Showing {filteredTests.length} of {TEST_CASES.length} tests
              </span>
              <span className="text-[10px] font-mono text-zinc-600">
                {TEST_CASES.filter((t) => t.status === "passed").length} passed ·{" "}
                {TEST_CASES.filter((t) => t.status === "failed").length} failed ·{" "}
                {TEST_CASES.filter((t) => t.status === "flaky").length} flaky
              </span>
            </div>
          </div>
        </motion.div>

        {/* ── Automation Tools Grid ── */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
          className="mb-10"
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-6">
            <Settings className="w-5 h-5 text-emerald-400" />
            <h2 className="text-xl font-bold tracking-tight text-zinc-100">Tool Arsenal</h2>
            <div className="flex-1 h-px bg-zinc-800" />
            <span className="text-[10px] font-mono text-zinc-600">6 frameworks · all active</span>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {AUTOMATION_TOOLS.map((tool) => (
              <motion.div
                key={tool.name}
                variants={scaleIn}
                whileHover={{ scale: 1.01, y: -2 }}
                onClick={() => setExpandedTool(expandedTool === tool.name ? null : tool.name)}
                className="rounded-xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm p-5 cursor-pointer group hover:border-emerald-500/30 transition-all duration-300"
                style={{ boxShadow: "0 1px 2px rgba(0,0,0,0.06), 0 8px 24px -8px rgba(0,0,0,0.18)" }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-bold text-zinc-100 group-hover:text-white transition-colors">
                        {tool.name}
                      </span>
                      <span className="text-[9px] font-mono text-zinc-600 border border-zinc-800 px-1.5 py-0.5 rounded">
                        v{tool.version}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono text-emerald-400">{tool.role}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      ACTIVE
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-zinc-600 transition-transform duration-200 ${
                        expandedTool === tool.name ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between mb-3">
                  <div className="text-2xl font-black font-mono text-zinc-100">
                    {tool.tests.toLocaleString("en-US")}
                  </div>
                  <div className="text-[10px] font-mono text-zinc-600">tests</div>
                </div>

                {/* Progress bar */}
                <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden mb-3">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${(tool.tests / 1240) * 100}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                    className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-full"
                  />
                </div>

                <AnimatePresence>
                  {expandedTool === tool.name && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <p className="text-xs text-zinc-400 leading-relaxed mb-3 pt-2 border-t border-zinc-800">
                        {tool.desc}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {tool.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-full text-[9px] font-mono bg-zinc-800 text-zinc-400 border border-zinc-700/50"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* ── CI Integration Banner ── */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={fadeInUp}
          className="rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-950/40 via-zinc-900/60 to-cyan-950/30 p-8 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Shield className="w-5 h-5 text-emerald-400" />
                <span className="text-sm font-mono text-emerald-400 tracking-widest uppercase">CI/CD Integration</span>
              </div>
              <h3 className="text-2xl font-bold text-zinc-100 mb-2">
                Every commit is a quality gate
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed max-w-lg">
                All 2,847 tests run on every pull request via GitHub Actions and Jenkins pipelines.
                Failures block merges. Flakiness is tracked per-commit with automatic quarantine after 3 consecutive failures.
              </p>
              <div className="flex flex-wrap gap-3 mt-4">
                {["GitHub Actions", "Jenkins", "Docker", "Allure Reports", "Slack Alerts"].map((item) => (
                  <span
                    key={item}
                    className="flex items-center gap-1.5 text-xs font-mono text-zinc-300 bg-zinc-800/60 border border-zinc-700/50 px-3 py-1.5 rounded-lg"
                  >
                    <Check className="w-3 h-3 text-emerald-400" />
                    {item}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-3 flex-shrink-0">
              <Link
                href="/pipeline"
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm transition-all duration-200 shadow-[0_0_24px_rgba(16,185,129,0.3)] hover:shadow-[0_0_32px_rgba(16,185,129,0.5)]"
              >
                View Pipeline Gate
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/methodology"
                className="flex items-center gap-2 px-5 py-3 rounded-xl border border-zinc-700 hover:border-zinc-600 text-zinc-300 hover:text-white font-semibold text-sm transition-all duration-200 text-center justify-center"
              >
                Testing Methodology
              </Link>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}