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
    name: "Static Analysis & Code Review",
    shortName: "Lint",
    icon: <Eye className="w-4 h-4" />,
    status: "passed",
    duration: 12,
    details: "Code review and static analysis — 0 critical issues",
  },
  {
    id: "unit",
    name: "Functional Test Suite",
    shortName: "Functional",
    icon: <CheckCircle className="w-4 h-4" />,
    status: "passed",
    duration: 38,
    coverage: 94,
    tests: 247,
    passed: 247,
    failed: 0,
    details: "Manual functional test cases — 247/247 passed",
  },
  {
    id: "mutation",
    name: "Regression Test Suite",
    shortName: "Regression",
    icon: <Bug className="w-4 h-4" />,
    status: "passed",
    duration: 94,
    coverage: 91,
    tests: 180,
    passed: 164,
    failed: 16,
    details: "Regression coverage — 91% pass rate, 16 re-verified after fixes",
  },
  {
    id: "api",
    name: "API Integration (Postman)",
    shortName: "API",
    icon: <Wifi className="w-4 h-4" />,
    status: "running",
    duration: null,
    tests: 89,
    passed: 82,
    failed: 0,
    details: "Postman/Newman — 82/89 complete, validating Veridat endpoints",
  },
  {
    id: "e2e",
    name: "E2E Playwright Suite",
    shortName: "E2E",
    icon: <Activity className="w-4 h-4" />,
    status: "pending",
    duration: null,
    details: "Playwright — critical flows: auth, upload, payment, chat",
  },
  {
    id: "security",
    name: "Security & Auth Validation",
    shortName: "Security",
    icon: <Lock className="w-4 h-4" />,
    status: "pending",
    duration: null,
    details: "OTP, RBAC, session handling, KYC flow verification",
  },
];

const CHAOS_EVENTS: ChaosEvent[] = [
  {
    id: "c1",
    type: "latency",
    label: "Veridat API Timeout Simulation",
    severity: "medium",
    target: "veridat-api-gateway",
    timestamp: "14:32:07",
    active: true,
  },
  {
    id: "c2",
    type: "fault",
    label: "Auth Service Failure (OTP endpoint)",
    severity: "high",
    target: "auth-service",
    timestamp: "14:31:44",
    active: false,
  },
  {
    id: "c3",
    type: "cpu",
    label: "File Upload Error (Large Dataset)",
    severity: "critical",
    target: "upload-service",
    timestamp: "14:30:12",
    active: false,
  },
  {
    id: "c4",
    type: "partition",
    label: "Payment Gateway Error (Stripe)",
    severity: "critical",
    target: "stripe-integration",
    timestamp: "14:28:55",
    active: false,
  },
  {
    id: "c5",
    type: "memory",
    label: "Cloud Import Timeout (Google Drive)",
    severity: "high",
    target: "cloud-import-service",
    timestamp: "14:27:30",
    active: false,
  },
  {
    id: "c6",
    type: "latency",
    label: "KYC Verification Delay",
    severity: "medium",
    target: "kyc-service",
    timestamp: "14:25:18",
    active: false,
  },
];

const INITIAL_METRICS: MetricSnapshot[] = [
  { label: "System Health", value: 94, unit: "%", trend: "down", delta: "-6%", color: "amber" },
  { label: "P99 Latency", value: 342, unit: "ms", trend: "up", delta: "+200ms", color: "red" },
  { label: "Pass Rate", value: 97.4, unit: "%", trend: "down", delta: "-0.8%", color: "emerald" },
  { label: "Fault Events", value: 6, unit: "", trend: "up", delta: "+6", color: "red" },
];

