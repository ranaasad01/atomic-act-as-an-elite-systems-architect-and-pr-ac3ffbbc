"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { Activity, AlertTriangle, CheckCircle, XCircle, Zap, Shield, GitBranch, Terminal, Play, Square, RotateCcw, ChevronRight, Clock, Cpu, Database, Wifi, WifiOff, Flame, Bug, Lock, Eye, TrendingUp, TrendingDown, AlertCircle, Circle } from 'lucide-react';
import { fadeInUp, staggerContainer, scaleIn, fadeIn } from "@/lib/motion";

// ─── Types ───────────────────────────────────────────────────────────────────

type GateStatus = "pending" | "running" | "passed" | "failed" | "skipped";
type ChaosType = "latency" | "fault" | "partition" | "cpu" | "memory" | "none";

interface PipelineGate {
  id: string;
  name: string;
  shortName: string;
  icon: React.ReactNode;
  status: GateStatus;
  duration: number | null;
  coverage?: number;
  tests?: number;
  passed?: number;
  failed?: number;
  details: string;
}

interface ChaosEvent {
  id: string;
  type: ChaosType;
  label: string;
  severity: "low" | "medium" | "high" | "critical";
  target: string;
  timestamp: string;
  active: boolean;
}

interface TerminalLine {
  id: number;
  ts: string;
  level: "info" | "warn" | "error" | "success" | "debug";
  msg: string;
}

