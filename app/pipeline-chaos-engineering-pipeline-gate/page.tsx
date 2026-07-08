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
    label: "KYC Verification Timeout",
    severity: "medium",
    target: "kyc-service",
    timestamp: "14:27:30",
    active: false,
  },
];

const INITIAL_TERMINAL: TerminalLine[] = [
  { id: 1, ts: "14:28:01", level: "info", msg: "[PIPELINE] Initializing QA gate — Veridat Data Marketplace" },
  { id: 2, ts: "14:28:03", level: "success", msg: "[LINT] Static analysis complete — 0 critical issues detected" },
  { id: 3, ts: "14:28:05", level: "success", msg: "[FUNCTIONAL] 247/247 manual test cases passed — all modules verified" },
  { id: 4, ts: "14:28:08", level: "success", msg: "[REGRESSION] 164/180 passed — 16 re-verified after developer fixes" },
  { id: 5, ts: "14:28:10", level: "warn", msg: "[REGRESSION] 16 defects re-verified via ClickUp — all resolved" },
  { id: 6, ts: "14:28:12", level: "info", msg: "[API] Postman/Newman collection runner started — Veridat endpoints" },
  { id: 7, ts: "14:28:14", level: "success", msg: "[API] POST /api/auth/login → 200 OK (143ms) — token issued" },
  { id: 8, ts: "14:28:16", level: "success", msg: "[API] POST /api/datasets/upload → 201 Created (312ms) — integrity verified" },
  { id: 9, ts: "14:28:18", level: "success", msg: "[API] GET /api/datasets/:id/download → 200 OK (198ms) — checksum matched" },
  { id: 10, ts: "14:28:20", level: "success", msg: "[API] POST /api/payments/stripe/checkout → 200 OK (421ms) — payment flow valid" },
  { id: 11, ts: "14:28:22", level: "warn", msg: "[API] POST /api/kyc/verify → 504 Gateway Timeout — retrying (1/3)" },
  { id: 12, ts: "14:28:24", level: "success", msg: "[API] POST /api/kyc/verify → 200 OK (retry 2) — KYC status updated" },
  { id: 13, ts: "14:28:26", level: "info", msg: "[API] Validating RBAC — seller/buyer/admin role endpoints" },
  { id: 14, ts: "14:28:28", level: "success", msg: "[API] GET /api/admin/users → 403 Forbidden (buyer token) — RBAC correct" },
  { id: 15, ts: "14:28:30", level: "info", msg: "[E2E] Playwright suite queued — awaiting API gate completion" },
];

const METRICS: MetricSnapshot[] = [
  { label: "System Health", value: 91, unit: "%", trend: "down", delta: "-3%", color: "emerald" },
  { label: "API Pass Rate", value: 92, unit: "%", trend: "up", delta: "+4%", color: "cyan" },
  { label: "P99 Latency", value: 387, unit: "ms", trend: "up", delta: "+245ms", color: "amber" },
  { label: "Defects Tracked", value: 16, unit: "", trend: "down", delta: "resolved", color: "rose" },
];