const INITIAL_TERMINAL: TerminalLine[] = [
  { id: 1, ts: "14:32:07", level: "info", msg: "[PIPELINE] Gate runner initialized — Veridat QA pipeline v2.4.1" },
  { id: 2, ts: "14:32:08", level: "success", msg: "[LINT] Static analysis complete — 0 critical, 3 warnings" },
  { id: 3, ts: "14:32:09", level: "success", msg: "[FUNCTIONAL] 247/247 test cases passed — 0 failures" },
  { id: 4, ts: "14:32:10", level: "success", msg: "[REGRESSION] 164/180 passed — 16 re-verified after bug fixes" },
  { id: 5, ts: "14:32:11", level: "info", msg: "[API] Postman/Newman runner started — 89 requests queued" },
  { id: 6, ts: "14:32:12", level: "info", msg: "[API] POST /api/v1/datasets/upload → 201 Created (142ms)" },
  { id: 7, ts: "14:32:13", level: "warn", msg: "[CHAOS] Latency injection active — veridat-api-gateway +200ms" },
  { id: 8, ts: "14:32:14", level: "error", msg: "[CHAOS] Auth service fault detected — OTP endpoint degraded" },
  { id: 9, ts: "14:32:15", level: "info", msg: "[API] GET /api/v1/users/kyc-status → 200 OK (89ms)" },
  { id: 10, ts: "14:32:16", level: "success", msg: "[API] Stripe payment endpoint validated — 200 OK" },
];