interface MetricSnapshot {
  label: string;
  value: number;
  unit: string;
  trend: "up" | "down" | "stable";
  delta: string;
  color: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const INITIAL_GATES: PipelineGate[] = [
  {
    id: "lint",
    name: "Lint & Static Analysis",
    shortName: "Lint",
    icon: <Eye className="w-4 h-4" />,
    status: "passed",
    duration: 12,
    details: "ESLint + Pylint — 0 errors, 2 warnings suppressed",
  },
  {
    id: "unit",
    name: "Unit Test Suite",
    shortName: "Unit",
    icon: <CheckCircle className="w-4 h-4" />,
    status: "passed",
    duration: 38,
    coverage: 94,
    tests: 1247,
    passed: 1247,
    failed: 0,
    details: "pytest + Jest — 1247/1247 passed, 94% branch coverage",
  },
  {
    id: "mutation",
    name: "Mutation Testing",
    shortName: "Mutation",
    icon: <Bug className="w-4 h-4" />,
    status: "passed",
    duration: 94,
    coverage: 81,
    tests: 3820,
    passed: 3094,
    failed: 726,
    details: "Stryker — 81% mutation score, 726 survived (threshold: 75%)",
  },
  {
    id: "api",
    name: "API Integration",
    shortName: "API",
    icon: <Wifi className="w-4 h-4" />,
    status: "running",
    duration: null,
    tests: 312,
    passed: 289,
    failed: 0,
    details: "Postman/Newman — 289/312 complete, chaos injection active",
  },
  {
    id: "e2e",
    name: "E2E Playwright Suite",
    shortName: "E2E",
    icon: <Activity className="w-4 h-4" />,
    status: "pending",
    duration: null,
    details: "Playwright — awaiting API gate completion",
  },
  {
    id: "security",
    name: "Security Scan",
    shortName: "Security",
    icon: <Lock className="w-4 h-4" />,
    status: "pending",
    duration: null,
    details: "OWASP ZAP + Trivy — queued",
  },
];

const CHAOS_EVENTS: ChaosEvent[] = [
  {
    id: "c1",
    type: "latency",
    label: "Network Latency Injection",
    severity: "medium",
    target: "api-gateway",
    timestamp: "14:32:07",
    active: true,
  },
  {
    id: "c2",
    type: "fault",
    label: "HTTP 503 Fault Injection",
    severity: "high",
    target: "auth-service",
    timestamp: "14:31:44",
    active: false,
  },
  {
    id: "c3",
    type: "cpu",
    label: "CPU Spike Simulation",
    severity: "critical",
    target: "worker-pool",
    timestamp: "14:30:12",
    active: false,
  },
  {
    id: "c4",
    type: "partition",
    label: "Network Partition",
    severity: "critical",
    target: "db-replica",
    timestamp: "14:28:55",
    active: false,
  },
  {
    id: "c5",
    type: "memory",
    label: "Memory Pressure",
    severity: "medium",
    target: "cache-layer",
    timestamp: "14:27:30",
    active: false,
  },
];

const INITIAL_TERMINAL: TerminalLine[] = [
  { id: 1, ts: "14:32:01", level: "info", msg: "Pipeline run #4821 initiated — branch: feature/chaos-resilience" },
  { id: 2, ts: "14:32:03", level: "success", msg: "[LINT] ESLint completed — 0 errors across 847 files" },
  { id: 3, ts: "14:32:05", level: "success", msg: "[UNIT] pytest collected 1247 items — all passed (38.2s)" },
  { id: 4, ts: "14:32:08", level: "warn", msg: "[MUTATION] 726 mutants survived — reviewing boundary conditions" },
  { id: 5, ts: "14:32:10", level: "info", msg: "[API] Newman runner started — 312 requests queued" },
  { id: 6, ts: "14:32:12", level: "warn", msg: "[CHAOS] Latency injection active on api-gateway (+340ms p99)" },
  { id: 7, ts: "14:32:14", level: "info", msg: "[API] GET /v2/users/profile → 200 OK (412ms) ✓" },
  { id: 8, ts: "14:32:15", level: "info", msg: "[API] POST /v2/auth/token → 200 OK (189ms) ✓" },
  { id: 9, ts: "14:32:16", level: "error", msg: "[API] GET /v2/reports/export → 503 Service Unavailable (chaos fault)" },
  { id: 10, ts: "14:32:17", level: "info", msg: "[API] Retry #1 → GET /v2/reports/export → 200 OK (1204ms) ✓" },
];

const EXTRA_TERMINAL_LINES: TerminalLine[] = [
  { id: 100, ts: "14:32:18", level: "debug", msg: "[API] Assertion: response.body.data.length > 0 — PASS" },
  { id: 101, ts: "14:32:19", level: "info", msg: "[API] POST /v2/pipeline/trigger → 201 Created (88ms) ✓" },
  { id: 102, ts: "14:32:20", level: "success", msg: "[API] Contract validation passed — OpenAPI 3.1 schema ✓" },
  { id: 103, ts: "14:32:21", level: "warn", msg: "[CHAOS] p99 latency spike detected: 847ms (threshold: 500ms)" },
  { id: 104, ts: "14:32:22", level: "info", msg: "[API] DELETE /v2/sessions/stale → 204 No Content (44ms) ✓" },
  { id: 105, ts: "14:32:23", level: "error", msg: "[CHAOS] Fault injected: auth-service returning 503 (5% error rate)" },
  { id: 106, ts: "14:32:24", level: "info", msg: "[API] Retry logic validated — exponential backoff confirmed ✓" },
  { id: 107, ts: "14:32:25", level: "success", msg: "[API] 289/312 requests complete — 0 unexpected failures" },
  { id: 108, ts: "14:32:26", level: "info", msg: "[CHAOS] Resetting fault injection — restoring nominal state" },
  { id: 109, ts: "14:32:27", level: "debug", msg: "[METRICS] Throughput: 847 RPS | P99: 412ms | Error rate: 0.3%" },
];

const METRICS: MetricSnapshot[] = [
  { label: "Pipeline Health", value: 87, unit: "%", trend: "up", delta: "+3%", color: "emerald" },
  { label: "Test Coverage", value: 94, unit: "%", trend: "stable", delta: "0%", color: "cyan" },
  { label: "Mutation Score", value: 81, unit: "%", trend: "up", delta: "+2%", color: "violet" },
  { label: "P99 Latency", value: 412, unit: "ms", trend: "down", delta: "-88ms", color: "amber" },
  { label: "Error Rate", value: 0.3, unit: "%", trend: "down", delta: "-0.1%", color: "emerald" },
  { label: "Throughput", value: 847, unit: "RPS", trend: "up", delta: "+124", color: "cyan" },
];

const CHAOS_SCENARIOS = [
  { id: "s1", name: "Latency Storm", description: "Inject 200-800ms random latency across all service calls", severity: "medium", icon: <Clock className="w-4 h-4" /> },
  { id: "s2", name: "Cascade Failure", description: "Simulate auth-service outage triggering downstream failures", severity: "critical", icon: <Flame className="w-4 h-4" /> },
  { id: "s3", name: "CPU Saturation", description: "Pin worker threads to 95% CPU for 60 seconds", severity: "high", icon: <Cpu className="w-4 h-4" /> },
  { id: "s4", name: "DB Split Brain", description: "Partition primary/replica network — test read consistency", severity: "critical", icon: <Database className="w-4 h-4" /> },
  { id: "s5", name: "Memory Leak Sim", description: "Gradually exhaust heap — validate OOM recovery path", severity: "high", icon: <Activity className="w-4 h-4" /> },
  { id: "s6", name: "DNS Blackhole", description: "Drop DNS resolution for external dependencies", severity: "medium", icon: <WifiOff className="w-4 h-4" /> },
];

// ─── Variant helpers ──────────────────────────────────────────────────────────

const slideUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const pulseRing: Variants = {
  hidden: { scale: 1, opacity: 0.6 },
  visible: {
    scale: [1, 1.15, 1],
    opacity: [0.6, 1, 0.6],
    transition: { duration: 2, repeat: Infinity, ease: "easeInOut" },
  },
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: GateStatus }) {
  const map: Record<GateStatus, { label: string; cls: string; dot: string }> = {
    passed: { label: "PASSED", cls: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30", dot: "bg-emerald-400" },
    failed: { label: "FAILED", cls: "text-red-400 bg-red-500/10 border-red-500/30", dot: "bg-red-400" },
    running: { label: "RUNNING", cls: "text-amber-400 bg-amber-500/10 border-amber-500/30", dot: "bg-amber-400" },
    pending: { label: "PENDING", cls: "text-zinc-500 bg-zinc-800/50 border-zinc-700/30", dot: "bg-zinc-600" },
    skipped: { label: "SKIPPED", cls: "text-zinc-500 bg-zinc-800/50 border-zinc-700/30", dot: "bg-zinc-600" },
  };
  const { label, cls, dot } = map[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot} ${status === "running" ? "animate-pulse" : ""}`} />
      {label}
    </span>
  );
}

function SeverityBadge({ severity }: { severity: string }) {
  const map: Record<string, string> = {
    low: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
    medium: "text-amber-400 bg-amber-500/10 border-amber-500/30",
    high: "text-orange-400 bg-orange-500/10 border-orange-500/30",
    critical: "text-red-400 bg-red-500/10 border-red-500/30",
  };
  return (
    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border uppercase ${map[severity] ?? ""}`}>
      {severity}
    </span>
  );
}