const LOG_POOL: Array<{ level: TerminalLine["level"]; msg: string }> = [
  { level: "success", msg: "[API] POST /api/auth/otp/verify → 200 OK (89ms) — OTP validated" },
  { level: "success", msg: "[API] GET /api/datasets/cloud-import/gdrive → 200 OK (534ms) — Google Drive import OK" },
  { level: "success", msg: "[API] GET /api/datasets/cloud-import/onedrive → 200 OK (612ms) — OneDrive import OK" },
  { level: "warn",    msg: "[API] POST /api/payments/stripe/webhook → 408 Timeout — chaos injection active" },
  { level: "success", msg: "[API] POST /api/payments/stripe/webhook → 200 OK (retry) — webhook processed" },
  { level: "info",    msg: "[CLICKUP] Bug #VD-142 verified — file upload boundary edge case resolved" },
  { level: "info",    msg: "[CLICKUP] Bug #VD-158 verified — session expiry handling corrected" },
  { level: "success", msg: "[API] GET /api/security/malware-scan/:id → 200 OK — no threats detected" },
  { level: "success", msg: "[API] POST /api/datasets/encrypt → 200 OK (201ms) — encryption verified" },
  { level: "success", msg: "[API] POST /api/datasets/decrypt → 200 OK (188ms) — decryption integrity OK" },
  { level: "info",    msg: "[E2E] Playwright: page.goto('https://veridat-demo.daticsai.com/login')" },
  { level: "success", msg: "[E2E] Playwright: ✓ expect(locator('[data-testid=\"otp-input\"]')).toBeVisible() → PASS" },
  { level: "success", msg: "[E2E] Playwright: ✓ Auth flow — OTP verification complete (2.1s)" },
  { level: "success", msg: "[E2E] Playwright: ✓ File upload — 500MB dataset uploaded successfully (18.4s)" },
  { level: "success", msg: "[E2E] Playwright: ✓ Stripe checkout — payment confirmed, receipt email triggered" },
  { level: "success", msg: "[E2E] Playwright: ✓ Buyer/Seller chat — message ordering verified (real-time)" },
  { level: "warn",    msg: "[CHAOS] API timeout injected on /api/kyc/verify — testing resilience" },
  { level: "error",   msg: "[CHAOS] Stripe gateway error simulated — payment retry logic triggered" },
  { level: "success", msg: "[CHAOS] System recovered — retry mechanism validated successfully" },
  { level: "info",    msg: "[RBAC] Verifying role-based access: admin panel restricted to admin tokens" },
  { level: "success", msg: "[RBAC] ✓ Seller cannot access buyer-only endpoints — 403 confirmed" },
  { level: "success", msg: "[RBAC] ✓ Admin panel access — admin token accepted, buyer token rejected" },
  { level: "info",    msg: "[KYC] Validating onboarding flow — seller verification status update" },
  { level: "success", msg: "[KYC] ✓ KYC approved → seller status updated → admin validation confirmed" },
  { level: "info",    msg: "[EMAIL] Transactional email verified — branding and notification accuracy OK" },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getStatusColor(status: GateStatus): string {
  switch (status) {
    case "passed":  return "text-emerald-400";
    case "running": return "text-amber-400";
    case "failed":  return "text-red-400";
    case "pending": return "text-zinc-500";
    case "skipped": return "text-zinc-600";
  }
}

function getStatusBg(status: GateStatus): string {
  switch (status) {
    case "passed":  return "bg-emerald-500/10 border-emerald-500/30";
    case "running": return "bg-amber-500/10 border-amber-500/40";
    case "failed":  return "bg-red-500/10 border-red-500/30";
    case "pending": return "bg-zinc-800/40 border-zinc-700/30";
    case "skipped": return "bg-zinc-900/40 border-zinc-800/30";
  }
}

function getSeverityColor(sev: ChaosEvent["severity"]): string {
  switch (sev) {
    case "critical": return "text-red-400 bg-red-500/10 border-red-500/30";
    case "high":     return "text-orange-400 bg-orange-500/10 border-orange-500/30";
    case "medium":   return "text-amber-400 bg-amber-500/10 border-amber-500/30";
    case "low":      return "text-cyan-400 bg-cyan-500/10 border-cyan-500/30";
  }
}

function getLevelColor(level: TerminalLine["level"]): string {
  switch (level) {
    case "success": return "text-emerald-400";
    case "warn":    return "text-amber-400";
    case "error":   return "text-red-400";
    case "info":    return "text-cyan-400";
    case "debug":   return "text-zinc-500";
  }
}

function getLevelPrefix(level: TerminalLine["level"]): string {
  switch (level) {
    case "success": return "✓";
    case "warn":    return "⚠";
    case "error":   return "✗";
    case "info":    return "›";
    case "debug":   return "·";
  }
}

function padTwo(n: number): string {
  return n.toString().padStart(2, "0");
}

function nowTs(): string {
  const d = new Date();
  return `${padTwo(d.getHours())}:${padTwo(d.getMinutes())}:${padTwo(d.getSeconds())}`;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function GateCard({ gate, index }: { gate: PipelineGate; index: number }) {
  const isRunning = gate.status === "running";

  return (
    <motion.div
      variants={scaleIn}
      className={`relative rounded-xl border p-4 transition-all duration-300 ${
        getStatusBg(gate.status)
      } ${isRunning ? "shadow-[0_0_20px_rgba(245,158,11,0.15)]" : ""}`}
    >
      {/* Running pulse ring */}
      {isRunning && (
        <motion.div
          className="absolute inset-0 rounded-xl border border-amber-400/40"
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        />
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`${getStatusColor(gate.status)}`}>{gate.icon}</div>
          <div>
            <div className="text-xs font-mono text-zinc-500 mb-0.5">GATE {String(index + 1).padStart(2, "0")}</div>
            <div className="text-sm font-semibold text-zinc-100 leading-tight">{gate.name}</div>
          </div>
        </div>
        <div className={`text-xs font-mono font-bold px-2 py-1 rounded border ${
          gate.status === "passed"  ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/30" :
          gate.status === "running" ? "text-amber-400 bg-amber-500/10 border-amber-500/30" :
          gate.status === "failed"  ? "text-red-400 bg-red-500/10 border-red-500/30" :
          "text-zinc-500 bg-zinc-800/40 border-zinc-700/30"
        }`}>
          {gate.status.toUpperCase()}
        </div>
      </div>

      {/* Stats row */}
      <div className="flex items-center gap-4 mb-3 text-xs font-mono">
        {gate.duration !== null && (
          <span className="text-zinc-500">
            <Clock className="w-3 h-3 inline mr-1" />{gate.duration}s
          </span>
        )}
        {gate.tests !== undefined && (
          <span className="text-zinc-400">{gate.passed ?? 0}/{gate.tests} tests</span>
        )}
        {gate.coverage !== undefined && (
          <span className="text-cyan-400">{gate.coverage}% coverage</span>
        )}
        {gate.failed !== undefined && gate.failed > 0 && (
          <span className="text-red-400">{gate.failed} failed</span>
        )}
      </div>

      {/* Progress bar for running */}
      {isRunning && gate.tests && gate.passed !== undefined && (
        <div className="mb-3">
          <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-amber-400 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${(gate.passed / gate.tests) * 100}%` }}
              transition={{ duration: 1.5, ease: "easeOut" }}
            />
          </div>
        </div>
      )}

      {/* Details */}
      <div className="text-[11px] font-mono text-zinc-500 leading-relaxed">{gate.details}</div>
    </motion.div>
  );
}

function MetricCard({ m }: { m: MetricSnapshot }) {
  const colorMap: Record<string, string> = {
    emerald: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5",
    cyan:    "text-cyan-400 border-cyan-500/20 bg-cyan-500/5",
    amber:   "text-amber-400 border-amber-500/20 bg-amber-500/5",
    rose:    "text-rose-400 border-rose-500/20 bg-rose-500/5",
  };
  const cls = colorMap[m.color] ?? colorMap.emerald;

  return (
    <motion.div
      variants={fadeInUp}
      className={`rounded-xl border p-4 ${cls}`}
    >
      <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-1">{m.label}</div>
      <div className="flex items-end gap-2">
        <span className="text-2xl font-bold font-mono">{m.value}{m.unit}</span>
        <span className={`text-xs font-mono mb-0.5 ${
          m.trend === "up" && m.color === "amber" ? "text-red-400" :
          m.trend === "up" ? "text-emerald-400" :
          m.trend === "down" && m.color !== "rose" ? "text-emerald-400" :
          "text-zinc-400"
        }`}>{m.delta}</span>
      </div>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function PipelineChaosPage() {
  const [gates, setGates] = useState<PipelineGate[]>(INITIAL_GATES);
  const [chaosEvents, setChaosEvents] = useState<ChaosEvent[]>(CHAOS_EVENTS);
  const [terminalLines, setTerminalLines] = useState<TerminalLine[]>(INITIAL_TERMINAL);
  const [systemHealth, setSystemHealth] = useState(91);
  const [p99Latency, setP99Latency] = useState(387);
  const [packetLoss, setPacketLoss] = useState(0);
  const [jitterMs, setJitterMs] = useState(0);
  const [cpuStarvation, setCpuStarvation] = useState(0);
  const [isChaosActive, setIsChaosActive] = useState(false);
  const [isRunning, setIsRunning] = useState(true);
  const [logCounter, setLogCounter] = useState(INITIAL_TERMINAL.length);

  const terminalRef = useRef<HTMLDivElement>(null);
  const logPoolRef = useRef(0);

  // Auto-scroll terminal
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminalLines]);

  // Stream terminal logs
  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      const entry = LOG_POOL[logPoolRef.current % LOG_POOL.length];
      logPoolRef.current += 1;
      setLogCounter((c) => {
        const newId = c + 1;
        setTerminalLines((prev) => [
          ...prev.slice(-79),
          { id: newId, ts: nowTs(), level: entry.level, msg: entry.msg },
        ]);
        return newId;
      });
    }, 1400);
    return () => clearInterval(interval);
  }, [isRunning]);

  // Simulate API gate progress
  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setGates((prev) =>
        prev.map((g) => {
          if (g.id === "api" && g.status === "running" && g.tests && g.passed !== undefined) {
            const newPassed = Math.min(g.tests, g.passed + 1);
            const done = newPassed >= g.tests;
            return {
              ...g,
              passed: newPassed,
              status: done ? "passed" : "running",
              duration: done ? 118 : null,
              details: done
                ? "Postman/Newman — 89/89 complete, all Veridat endpoints validated"
                : `Postman/Newman — ${newPassed}/89 complete, validating Veridat endpoints`,
            };
          }
          if (g.id === "e2e") {
            const apiGate = prev.find((x) => x.id === "api");
            if (apiGate?.status === "passed" && g.status === "pending") {
              return { ...g, status: "running", details: "Playwright — running: auth, upload, payment, chat flows" };
            }
          }
          return g;
        })
      );
    }, 1800);
    return () => clearInterval(interval);
  }, [isRunning]);

  // Chaos effect on metrics
  useEffect(() => {
    const stress = (packetLoss / 100) * 30 + (jitterMs / 500) * 20 + (cpuStarvation / 100) * 40;
    const healthDrop = Math.round(stress * 0.5);
    const latencyAdd = Math.round(jitterMs * 0.8 + packetLoss * 2);
    setSystemHealth(Math.max(10, 91 - healthDrop));
    setP99Latency(387 + latencyAdd);
  }, [packetLoss, jitterMs, cpuStarvation]);

  function handleTriggerChaos() {
    setIsChaosActive(true);
    const scenarios = [
      { type: "latency" as ChaosType, label: "Veridat API Timeout Simulation", severity: "medium" as const, target: "veridat-api-gateway" },
      { type: "fault" as ChaosType, label: "Auth Service Failure (OTP endpoint)", severity: "high" as const, target: "auth-service" },
      { type: "cpu" as ChaosType, label: "File Upload Error (Large Dataset)", severity: "critical" as const, target: "upload-service" },
      { type: "partition" as ChaosType, label: "Payment Gateway Error (Stripe)", severity: "critical" as const, target: "stripe-integration" },
      { type: "memory" as ChaosType, label: "KYC Verification Timeout", severity: "medium" as const, target: "kyc-service" },
    ];
    const pick = scenarios[Math.floor(Math.random() * scenarios.length)];
    const newEvent: ChaosEvent = {
      id: `c-${Date.now()}`,
      ...pick,
      timestamp: nowTs(),
      active: true,
    };
    setChaosEvents((prev) => [newEvent, ...prev.slice(0, 7)]);
    setSystemHealth((h) => Math.max(10, h - 8));
    setP99Latency((l) => Math.min(9999, l + 320));
    setLogCounter((c) => {
      const newId = c + 1;
      setTerminalLines((prev) => [
        ...prev.slice(-79),
        {
          id: newId,
          ts: nowTs(),
          level: "error",
          msg: `[CHAOS] ${pick.label} injected on ${pick.target} — severity: ${pick.severity.toUpperCase()}`,
        },
      ]);
      return newId;
    });
  }

  function handleReset() {
    setIsChaosActive(false);
    setGates(INITIAL_GATES);
    setSystemHealth(91);
    setP99Latency(387);
    setPacketLoss(0);
    setJitterMs(0);
    setCpuStarvation(0);
    setTerminalLines(INITIAL_TERMINAL);
    setLogCounter(INITIAL_TERMINAL.length);
    logPoolRef.current = 0;
  }

  const healthColor = systemHealth >= 80 ? "text-emerald-400" : systemHealth >= 50 ? "text-amber-400" : "text-red-400";
  const healthBg    = systemHealth >= 80 ? "bg-emerald-500" : systemHealth >= 50 ? "bg-amber-500" : "bg-red-500";

  const liveMetrics: MetricSnapshot[] = [
    { label: "System Health", value: systemHealth, unit: "%", trend: systemHealth < 91 ? "down" : "stable", delta: systemHealth < 91 ? `-${91 - systemHealth}%` : "nominal", color: systemHealth >= 80 ? "emerald" : "amber" },
    { label: "API Pass Rate", value: 92, unit: "%", trend: "up", delta: "+4%", color: "cyan" },
    { label: "P99 Latency", value: p99Latency, unit: "ms", trend: "up", delta: `+${p99Latency - 387}ms`, color: "amber" },
    { label: "Defects Tracked", value: 16, unit: "", trend: "down", delta: "resolved", color: "rose" },
  ];

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      {/* Page header */}
      <div className="border-b border-zinc-800/60 bg-[#09090b]/80 backdrop-blur-sm sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <span className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase">
                  DaticsAI · SQA Engineer · Rao Muhammad Ali
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-zinc-100">
                Pipeline Gate —{" "}
                <span className="text-emerald-400">Veridat Data Marketplace QA</span>
              </h1>
              <p className="text-sm text-zinc-500 mt-0.5 font-mono">
                End-to-end QA pipeline · Postman · Playwright · ClickUp bug tracking
              </p>
            </div>

            {/* Live health badge */}
            <div className="flex items-center gap-3">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border ${
                isChaosActive
                  ? "border-red-500/40 bg-red-500/10"
                  : "border-emerald-500/30 bg-emerald-500/10"
              }`}>
                <div className={`w-2 h-2 rounded-full ${
                  isChaosActive ? "bg-red-400 animate-pulse" : "bg-emerald-400"
                }`} />
                <span className={`text-xs font-mono font-bold ${
                  isChaosActive ? "text-red-400" : "text-emerald-400"
                }`}>
                  {isChaosActive ? "CHAOS ACTIVE" : "PIPELINE LIVE"}
                </span>
              </div>
              <div className={`text-sm font-mono font-bold ${healthColor}`}>
                {systemHealth}% health
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* Metrics row */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {liveMetrics.map((m) => (
            <MetricCard key={m.label} m={m} />
          ))}
        </motion.div>

        {/* Pipeline Gates */}
        <motion.section
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          <div className="flex items-center gap-3 mb-5">
            <GitBranch className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-zinc-100">QA Pipeline Gates</h2>
            <div className="flex-1 h-px bg-zinc-800" />
            <span className="text-xs font-mono text-zinc-500">
              {gates.filter((g) => g.status === "passed").length}/{gates.length} gates passed
            </span>
          </div>

          {/* Horizontal connector */}
          <div className="hidden lg:flex items-center mb-4 px-2">
            {gates.map((gate, i) => (
              <div key={gate.id} className="flex items-center flex-1">
                <div className={`w-3 h-3 rounded-full border-2 flex-shrink-0 ${
                  gate.status === "passed"  ? "bg-emerald-400 border-emerald-400" :
                  gate.status === "running" ? "bg-amber-400 border-amber-400 animate-pulse" :
                  gate.status === "failed"  ? "bg-red-400 border-red-400" :
                  "bg-zinc-700 border-zinc-600"
                }`} />
                {i < gates.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-1 ${
                    gate.status === "passed" ? "bg-emerald-500/40" :
                    gate.status === "running" ? "bg-amber-500/40" :
                    "bg-zinc-800"
                  }`} />
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {gates.map((gate, i) => (
              <GateCard key={gate.id} gate={gate} index={i} />
            ))}
          </div>
        </motion.section>

        {/* Chaos Controls + Events */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Chaos Control Panel */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <Flame className="w-5 h-5 text-red-400" />
              <h2 className="text-base font-bold text-zinc-100">Chaos Control Panel</h2>
              {isChaosActive && (
                <span className="ml-auto text-[10px] font-mono font-bold text-red-400 bg-red-500/10 border border-red-500/30 px-2 py-0.5 rounded animate-pulse">
                  CHAOS ACTIVE
                </span>
              )}
            </div>

            <div className="space-y-5">
              {/* Packet Loss */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <WifiOff className="w-4 h-4 text-amber-400" />
                    <span className="text-sm font-mono text-zinc-300">Packet Loss</span>
                  </div>
                  <span className="text-sm font-mono text-amber-400 font-bold">{packetLoss}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={packetLoss}
                  onChange={(e) => setPacketLoss(Number(e.target.value))}
                  className="w-full h-1.5 rounded-full appearance-none bg-zinc-800 accent-amber-400 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono text-zinc-600 mt-1">
                  <span>0%</span><span>50%</span><span>100%</span>
                </div>
              </div>

              {/* Jitter */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-cyan-400" />
                    <span className="text-sm font-mono text-zinc-300">Network Jitter</span>
                  </div>
                  <span className="text-sm font-mono text-cyan-400 font-bold">{jitterMs}ms</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={500}
                  value={jitterMs}
                  onChange={(e) => setJitterMs(Number(e.target.value))}
                  className="w-full h-1.5 rounded-full appearance-none bg-zinc-800 accent-cyan-400 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono text-zinc-600 mt-1">
                  <span>0ms</span><span>250ms</span><span>500ms</span>
                </div>
              </div>

              {/* CPU Starvation */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-red-400" />
                    <span className="text-sm font-mono text-zinc-300">CPU Starvation</span>
                  </div>
                  <span className="text-sm font-mono text-red-400 font-bold">{cpuStarvation}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={cpuStarvation}
                  onChange={(e) => setCpuStarvation(Number(e.target.value))}
                  className="w-full h-1.5 rounded-full appearance-none bg-zinc-800 accent-red-400 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono text-zinc-600 mt-1">
                  <span>0%</span><span>50%</span><span>100%</span>
                </div>
              </div>

              {/* Health bar */}
              <div className="pt-2">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-mono text-zinc-500">System Health</span>
                  <span className={`text-xs font-mono font-bold ${healthColor}`}>{systemHealth}%</span>
                </div>
                <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full ${healthBg}`}
                    animate={{ width: `${systemHealth}%` }}
                    transition={{ type: "spring", stiffness: 100, damping: 15 }}
                  />
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleTriggerChaos}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-mono font-semibold hover:bg-red-500/20 hover:border-red-500/50 transition-all duration-200"
                >
                  <Zap className="w-4 h-4" />
                  Inject Chaos
                </button>
                <button
                  onClick={handleReset}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-zinc-800/60 border border-zinc-700/40 text-zinc-400 text-sm font-mono font-semibold hover:bg-zinc-700/60 hover:text-zinc-200 transition-all duration-200"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset
                </button>
              </div>
            </div>
          </motion.div>

          {/* Chaos Event Log */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 p-6"
          >
            <div className="flex items-center gap-3 mb-5">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              <h2 className="text-base font-bold text-zinc-100">Veridat Chaos Scenarios</h2>
              <span className="ml-auto text-[10px] font-mono text-zinc-600">
                {chaosEvents.filter((e) => e.active).length} active
              </span>
            </div>

            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {chaosEvents.map((ev) => (
                  <motion.div
                    key={ev.id}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 16 }}
                    transition={{ duration: 0.3 }}
                    className={`rounded-lg border p-3 ${
                      ev.active
                        ? "border-red-500/30 bg-red-500/5"
                        : "border-zinc-800/40 bg-zinc-900/20"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                            getSeverityColor(ev.severity)
                          }`}>
                            {ev.severity.toUpperCase()}
                          </span>
                          {ev.active && (
                            <span className="text-[10px] font-mono text-red-400 animate-pulse">● ACTIVE</span>
                          )}
                        </div>
                        <div className="text-sm font-mono text-zinc-200 truncate">{ev.label}</div>
                        <div className="text-[11px] font-mono text-zinc-500 mt-0.5">
                          target: {ev.target} · {ev.timestamp}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        {/* Terminal */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="rounded-2xl border border-zinc-800/60 bg-[#030303] overflow-hidden"
        >
          {/* Terminal header */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-800/60 bg-zinc-900/60">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/70" />
              <div className="w-3 h-3 rounded-full bg-amber-500/70" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
            </div>
            <Terminal className="w-4 h-4 text-zinc-500" />
            <span className="text-xs font-mono text-zinc-500">
              veridat-qa-pipeline · postman/newman · playwright · clickup-tracker
            </span>
            <div className="ml-auto flex items-center gap-2">
              <button
                onClick={() => setIsRunning((r) => !r)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-zinc-800 border border-zinc-700/40 text-zinc-400 text-[11px] font-mono hover:text-zinc-200 transition-colors"
              >
                {isRunning ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                {isRunning ? "Pause" : "Resume"}
              </button>
              <button
                onClick={() => setTerminalLines([])}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-zinc-800 border border-zinc-700/40 text-zinc-400 text-[11px] font-mono hover:text-zinc-200 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                Clear
              </button>
            </div>
          </div>

          {/* Terminal body */}
          <div
            ref={terminalRef}
            className="h-80 overflow-y-auto p-4 space-y-1 font-mono text-xs"
            style={{ fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}
          >
            <AnimatePresence initial={false}>
              {terminalLines.map((line) => (
                <motion.div
                  key={line.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-start gap-3 leading-relaxed"
                >
                  <span className="text-zinc-700 flex-shrink-0 select-none">{line.ts}</span>
                  <span className={`flex-shrink-0 select-none ${getLevelColor(line.level)}`}>
                    {getLevelPrefix(line.level)}
                  </span>
                  <span className={getLevelColor(line.level)}>{line.msg}</span>
                </motion.div>
              ))}
            </AnimatePresence>
            {/* Cursor */}
            <div className="flex items-center gap-2 mt-2">
              <span className="text-zinc-700">$</span>
              <motion.span
                className="w-2 h-4 bg-emerald-400 inline-block"
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
            </div>
          </div>
        </motion.div>

        {/* Footer note */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="rounded-xl border border-zinc-800/40 bg-zinc-900/20 p-5"
        >
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-semibold text-zinc-200 mb-1">
                Veridat Data Marketplace — QA Coverage Summary
              </div>
              <p className="text-sm text-zinc-500 leading-relaxed">
                End-to-end QA executed by <span className="text-emerald-400 font-mono">Rao Muhammad Ali</span> at{" "}
                <span className="text-cyan-400 font-mono">DaticsAI</span>. Coverage spans Web, Desktop (macOS/Linux/Windows),
                and Admin Panel modules. Validated Stripe payments, KYC onboarding, RBAC, OTP authentication,
                real-time buyer/seller chat, cloud imports (Google Drive, OneDrive), malware scanning,
                encryption/decryption, and transactional email workflows. All defects tracked and verified in{" "}
                <span className="text-amber-400 font-mono">ClickUp</span> with clear reproduction steps and fix validation.
              </p>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