const LOG_POOL: Omit<TerminalLine, "id" | "ts">[] = [
  { level: "info", msg: "[API] POST /api/v1/auth/otp/verify → 200 OK (67ms)" },
  { level: "success", msg: "[API] GET /api/v1/datasets → 200 OK — 12 records returned" },
  { level: "warn", msg: "[CHAOS] Packet loss 8% detected on upload-service" },
  { level: "info", msg: "[API] POST /api/v1/payments/stripe → 201 Created (234ms)" },
  { level: "error", msg: "[CHAOS] CPU starvation — upload-service response time 4200ms" },
  { level: "success", msg: "[API] RBAC validation — admin role access confirmed" },
  { level: "info", msg: "[API] GET /api/v1/cloud/gdrive/import → 200 OK (312ms)" },
  { level: "warn", msg: "[CHAOS] Memory pressure — GC thrashing on file-processor" },
  { level: "success", msg: "[API] Malware scan endpoint → clean (0 threats detected)" },
  { level: "info", msg: "[API] POST /api/v1/kyc/submit → 202 Accepted (178ms)" },
  { level: "success", msg: "[API] Download integrity checksum — MATCH (SHA-256 verified)" },
  { level: "warn", msg: "[CHAOS] Network jitter 45ms — chat-service message ordering affected" },
  { level: "info", msg: "[API] GET /api/v1/admin/users → 200 OK — 34 users listed" },
  { level: "success", msg: "[API] Session token validation — valid, expires in 3600s" },
  { level: "error", msg: "[CHAOS] Stripe webhook timeout — retry #1 of 3" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getTimestamp(): string {
  const now = new Date();
  return [
    now.getHours().toString().padStart(2, "0"),
    now.getMinutes().toString().padStart(2, "0"),
    now.getSeconds().toString().padStart(2, "0"),
  ].join(":");
}

function statusColor(status: GateStatus): string {
  switch (status) {
    case "passed": return "text-emerald-400";
    case "running": return "text-amber-400";
    case "failed": return "text-red-400";
    case "skipped": return "text-zinc-500";
    default: return "text-zinc-500";
  }
}

function statusBg(status: GateStatus): string {
  switch (status) {
    case "passed": return "bg-emerald-500/10 border-emerald-500/30 text-emerald-400";
    case "running": return "bg-amber-500/10 border-amber-500/30 text-amber-400";
    case "failed": return "bg-red-500/10 border-red-500/30 text-red-400";
    case "skipped": return "bg-zinc-800/60 border-zinc-700/40 text-zinc-500";
    default: return "bg-zinc-800/40 border-zinc-700/30 text-zinc-500";
  }
}

function severityBadge(severity: ChaosEvent["severity"]): string {
  switch (severity) {
    case "critical": return "bg-red-500/15 border border-red-500/30 text-red-400";
    case "high": return "bg-amber-500/15 border border-amber-500/30 text-amber-400";
    case "medium": return "bg-cyan-500/15 border border-cyan-500/30 text-cyan-400";
    default: return "bg-zinc-800/60 border border-zinc-700/40 text-zinc-400";
  }
}

function levelColor(level: TerminalLine["level"]): string {
  switch (level) {
    case "success": return "text-emerald-400";
    case "warn": return "text-amber-400";
    case "error": return "text-red-400";
    case "debug": return "text-zinc-500";
    default: return "text-cyan-300";
  }
}

function levelPrefix(level: TerminalLine["level"]): string {
  switch (level) {
    case "success": return "✓";
    case "warn": return "⚠";
    case "error": return "✗";
    case "debug": return "·";
    default: return "›";
  }
}

function metricColor(color: string): string {
  switch (color) {
    case "emerald": return "text-emerald-400";
    case "amber": return "text-amber-400";
    case "red": return "text-red-400";
    case "cyan": return "text-cyan-400";
    default: return "text-zinc-300";
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function PipelineChaosGatePage() {
  const [gates, setGates] = useState<PipelineGate[]>(INITIAL_GATES);
  const [chaosEvents] = useState<ChaosEvent[]>(CHAOS_EVENTS);
  const [metrics, setMetrics] = useState<MetricSnapshot[]>(INITIAL_METRICS);
  const [terminalLines, setTerminalLines] = useState<TerminalLine[]>(INITIAL_TERMINAL);
  const [isRunning, setIsRunning] = useState(false);
  const [chaosActive, setChaosActive] = useState(true);
  const [logCounter, setLogCounter] = useState(INITIAL_TERMINAL.length + 1);
  const terminalRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Auto-scroll terminal
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminalLines]);

  // Stream terminal logs
  useEffect(() => {
    const interval = setInterval(() => {
      const template = LOG_POOL[Math.floor(Math.random() * LOG_POOL.length)];
      setLogCounter((prev) => {
        const newId = prev + 1;
        setTerminalLines((lines) =>
          [...lines, { id: newId, ts: getTimestamp(), ...template }].slice(-80)
        );
        return newId;
      });
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  // Simulate pipeline progression
  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setGates((prev) => {
        const runningIdx = prev.findIndex((g) => g.status === "running");
        if (runningIdx === -1) {
          const pendingIdx = prev.findIndex((g) => g.status === "pending");
          if (pendingIdx === -1) {
            setIsRunning(false);
            return prev;
          }
          return prev.map((g, i) =>
            i === pendingIdx ? { ...g, status: "running" } : g
          );
        }
        const passed = Math.random() > 0.15;
        return prev.map((g, i) =>
          i === runningIdx
            ? { ...g, status: passed ? "passed" : "failed", duration: Math.floor(Math.random() * 120 + 10) }
            : g
        );
      });
    }, 2500);
    intervalRef.current = interval;
    return () => clearInterval(interval);
  }, [isRunning]);

  function handleRun() {
    setGates(INITIAL_GATES.map((g) => ({ ...g, status: "pending" as GateStatus })));
    setIsRunning(true);
  }

  function handleReset() {
    setIsRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    setGates(INITIAL_GATES);
    setMetrics(INITIAL_METRICS);
  }

  const passedGates = gates.filter((g) => g.status === "passed").length;
  const failedGates = gates.filter((g) => g.status === "failed").length;
  const runningGate = gates.find((g) => g.status === "running");

  return (
    <div className="min-h-screen">
      {/* ── Page Header ─────────────────────────────────────────────────────── */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={staggerContainer}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-8"
      >
        <motion.div variants={fadeInUp} className="mb-2">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-mono tracking-widest uppercase">
            <Flame className="w-3 h-3" />
            Chaos Engineering
          </span>
        </motion.div>

        <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-zinc-100 tracking-tight">
              Pipeline Gate &amp;{" "}
              <span className="text-amber-400">Chaos Control</span>
            </h1>
            <p className="mt-2 text-zinc-400 text-base leading-relaxed max-w-2xl">
              Real-time DevOps pipeline gate simulation with fault injection, chaos event logging,
              and live telemetry — modelled on the Veridat Data Marketplace QA infrastructure.
            </p>
          </div>

          {/* Live chaos status badge */}
          <div className="flex items-center gap-3 shrink-0">
            {chaosActive && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400" />
                </span>
                <span className="text-xs font-mono text-amber-400 tracking-wider">CHAOS ACTIVE</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <button
                onClick={handleRun}
                disabled={isRunning}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono hover:bg-emerald-500/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Play className="w-3 h-3" />
                Run Pipeline
              </button>
              <button
                onClick={handleReset}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800/60 border border-zinc-700/40 text-zinc-400 text-xs font-mono hover:bg-zinc-700/60 transition-all"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* ── Main Content ─────────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 space-y-10">

        {/* ── Metrics Snapshot ─────────────────────────────────────────────── */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {metrics.map((m, i) => (
              <motion.div
                key={m.label}
                variants={scaleIn}
                className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-4 text-center backdrop-blur-sm"
              >
                <div className={`text-2xl font-bold font-mono ${metricColor(m.color)}`}>
                  {m.value}{m.unit}
                </div>
                <div className="flex items-center justify-center gap-1 mt-1">
                  {m.trend === "up" ? (
                    <TrendingUp className="w-3 h-3 text-red-400" />
                  ) : m.trend === "down" ? (
                    <TrendingDown className="w-3 h-3 text-emerald-400" />
                  ) : null}
                  <span className={`text-xs font-mono ${
                    m.trend === "up" ? "text-red-400" : m.trend === "down" ? "text-emerald-400" : "text-zinc-500"
                  }`}>
                    {m.delta}
                  </span>
                </div>
                <div className="text-xs text-zinc-500 font-mono uppercase tracking-wider mt-1.5">
                  {m.label}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* ── Pipeline Gates ───────────────────────────────────────────────── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-5">
            <GitBranch className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-semibold text-zinc-100">Pipeline Gates</h2>
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-xs font-mono text-emerald-400">{passedGates} passed</span>
              {failedGates > 0 && (
                <span className="text-xs font-mono text-red-400">{failedGates} failed</span>
              )}
              <span className="text-xs font-mono text-zinc-500">{gates.length} total</span>
            </div>
          </motion.div>

          {/* Scrollable on mobile, grid on desktop */}
          <div className="overflow-x-auto pb-2">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 min-w-[640px] lg:min-w-0">
              {gates.map((gate, idx) => (
                <motion.div
                  key={gate.id}
                  variants={fadeInUp}
                  className={`relative bg-zinc-900/60 border rounded-xl p-4 backdrop-blur-sm transition-all duration-300 ${
                    gate.status === "running"
                      ? "border-amber-500/50 shadow-[0_0_16px_rgba(245,158,11,0.12)]"
                      : gate.status === "passed"
                      ? "border-emerald-500/25"
                      : gate.status === "failed"
                      ? "border-red-500/30"
                      : "border-zinc-800/60"
                  }`}
                >
                  {/* Running pulse border */}
                  {gate.status === "running" && (
                    <motion.div
                      className="absolute inset-0 rounded-xl border border-amber-400/40"
                      animate={{ opacity: [0.3, 0.8, 0.3] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                    />
                  )}

                  {/* Step number */}
                  <div className="text-[10px] font-mono text-zinc-600 mb-2">STEP {idx + 1}</div>

                  {/* Icon + name */}
                  <div className={`mb-2 ${statusColor(gate.status)}`}>{gate.icon}</div>
                  <div className="text-sm font-semibold text-zinc-200 leading-tight mb-2">
                    {gate.shortName}
                  </div>

                  {/* Status badge */}
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono border ${
                    statusBg(gate.status)
                  }`}>
                    {gate.status === "running" && (
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-400" />
                      </span>
                    )}
                    {gate.status.toUpperCase()}
                  </span>

                  {/* Duration */}
                  {gate.duration !== null && (
                    <div className="font-mono text-xs text-zinc-500 mt-2">
                      <Clock className="w-3 h-3 inline mr-1" />
                      {gate.duration}s
                    </div>
                  )}

                  {/* Stats */}
                  {(gate.tests !== undefined || gate.coverage !== undefined) && (
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-2">
                      {gate.tests !== undefined && (
                        <span className="text-[10px] text-zinc-500 font-mono">{gate.tests} tests</span>
                      )}
                      {gate.coverage !== undefined && (
                        <span className="text-[10px] text-zinc-500 font-mono">{gate.coverage}% cov</span>
                      )}
                    </div>
                  )}

                  {/* Details */}
                  <p className="text-xs text-zinc-500 mt-2 leading-relaxed">
                    {gate.details}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Pipeline flow arrow row */}
          <div className="hidden lg:flex items-center justify-between mt-3 px-2">
            {gates.map((gate, idx) => (
              <div key={gate.id} className="flex items-center gap-1">
                <div className={`w-2 h-2 rounded-full ${
                  gate.status === "passed" ? "bg-emerald-400" :
                  gate.status === "running" ? "bg-amber-400" :
                  gate.status === "failed" ? "bg-red-400" : "bg-zinc-700"
                }`} />
                {idx < gates.length - 1 && (
                  <div className="w-full h-px bg-zinc-800 mx-1" style={{ minWidth: 20 }} />
                )}
              </div>
            ))}
          </div>
        </motion.section>

        {/* ── Two-column: Chaos Events + Terminal ──────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Chaos Events Log */}
          <motion.section
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl backdrop-blur-sm overflow-hidden">
              {/* Section header */}
              <div className="flex items-center gap-3 px-5 py-4 border-b border-zinc-800/60">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <h2 className="text-sm font-semibold text-zinc-200">Chaos Events Log</h2>
                <span className="ml-auto text-xs font-mono text-zinc-500">{chaosEvents.length} events</span>
              </div>

              {/* Scrollable list */}
              <div className="max-h-64 overflow-y-auto divide-y divide-zinc-800/40">
                {chaosEvents.map((event) => (
                  <div key={event.id} className="flex items-start gap-3 px-5 py-3">
                    {/* Severity badge */}
                    <span className={`shrink-0 mt-0.5 inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono ${
                      severityBadge(event.severity)
                    }`}>
                      {event.severity.toUpperCase()}
                    </span>

                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-zinc-300 leading-snug truncate">
                        {event.label}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="font-mono text-xs text-zinc-600">{event.timestamp}</span>
                        <span className="text-xs text-zinc-600">·</span>
                        <span className="text-xs text-zinc-600 truncate">{event.target}</span>
                      </div>
                    </div>

                    {event.active && (
                      <span className="shrink-0 flex items-center gap-1 text-[10px] font-mono text-amber-400">
                        <span className="relative flex h-1.5 w-1.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-400" />
                        </span>
                        LIVE
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </motion.section>

          {/* Terminal */}
          <motion.section
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
          >
            <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl backdrop-blur-sm overflow-hidden">
              {/* Terminal header bar */}
              <div className="flex items-center gap-2 px-4 py-3 border-b border-zinc-800/60 bg-zinc-900/80">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/70" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/70" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
                </div>
                <div className="flex items-center gap-2 ml-3">
                  <Terminal className="w-3.5 h-3.5 text-zinc-500" />
                  <span className="text-xs font-mono text-zinc-500">pipeline-gate — chaos-runner</span>
                </div>
                <div className="ml-auto flex items-center gap-1">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400">LIVE</span>
                </div>
              </div>

              {/* Log output */}
              <div
                ref={terminalRef}
                className="max-h-48 overflow-y-auto bg-[#030303] p-4 space-y-1 font-mono text-xs"
              >
                {terminalLines.map((line) => (
                  <div key={line.id} className="flex items-start gap-2">
                    <span className="text-zinc-700 shrink-0">{line.ts}</span>
                    <span className={`shrink-0 ${levelColor(line.level)}`}>
                      {levelPrefix(line.level)}
                    </span>
                    <span className={levelColor(line.level)}>{line.msg}</span>
                  </div>
                ))}
                {/* Blinking cursor */}
                <div className="flex items-center gap-2">
                  <span className="text-zinc-700">{getTimestamp()}</span>
                  <motion.span
                    className="text-emerald-400"
                    animate={{ opacity: [1, 0, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  >
                    █
                  </motion.span>
                </div>
              </div>
            </div>
          </motion.section>
        </div>

        {/* ── Chaos Control Panel ──────────────────────────────────────────── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-5">
            <Flame className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-semibold text-zinc-100">Chaos Control Panel</h2>
            <span className="text-xs font-mono text-zinc-500 ml-2">Fault injection &amp; network simulation</span>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Network Throttle */}
            <ChaosSlider
              label="Packet Loss"
              unit="%"
              icon={<WifiOff className="w-4 h-4 text-amber-400" />}
              description="Simulates network packet loss affecting API reliability"
              color="amber"
            />
            <ChaosSlider
              label="Jitter"
              unit="ms"
              icon={<Wifi className="w-4 h-4 text-cyan-400" />}
              description="Network jitter injection — affects real-time chat and streaming"
              color="cyan"
              max={200}
            />
            <ChaosSlider
              label="CPU Starvation"
              unit="%"
              icon={<Cpu className="w-4 h-4 text-red-400" />}
              description="CPU pressure simulation — degrades upload and processing services"
              color="red"
            />
          </div>

          {/* Fault injection buttons */}
          <motion.div variants={fadeInUp} className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: "Auth Fault", icon: <Lock className="w-3.5 h-3.5" />, color: "red" },
              { label: "Upload Fault", icon: <Database className="w-3.5 h-3.5" />, color: "amber" },
              { label: "Payment Fault", icon: <Zap className="w-3.5 h-3.5" />, color: "red" },
              { label: "KYC Fault", icon: <Shield className="w-3.5 h-3.5" />, color: "amber" },
              { label: "Chat Fault", icon: <Activity className="w-3.5 h-3.5" />, color: "cyan" },
              { label: "Scan Fault", icon: <Bug className="w-3.5 h-3.5" />, color: "red" },
            ].map((btn) => (
              <button
                key={btn.label}
                onClick={() => {
                  const ts = getTimestamp();
                  setTerminalLines((prev) =>
                    [
                      ...prev,
                      {
                        id: Date.now(),
                        ts,
                        level: "error" as const,
                        msg: `[FAULT] ${btn.label} injected — service degraded`,
                      },
                    ].slice(-80)
                  );
                }}
                className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-mono transition-all ${
                  btn.color === "red"
                    ? "bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20"
                    : btn.color === "amber"
                    ? "bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20"
                    : "bg-cyan-500/10 border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20"
                }`}
              >
                {btn.icon}
                {btn.label}
              </button>
            ))}
          </motion.div>
        </motion.section>

        {/* ── Gate Detail Cards ────────────────────────────────────────────── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-5">
            <Shield className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-semibold text-zinc-100">Gate Details</h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {gates.map((gate) => (
              <motion.div
                key={gate.id}
                variants={fadeInUp}
                className={`bg-zinc-900/60 border rounded-xl p-5 backdrop-blur-sm transition-all ${
                  gate.status === "running"
                    ? "border-amber-500/40"
                    : gate.status === "passed"
                    ? "border-emerald-500/20"
                    : gate.status === "failed"
                    ? "border-red-500/30"
                    : "border-zinc-800/60"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${
                      gate.status === "passed" ? "bg-emerald-500/10" :
                      gate.status === "running" ? "bg-amber-500/10" :
                      gate.status === "failed" ? "bg-red-500/10" : "bg-zinc-800/60"
                    } ${statusColor(gate.status)}`}>
                      {gate.icon}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-zinc-200">{gate.name}</div>
                      {gate.duration !== null && (
                        <div className="text-xs font-mono text-zinc-500 mt-0.5">
                          <Clock className="w-3 h-3 inline mr-1" />{gate.duration}s
                        </div>
                      )}
                    </div>
                  </div>

                  <span className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono border ${
                    statusBg(gate.status)
                  }`}>
                    {gate.status === "running" && (
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-400" />
                      </span>
                    )}
                    {gate.status.toUpperCase()}
                  </span>
                </div>

                <p className="text-xs text-zinc-500 mt-3 leading-relaxed">{gate.details}</p>

                {/* Stats row */}
                {(gate.tests !== undefined || gate.coverage !== undefined) && (
                  <div className="flex items-center gap-4 mt-3 pt-3 border-t border-zinc-800/40">
                    {gate.tests !== undefined && (
                      <div className="text-center">
                        <div className="text-sm font-bold font-mono text-zinc-200">{gate.tests}</div>
                        <div className="text-[10px] text-zinc-600 font-mono uppercase">Tests</div>
                      </div>
                    )}
                    {gate.passed !== undefined && (
                      <div className="text-center">
                        <div className="text-sm font-bold font-mono text-emerald-400">{gate.passed}</div>
                        <div className="text-[10px] text-zinc-600 font-mono uppercase">Passed</div>
                      </div>
                    )}
                    {gate.failed !== undefined && gate.failed > 0 && (
                      <div className="text-center">
                        <div className="text-sm font-bold font-mono text-red-400">{gate.failed}</div>
                        <div className="text-[10px] text-zinc-600 font-mono uppercase">Failed</div>
                      </div>
                    )}
                    {gate.coverage !== undefined && (
                      <div className="text-center">
                        <div className="text-sm font-bold font-mono text-cyan-400">{gate.coverage}%</div>
                        <div className="text-[10px] text-zinc-600 font-mono uppercase">Coverage</div>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </motion.section>
      </div>
    </div>
  );
}

// ─── ChaosSlider sub-component ────────────────────────────────────────────────

function ChaosSlider({
  label,
  unit,
  icon,
  description,
  color,
  max = 100,
}: {
  label: string;
  unit: string;
  icon: React.ReactNode;
  description: string;
  color: "amber" | "cyan" | "red";
  max?: number;
}) {
  const [value, setValue] = useState(0);

  const trackColor =
    color === "amber"
      ? "accent-amber-400"
      : color === "cyan"
      ? "accent-cyan-400"
      : "accent-red-400";

  const textColor =
    color === "amber"
      ? "text-amber-400"
      : color === "cyan"
      ? "text-cyan-400"
      : "text-red-400";

  const borderColor =
    color === "amber"
      ? "border-amber-500/20"
      : color === "cyan"
      ? "border-cyan-500/20"
      : "border-red-500/20";

  return (
    <div className={`bg-zinc-900/60 border ${borderColor} rounded-xl p-4 backdrop-blur-sm`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-sm font-semibold text-zinc-200">{label}</span>
        </div>
        <span className={`text-lg font-bold font-mono ${textColor}`}>
          {value}{unit}
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={max}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        className={`w-full h-1.5 rounded-full bg-zinc-800 appearance-none cursor-pointer ${trackColor}`}
      />
      <div className="flex justify-between mt-1">
        <span className="text-[10px] font-mono text-zinc-600">0{unit}</span>
        <span className="text-[10px] font-mono text-zinc-600">{max}{unit}</span>
      </div>
      <p className="text-xs text-zinc-500 mt-2 leading-relaxed">{description}</p>
    </div>
  );
}