function TerminalLevelTag({ level }: { level: TerminalLine["level"] }) {
  const map: Record<TerminalLine["level"], string> = {
    info: "text-cyan-400",
    warn: "text-amber-400",
    error: "text-red-400",
    success: "text-emerald-400",
    debug: "text-zinc-500",
  };
  return <span className={`font-mono text-[10px] font-bold uppercase w-12 shrink-0 ${map[level]}`}>[{level}]</span>;
}

function MiniSparkline({ color }: { color: string }) {
  const points = [40, 55, 38, 70, 52, 80, 65, 90, 72, 85];
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  const w = 80;
  const h = 28;
  const pts = points
    .map((v, i) => `${(i / (points.length - 1)) * w},${h - ((v - min) / range) * h}`)
    .join(" ");
  const colorMap: Record<string, string> = {
    emerald: "#10b981",
    cyan: "#06b6d4",
    violet: "#8b5cf6",
    amber: "#f59e0b",
  };
  const stroke = colorMap[color] ?? "#10b981";
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
      <polyline points={pts} fill="none" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
      <circle cx={(9 / 9) * w} cy={h - ((points[9] - min) / range) * h} r="2.5" fill={stroke} />
    </svg>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function PipelinePage() {
  const [gates, setGates] = useState<PipelineGate[]>(INITIAL_GATES);
  const [chaosEvents, setChaosEvents] = useState<ChaosEvent[]>(CHAOS_EVENTS);
  const [terminalLines, setTerminalLines] = useState<TerminalLine[]>(INITIAL_TERMINAL);
  const [activeScenario, setActiveScenario] = useState<string | null>(null);
  const [pipelineRunning, setPipelineRunning] = useState(true);
  const [chaosMode, setChaosMode] = useState(true);
  const [selectedGate, setSelectedGate] = useState<string | null>("api");
  const [lineCounter, setLineCounter] = useState(200);
  const terminalRef = useRef<HTMLDivElement>(null);

  // Simulate terminal streaming
  useEffect(() => {
    if (!pipelineRunning) return;
    const pool = [...EXTRA_TERMINAL_LINES];
    let idx = 0;
    const interval = setInterval(() => {
      const base = pool[idx % pool.length];
      const newLine: TerminalLine = {
        ...base,
        id: lineCounter + idx,
        ts: "14:32:" + String(27 + idx).padStart(2, "0"),
      };
      setTerminalLines((prev) => [...prev.slice(-40), newLine]);
      idx++;
    }, 1400);
    return () => clearInterval(interval);
  }, [pipelineRunning, lineCounter]);

  // Auto-scroll terminal
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminalLines]);

  // Simulate API gate progress
  useEffect(() => {
    if (!pipelineRunning) return;
    const interval = setInterval(() => {
      setGates((prev) =>
        prev.map((g) => {
          if (g.id === "api" && g.status === "running") {
            const newPassed = Math.min((g.passed ?? 289) + 3, g.tests ?? 312);
            const done = newPassed >= (g.tests ?? 312);
            return {
              ...g,
              passed: newPassed,
              status: done ? "passed" : "running",
              duration: done ? 67 : null,
            };
          }
          return g;
        })
      );
    }, 2000);
    return () => clearInterval(interval);
  }, [pipelineRunning]);

  // Unlock E2E when API passes
  useEffect(() => {
    const apiGate = gates.find((g) => g.id === "api");
    if (apiGate?.status === "passed") {
      setGates((prev) =>
        prev.map((g) => {
          if (g.id === "e2e" && g.status === "pending") {
            return { ...g, status: "running" };
          }
          return g;
        })
      );
    }
  }, [gates]);

  function triggerChaos(scenarioId: string) {
    setActiveScenario(scenarioId);
    const scenario = CHAOS_SCENARIOS.find((s) => s.id === scenarioId);
    if (!scenario) return;
    const newEvent: ChaosEvent = {
      id: `c${Date.now()}`,
      type: "fault",
      label: scenario.name,
      severity: scenario.severity as ChaosEvent["severity"],
      target: "system",
      timestamp: "14:33:00",
      active: true,
    };
    setChaosEvents((prev) => [newEvent, ...prev.slice(0, 7)]);
    setTimeout(() => {
      setActiveScenario(null);
      setChaosEvents((prev) =>
        prev.map((e) => (e.id === newEvent.id ? { ...e, active: false } : e))
      );
    }, 5000);
  }

  function resetPipeline() {
    setGates(INITIAL_GATES);
    setTerminalLines(INITIAL_TERMINAL);
    setPipelineRunning(true);
    setLineCounter((c) => c + 100);
  }

  const passedGates = gates.filter((g) => g.status === "passed").length;
  const totalGates = gates.length;
  const overallProgress = Math.round((passedGates / totalGates) * 100);

  return (
    <main className="min-h-screen bg-[#09090b] text-zinc-100 pt-20 pb-32 relative overflow-hidden">
      {/* Grid overlay */}
      <div
        className="pointer-events-none fixed inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(16,185,129,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.5) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Ambient glow */}
      <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[900px] h-[400px] bg-emerald-500/5 blur-[120px] rounded-full" />
      <div className="pointer-events-none fixed bottom-0 right-0 w-[600px] h-[400px] bg-red-500/4 blur-[100px] rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* ── Page Header ── */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="mb-10"
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-2 mb-3">
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-red-500/10 border border-red-500/30 text-red-400 uppercase tracking-widest">
              Chaos Active
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 uppercase tracking-widest">
              Run #4821
            </span>
            <span className="text-[10px] font-mono text-zinc-600">branch: feature/chaos-resilience</span>
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white mb-3"
          >
            Chaos Engineering
            <span className="text-emerald-400"> & Pipeline Gate</span>
          </motion.h1>

          <motion.p variants={fadeInUp} className="text-zinc-400 text-base leading-relaxed max-w-2xl">
            Real-time DevOps gate timeline with live fault injection, mutation testing, and
            automated resilience validation across every quality checkpoint.
          </motion.p>
        </motion.div>

        {/* ── Metric Strip ── */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8"
        >
          {METRICS.map((m) => {
            const colorMap: Record<string, { text: string; border: string; bg: string }> = {
              emerald: { text: "text-emerald-400", border: "border-emerald-500/20", bg: "bg-emerald-500/5" },
              cyan: { text: "text-cyan-400", border: "border-cyan-500/20", bg: "bg-cyan-500/5" },
              violet: { text: "text-violet-400", border: "border-violet-500/20", bg: "bg-violet-500/5" },
              amber: { text: "text-amber-400", border: "border-amber-500/20", bg: "bg-amber-500/5" },
            };
            const c = colorMap[m.color] ?? colorMap.emerald;
            return (
              <motion.div
                key={m.label}
                variants={scaleIn}
                whileHover={{ scale: 1.03, y: -2 }}
                className={`rounded-xl border ${c.border} ${c.bg} p-3 backdrop-blur-sm`}
              >
                <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-1">{m.label}</div>
                <div className={`text-xl font-bold font-mono ${c.text}`}>
                  {m.value.toLocaleString("en-US")}<span className="text-xs text-zinc-500 ml-0.5">{m.unit}</span>
                </div>
                <div className="flex items-center gap-1 mt-1">
                  {m.trend === "up" ? (
                    <TrendingUp className="w-3 h-3 text-emerald-400" />
                  ) : m.trend === "down" ? (
                    <TrendingDown className="w-3 h-3 text-red-400" />
                  ) : (
                    <Circle className="w-3 h-3 text-zinc-600" />
                  )}
                  <span className="text-[10px] font-mono text-zinc-500">{m.delta}</span>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* ── Pipeline Gate Timeline ── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
          className="mb-8"
        >
          <motion.div variants={fadeInUp} className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-white font-mono">DevOps Gate Timeline</h2>
              <p className="text-xs text-zinc-500 font-mono mt-0.5">
                {passedGates}/{totalGates} gates passed — {overallProgress}% complete
              </p>
            </div>
            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={resetPipeline}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-600 text-xs font-mono transition-all duration-200"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setPipelineRunning((v) => !v)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono transition-all duration-200 ${
                  pipelineRunning
                    ? "bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20"
                    : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20"
                }`}
              >
                {pipelineRunning ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                {pipelineRunning ? "Pause" : "Resume"}
              </motion.button>
            </div>
          </motion.div>

          {/* Progress bar */}
          <motion.div variants={fadeInUp} className="mb-6">
            <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${overallProgress}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
          </motion.div>

          {/* Gate cards — horizontal scroll on mobile */}
          <div className="overflow-x-auto pb-2">
            <div className="flex items-stretch gap-0 min-w-max lg:min-w-0 lg:grid lg:grid-cols-6">
              {gates.map((gate, idx) => {
                const isSelected = selectedGate === gate.id;
                const statusColors: Record<GateStatus, { border: string; bg: string; icon: string; glow: string }> = {
                  passed: { border: "border-emerald-500/40", bg: "bg-emerald-500/5", icon: "text-emerald-400", glow: "shadow-[0_0_16px_rgba(16,185,129,0.15)]" },
                  failed: { border: "border-red-500/40", bg: "bg-red-500/5", icon: "text-red-400", glow: "shadow-[0_0_16px_rgba(239,68,68,0.15)]" },
                  running: { border: "border-amber-500/40", bg: "bg-amber-500/5", icon: "text-amber-400", glow: "shadow-[0_0_16px_rgba(245,158,11,0.2)]" },
                  pending: { border: "border-zinc-700/40", bg: "bg-zinc-900/50", icon: "text-zinc-600", glow: "" },
                  skipped: { border: "border-zinc-700/40", bg: "bg-zinc-900/50", icon: "text-zinc-600", glow: "" },
                };
                const sc = statusColors[gate.status];
                return (
                  <div key={gate.id} className="flex items-center">
                    <motion.button
                      variants={slideUp}
                      whileHover={{ scale: 1.02, y: -2 }}
                      onClick={() => setSelectedGate(isSelected ? null : gate.id)}
                      className={`relative flex flex-col items-center p-4 rounded-xl border transition-all duration-300 cursor-pointer w-36 lg:w-auto lg:flex-1 ${sc.border} ${sc.bg} ${sc.glow} ${
                        isSelected ? "ring-1 ring-emerald-500/40" : ""
                      }`}
                    >
                      {gate.status === "running" && (
                        <motion.div
                          className="absolute inset-0 rounded-xl border border-amber-500/30"
                          animate={{ opacity: [0.3, 0.8, 0.3] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                        />
                      )}
                      <div className={`mb-2 ${sc.icon}`}>{gate.icon}</div>
                      <div className="text-[11px] font-mono font-bold text-white text-center mb-1">{gate.shortName}</div>
                      <StatusBadge status={gate.status} />
                      {gate.duration !== null && (
                        <div className="text-[10px] font-mono text-zinc-600 mt-1">{gate.duration}s</div>
                      )}
                      {gate.status === "running" && (
                        <div className="text-[10px] font-mono text-amber-400 mt-1 animate-pulse">
                          {gate.passed ?? 0}/{gate.tests ?? 0}
                        </div>
                      )}
                    </motion.button>
                    {idx < gates.length - 1 && (
                      <ChevronRight className="w-4 h-4 text-zinc-700 mx-1 shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Gate detail panel */}
          <AnimatePresence>
            {selectedGate && (() => {
              const gate = gates.find((g) => g.id === selectedGate);
              if (!gate) return null;
              return (
                <motion.div
                  key={selectedGate}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="mt-4 overflow-hidden"
                >
                  <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 backdrop-blur-sm">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-sm font-bold text-white font-mono">{gate.name}</h3>
                        <p className="text-xs text-zinc-500 font-mono mt-0.5">{gate.details}</p>
                      </div>
                      <StatusBadge status={gate.status} />
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {gate.tests !== undefined && (
                        <div className="bg-zinc-800/50 rounded-lg p-3">
                          <div className="text-[10px] font-mono text-zinc-500 mb-1">Total Tests</div>
                          <div className="text-lg font-bold font-mono text-white">{(gate.tests ?? 0).toLocaleString("en-US")}</div>
                        </div>
                      )}
                      {gate.passed !== undefined && (
                        <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-lg p-3">
                          <div className="text-[10px] font-mono text-zinc-500 mb-1">Passed</div>
                          <div className="text-lg font-bold font-mono text-emerald-400">{(gate.passed ?? 0).toLocaleString("en-US")}</div>
                        </div>
                      )}
                      {gate.failed !== undefined && (
                        <div className={`rounded-lg p-3 ${(gate.failed ?? 0) > 0 ? "bg-red-500/5 border border-red-500/20" : "bg-zinc-800/50"}`}>
                          <div className="text-[10px] font-mono text-zinc-500 mb-1">Failed</div>
                          <div className={`text-lg font-bold font-mono ${(gate.failed ?? 0) > 0 ? "text-red-400" : "text-zinc-400"}`}>
                            {(gate.failed ?? 0).toLocaleString("en-US")}
                          </div>
                        </div>
                      )}
                      {gate.coverage !== undefined && (
                        <div className="bg-violet-500/5 border border-violet-500/20 rounded-lg p-3">
                          <div className="text-[10px] font-mono text-zinc-500 mb-1">Coverage</div>
                          <div className="text-lg font-bold font-mono text-violet-400">{gate.coverage}%</div>
                        </div>
                      )}
                      {gate.duration !== null && gate.duration !== undefined && (
                        <div className="bg-zinc-800/50 rounded-lg p-3">
                          <div className="text-[10px] font-mono text-zinc-500 mb-1">Duration</div>
                          <div className="text-lg font-bold font-mono text-cyan-400">{gate.duration}s</div>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })()}
          </AnimatePresence>
        </motion.section>

        {/* ── Two-column: Chaos Controls + Terminal ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">

          {/* Chaos Control Panel */}
          <motion.section
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-white font-mono flex items-center gap-2">
                  <Flame className="w-4 h-4 text-red-400" />
                  Chaos Control Panel
                </h2>
                <p className="text-xs text-zinc-500 font-mono mt-0.5">Inject faults to validate system resilience</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-zinc-500">CHAOS MODE</span>
                <button
                  onClick={() => setChaosMode((v) => !v)}
                  className={`relative w-10 h-5 rounded-full transition-all duration-300 ${
                    chaosMode ? "bg-red-500/80" : "bg-zinc-700"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-300 ${
                      chaosMode ? "left-5" : "left-0.5"
                    }`}
                  />
                </button>
              </div>
            </motion.div>

            <div className="space-y-2">
              {CHAOS_SCENARIOS.map((scenario) => {
                const isActive = activeScenario === scenario.id;
                const severityColors: Record<string, string> = {
                  low: "border-emerald-500/20 hover:border-emerald-500/40",
                  medium: "border-amber-500/20 hover:border-amber-500/40",
                  high: "border-orange-500/20 hover:border-orange-500/40",
                  critical: "border-red-500/20 hover:border-red-500/40",
                };
                return (
                  <motion.div
                    key={scenario.id}
                    variants={slideUp}
                    whileHover={{ x: 2 }}
                    className={`flex items-center justify-between p-3 rounded-xl border bg-zinc-900/60 backdrop-blur-sm transition-all duration-200 ${
                      severityColors[scenario.severity] ?? "border-zinc-700/40"
                    } ${isActive ? "ring-1 ring-red-500/40 bg-red-500/5" : ""}`}
                  >
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="text-zinc-500 mt-0.5 shrink-0">{scenario.icon}</div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-xs font-mono font-bold text-white">{scenario.name}</span>
                          <SeverityBadge severity={scenario.severity} />
                        </div>
                        <p className="text-[11px] text-zinc-500 font-mono leading-relaxed truncate">{scenario.description}</p>
                      </div>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => chaosMode && triggerChaos(scenario.id)}
                      disabled={!chaosMode || isActive}
                      className={`ml-3 shrink-0 px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold border transition-all duration-200 ${
                        isActive
                          ? "bg-red-500/20 border-red-500/40 text-red-400 animate-pulse"
                          : chaosMode
                          ? "bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-400"
                          : "bg-zinc-900 border-zinc-800 text-zinc-700 cursor-not-allowed"
                      }`}
                    >
                      {isActive ? "ACTIVE" : "INJECT"}
                    </motion.button>
                  </motion.div>
                );
              })}
            </div>
          </motion.section>

          {/* Live Terminal */}
          <motion.section
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={fadeIn}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white font-mono flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                Pipeline Log Stream
              </h2>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] font-mono text-zinc-500">LIVE</span>
              </div>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-[#0a0a0c] overflow-hidden shadow-[0_4px_32px_rgba(0,0,0,0.4)]">
              {/* Terminal header */}
              <div className="flex items-center gap-2 px-4 py-2.5 border-b border-zinc-800 bg-zinc-900/80">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
                <span className="text-[10px] font-mono text-zinc-600 ml-2">pipeline-run-4821.log</span>
              </div>

              {/* Terminal body */}
              <div
                ref={terminalRef}
                className="h-80 overflow-y-auto p-4 space-y-1 font-mono text-[11px] scrollbar-thin scrollbar-track-transparent scrollbar-thumb-zinc-800"
              >
                <AnimatePresence initial={false}>
                  {terminalLines.map((line) => (
                    <motion.div
                      key={line.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-start gap-2 leading-relaxed"
                    >
                      <span className="text-zinc-700 shrink-0">{line.ts}</span>
                      <TerminalLevelTag level={line.level} />
                      <span
                        className={
                          line.level === "error"
                            ? "text-red-300"
                            : line.level === "warn"
                            ? "text-amber-300"
                            : line.level === "success"
                            ? "text-emerald-300"
                            : line.level === "debug"
                            ? "text-zinc-600"
                            : "text-zinc-300"
                        }
                      >
                        {line.msg}
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
                <div className="flex items-center gap-1 mt-2">
                  <span className="text-emerald-400">$</span>
                  <motion.span
                    animate={{ opacity: [1, 0, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="w-2 h-3.5 bg-emerald-400 inline-block"
                  />
                </div>
              </div>
            </div>
          </motion.section>
        </div>

        {/* ── Chaos Event Log + Sparklines ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

          {/* Chaos Event Log */}
          <motion.section
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={staggerContainer}
            className="lg:col-span-2"
          >
            <motion.h2 variants={fadeInUp} className="text-base font-bold text-white font-mono flex items-center gap-2 mb-4">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              Chaos Event Log
            </motion.h2>

            <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 overflow-hidden">
              <div className="grid grid-cols-5 px-4 py-2 border-b border-zinc-800 text-[10px] font-mono text-zinc-600 uppercase tracking-wider">
                <span>Event</span>
                <span>Target</span>
                <span>Severity</span>
                <span>Time</span>
                <span>Status</span>
              </div>
              <div className="divide-y divide-zinc-800/60">
                {chaosEvents.map((event) => (
                  <motion.div
                    key={event.id}
                    variants={slideUp}
                    className={`grid grid-cols-5 px-4 py-3 items-center text-xs font-mono transition-all duration-300 ${
                      event.active ? "bg-red-500/5" : ""
                    }`}
                  >
                    <span className="text-zinc-300 truncate pr-2">{event.label}</span>
                    <span className="text-zinc-500 truncate pr-2">{event.target}</span>
                    <span><SeverityBadge severity={event.severity} /></span>
                    <span className="text-zinc-600">{event.timestamp}</span>
                    <span>
                      {event.active ? (
                        <span className="flex items-center gap-1 text-red-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                          ACTIVE
                        </span>
                      ) : (
                        <span className="text-zinc-600">RESOLVED</span>
                      )}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.section>

          {/* Metric Sparklines */}
          <motion.section
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={staggerContainer}
          >
            <motion.h2 variants={fadeInUp} className="text-base font-bold text-white font-mono flex items-center gap-2 mb-4">
              <Activity className="w-4 h-4 text-cyan-400" />
              Live Telemetry
            </motion.h2>

            <div className="space-y-3">
              {METRICS.slice(0, 4).map((m) => {
                const colorMap: Record<string, { text: string; border: string }> = {
                  emerald: { text: "text-emerald-400", border: "border-emerald-500/20" },
                  cyan: { text: "text-cyan-400", border: "border-cyan-500/20" },
                  violet: { text: "text-violet-400", border: "border-violet-500/20" },
                  amber: { text: "text-amber-400", border: "border-amber-500/20" },
                };
                const c = colorMap[m.color] ?? colorMap.emerald;
                return (
                  <motion.div
                    key={m.label}
                    variants={scaleIn}
                    className={`flex items-center justify-between p-3 rounded-xl border ${c.border} bg-zinc-900/60 backdrop-blur-sm`}
                  >
                    <div>
                      <div className="text-[10px] font-mono text-zinc-500 mb-1">{m.label}</div>
                      <div className={`text-base font-bold font-mono ${c.text}`}>
                        {m.value.toLocaleString("en-US")}{m.unit}
                      </div>
                    </div>
                    <MiniSparkline color={m.color} />
                  </motion.div>
                );
              })}
            </div>
          </motion.section>
        </div>

        {/* ── Resilience Scorecard ── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
          className="mb-8"
        >
          <motion.h2 variants={fadeInUp} className="text-base font-bold text-white font-mono flex items-center gap-2 mb-6">
            <Shield className="w-4 h-4 text-violet-400" />
            Resilience Scorecard
          </motion.h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: "Fault Tolerance",
                score: 92,
                description: "System recovered from 23/25 injected faults without data loss",
                color: "emerald",
                icon: <Shield className="w-5 h-5" />,
              },
              {
                label: "Recovery Time",
                score: 78,
                description: "Mean time to recovery: 4.2s — target is sub-3s for critical paths",
                color: "amber",
                icon: <Clock className="w-5 h-5" />,
              },
              {
                label: "Blast Radius",
                score: 85,
                description: "Failure isolation effective — 94% of faults contained to origin service",
                color: "cyan",
                icon: <Zap className="w-5 h-5" />,
              },
              {
                label: "Observability",
                score: 96,
                description: "All chaos events captured in distributed traces with full context",
                color: "violet",
                icon: <Eye className="w-5 h-5" />,
              },
            ].map((item) => {
              const colorMap: Record<string, { text: string; border: string; bg: string; bar: string }> = {
                emerald: { text: "text-emerald-400", border: "border-emerald-500/20", bg: "bg-emerald-500/5", bar: "bg-emerald-500" },
                amber: { text: "text-amber-400", border: "border-amber-500/20", bg: "bg-amber-500/5", bar: "bg-amber-500" },
                cyan: { text: "text-cyan-400", border: "border-cyan-500/20", bg: "bg-cyan-500/5", bar: "bg-cyan-500" },
                violet: { text: "text-violet-400", border: "border-violet-500/20", bg: "bg-violet-500/5", bar: "bg-violet-500" },
              };
              const c = colorMap[item.color] ?? colorMap.emerald;
              return (
                <motion.div
                  key={item.label}
                  variants={scaleIn}
                  whileHover={{ scale: 1.02, y: -3 }}
                  className={`rounded-xl border ${c.border} ${c.bg} p-5 backdrop-blur-sm`}
                >
                  <div className={`mb-3 ${c.text}`}>{item.icon}</div>
                  <div className="flex items-end justify-between mb-2">
                    <span className="text-xs font-mono font-bold text-white">{item.label}</span>
                    <span className={`text-2xl font-bold font-mono ${c.text}`}>{item.score}</span>
                  </div>
                  <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden mb-3">
                    <motion.div
                      className={`h-full rounded-full ${c.bar}`}
                      initial={{ width: 0 }}
                      whileInView={{ width: `${item.score}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
                    />
                  </div>
                  <p className="text-[11px] text-zinc-500 font-mono leading-relaxed">{item.description}</p>
                </motion.div>
              );
            })}
          </div>
        </motion.section>

        {/* ── Quality Gates Summary ── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
        >
          <motion.h2 variants={fadeInUp} className="text-base font-bold text-white font-mono flex items-center gap-2 mb-6">
            <GitBranch className="w-4 h-4 text-emerald-400" />
            Quality Gate Thresholds
          </motion.h2>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 overflow-hidden">
            <div className="grid grid-cols-4 px-6 py-3 border-b border-zinc-800 text-[10px] font-mono text-zinc-600 uppercase tracking-wider">
              <span>Gate</span>
              <span>Threshold</span>
              <span>Actual</span>
              <span>Result</span>
            </div>
            <div className="divide-y divide-zinc-800/60">
              {[
                { gate: "Unit Test Pass Rate", threshold: ">= 99%", actual: "100%", pass: true },
                { gate: "Branch Coverage", threshold: ">= 90%", actual: "94%", pass: true },
                { gate: "Mutation Score", threshold: ">= 75%", actual: "81%", pass: true },
                { gate: "API Contract Compliance", threshold: "100%", actual: "100%", pass: true },
                { gate: "P99 Latency (chaos)", threshold: "< 1000ms", actual: "847ms", pass: true },
                { gate: "Error Rate (chaos)", threshold: "< 1%", actual: "0.3%", pass: true },
                { gate: "Security Vulnerabilities (critical)", threshold: "0", actual: "Pending", pass: null },
                { gate: "E2E Smoke Suite", threshold: ">= 95%", actual: "Pending", pass: null },
              ].map((row) => (
                <motion.div
                  key={row.gate}
                  variants={slideUp}
                  className="grid grid-cols-4 px-6 py-3.5 items-center text-xs font-mono hover:bg-zinc-800/30 transition-colors duration-150"
                >
                  <span className="text-zinc-300">{row.gate}</span>
                  <span className="text-zinc-500">{row.threshold}</span>
                  <span className={row.pass === true ? "text-emerald-400" : row.pass === false ? "text-red-400" : "text-zinc-600"}>
                    {row.actual}
                  </span>
                  <span>
                    {row.pass === true ? (
                      <span className="flex items-center gap-1.5 text-emerald-400">
                        <CheckCircle className="w-3.5 h-3.5" />
                        PASS
                      </span>
                    ) : row.pass === false ? (
                      <span className="flex items-center gap-1.5 text-red-400">
                        <XCircle className="w-3.5 h-3.5" />
                        FAIL
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-zinc-600">
                        <AlertCircle className="w-3.5 h-3.5" />
                        PENDING
                      </span>
                    )}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>

      </div>
    </main>
  );
}