"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { Activity, AlertTriangle, CheckCircle, XCircle, Zap, Shield, Clock, Terminal, Play, Square, RotateCcw, Wifi, Cpu, Database, GitBranch, Lock, ChevronRight, AlertCircle, Eye, FileText, CreditCard, UserCheck, Key } from 'lucide-react';
import { fadeInUp, fadeIn, staggerContainer, scaleIn } from "@/lib/motion";
import { CANDIDATE_NAME, CANDIDATE_COMPANY } from "@/lib/data";

// ─── Zustand store (inline safe access) ─────────────────────────────────────
import { create } from "zustand";

type FaultEvent = {
  id: string;
  timestamp: string;
  type: string;
  severity: "low" | "medium" | "high" | "critical";
  message: string;
  delta: number;
};

type PipelineStage = {
  id: string;
  label: string;
  description: string;
  status: "idle" | "running" | "passed" | "failed" | "blocked";
  duration: number;
  faultInjected: boolean;
  annotation?: string;
};

type ChaosStore = {
  systemHealth: number;
  p99Latency: number;
  passedCount: number;
  failedCount: number;
  isChaosActive: boolean;
  faultLog: FaultEvent[];
  packetLoss: number;
  jitterMs: number;
  cpuStarvation: number;
  pipelineStages: PipelineStage[];
  setPacketLoss: (v: number) => void;
  setJitterMs: (v: number) => void;
  setCpuStarvation: (v: number) => void;
  injectFault: (type: string, severity: FaultEvent["severity"], msg: string, delta: number) => void;
  triggerChaosEvent: () => void;
  resetChaos: () => void;
  tickPipeline: () => void;
};

const initialStages: PipelineStage[] = [
  {
    id: "lint",
    label: "Static Analysis",
    description: "Code review, linting, and static quality checks across the Veridat codebase",
    status: "passed",
    duration: 12,
    faultInjected: false,
  },
  {
    id: "unit",
    label: "Unit Tests",
    description: "Functional test case execution covering individual modules and components",
    status: "passed",
    duration: 34,
    faultInjected: false,
  },
  {
    id: "mutation",
    label: "Regression Suite",
    description: "Full regression test coverage ensuring no existing functionality is broken",
    status: "passed",
    duration: 89,
    faultInjected: false,
  },
  {
    id: "api",
    label: "API Integration (Postman)",
    description: "Postman API validation for Veridat endpoints — request/response, data integrity, error handling",
    status: "running",
    duration: 0,
    faultInjected: false,
  },
  {
    id: "e2e",
    label: "E2E Playwright Suite",
    description: "Playwright automation for critical Veridat flows — file uploads, KYC, Stripe payments, chat",
    status: "idle",
    duration: 0,
    faultInjected: false,
  },
  {
    id: "security",
    label: "Security & Auth Validation",
    description: "OTP verification, RBAC enforcement, session handling, and role-based access control checks",
    status: "idle",
    duration: 0,
    faultInjected: false,
  },
];

let faultCounter = 0;

const useChaosStore = create<ChaosStore>((set, get) => ({
  systemHealth: 94,
  p99Latency: 142,
  passedCount: 1847,
  failedCount: 23,
  isChaosActive: false,
  faultLog: [],
  packetLoss: 0,
  jitterMs: 0,
  cpuStarvation: 0,
  pipelineStages: initialStages,

  setPacketLoss: (v) => set({ packetLoss: v }),
  setJitterMs: (v) => set({ jitterMs: v }),
  setCpuStarvation: (v) => set({ cpuStarvation: v }),

  injectFault: (type, severity, msg, delta) => {
    faultCounter += 1;
    const id = `fault-${faultCounter}`;
    const now = new Date();
    const timestamp = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}:${now.getSeconds().toString().padStart(2, "0")}`;
    const event: FaultEvent = { id, timestamp, type, severity, message: msg, delta };
    set((s) => ({
      systemHealth: Math.max(0, Math.min(100, s.systemHealth + delta)),
      faultLog: [event, ...s.faultLog].slice(0, 50),
      failedCount: delta < 0 ? s.failedCount + 1 : s.failedCount,
    }));
  },

  triggerChaosEvent: () => {
    const { packetLoss, jitterMs, cpuStarvation, injectFault, pipelineStages } = get();
    set({ isChaosActive: true });

    const totalStress = (packetLoss / 100) * 30 + (jitterMs / 500) * 20 + (cpuStarvation / 100) * 40;
    const healthDelta = -Math.round(totalStress * 0.6);

    if (packetLoss > 0) {
      injectFault(
        "NETWORK",
        packetLoss > 50 ? "critical" : "high",
        `Packet loss ${packetLoss}% — Veridat API responses timing out on file upload endpoint`,
        healthDelta > -5 ? -3 : -8
      );
    }
    if (jitterMs > 0) {
      injectFault(
        "LATENCY",
        jitterMs > 200 ? "high" : "medium",
        `Network jitter +${jitterMs}ms — Stripe payment gateway response degraded`,
        -Math.round(jitterMs / 50)
      );
    }
    if (cpuStarvation > 0) {
      injectFault(
        "CPU",
        cpuStarvation > 60 ? "critical" : "medium",
        `CPU starvation ${cpuStarvation}% — KYC verification service response delayed`,
        -Math.round(cpuStarvation / 15)
      );
    }

    // Mark running/idle stages as failed if stress is high
    if (totalStress > 20) {
      set((s) => ({
        pipelineStages: s.pipelineStages.map((stage) =>
          stage.status === "running" || stage.status === "idle"
            ? { ...stage, status: "failed", faultInjected: true, annotation: "Chaos fault injected" }
            : stage
        ),
      }));
    }
  },

  resetChaos: () => {
    set({
      systemHealth: 94,
      p99Latency: 142,
      passedCount: 1847,
      failedCount: 23,
      isChaosActive: false,
      faultLog: [],
      packetLoss: 0,
      jitterMs: 0,
      cpuStarvation: 0,
      pipelineStages: initialStages,
    });
  },

  tickPipeline: () => {
    set((s) => {
      const stages = [...s.pipelineStages];
      const runningIdx = stages.findIndex((st) => st.status === "running");
      if (runningIdx !== -1) {
        stages[runningIdx] = {
          ...stages[runningIdx],
          duration: stages[runningIdx].duration + 1,
        };
        if (stages[runningIdx].duration > 0 && stages[runningIdx].duration % 15 === 0) {
          stages[runningIdx] = { ...stages[runningIdx], status: "passed" };
          const nextIdx = runningIdx + 1;
          if (nextIdx < stages.length) {
            stages[nextIdx] = { ...stages[nextIdx], status: "running" };
          }
        }
      }
      return { pipelineStages: stages };
    });
  },
}));

// ─── Terminal log templates (Veridat-specific) ───────────────────────────────

const VERIDAT_LOG_TEMPLATES = [
  () => `[POSTMAN] GET /api/v1/datasets → 200 OK (${Math.floor(Math.random() * 200 + 80)}ms) — data integrity verified`,
  () => `[POSTMAN] POST /api/v1/upload/large-file → 201 Created — multipart boundary validated`,
  () => `[PLAYWRIGHT] ✓ Veridat file upload flow — 2.4GB dataset uploaded successfully`,
  () => `[PLAYWRIGHT] ✓ Google Drive cloud import — folder sync integrity PASS`,
  () => `[PLAYWRIGHT] ✓ OneDrive import — download integrity checksum matched`,
  () => `[POSTMAN] POST /api/v1/stripe/checkout → 200 OK — payment intent created`,
  () => `[PLAYWRIGHT] ✓ Stripe payment flow — buyer checkout completed, receipt verified`,
  () => `[PLAYWRIGHT] ✓ KYC verification flow — document upload and status update PASS`,
  () => `[POSTMAN] GET /api/v1/kyc/status → 200 OK — verification_status: "approved"`,
  () => `[PLAYWRIGHT] ✓ Seller onboarding — KYC submitted, admin validation triggered`,
  () => `[PLAYWRIGHT] ✓ OTP verification — 6-digit code validated, session established`,
  () => `[POSTMAN] POST /api/v1/auth/otp/verify → 200 OK — token issued`,
  () => `[PLAYWRIGHT] ✓ RBAC check — buyer cannot access admin panel (403 Forbidden)`,
  () => `[PLAYWRIGHT] ✓ RBAC check — seller dashboard access granted for role: seller`,
  () => `[POSTMAN] GET /api/v1/admin/users → 403 Forbidden (non-admin) — PASS`,
  () => `[PLAYWRIGHT] ✓ Real-time chat — message ordering verified, 50 messages persisted`,
  () => `[PLAYWRIGHT] ✓ Buyer-seller chat — message delivery latency < 200ms`,
  () => `[POSTMAN] POST /api/v1/messages → 201 Created — chat message stored`,
  () => `[PLAYWRIGHT] ✓ Malware scan — infected file rejected with error code 422`,
  () => `[PLAYWRIGHT] ✓ Encryption/decryption — dataset decrypted successfully post-download`,
  () => `[POSTMAN] POST /api/v1/datasets/encrypt → 200 OK — AES-256 encryption applied`,
  () => `[PLAYWRIGHT] ✓ Transactional email — seller notification delivered within 30s`,
  () => `[PLAYWRIGHT] ✓ Session handling — expired token redirects to login (401)`,
  () => `[POSTMAN] DELETE /api/v1/session → 200 OK — session invalidated`,
  () => `[JMETER] Load test — /api/v1/datasets — 500 VU — P99: ${Math.floor(Math.random() * 300 + 200)}ms`,
  () => `[JMETER] Throughput: ${Math.floor(Math.random() * 800 + 400)} RPS — error rate: 0.${Math.floor(Math.random() * 5)}%`,
  () => `[PLAYWRIGHT] ✓ Admin panel — user management CRUD operations validated`,
  () => `[POSTMAN] GET /api/v1/admin/reports → 200 OK — report data integrity verified`,
  () => `[PLAYWRIGHT] ✓ Desktop app (macOS) — file upload UI functional`,
  () => `[PLAYWRIGHT] ✓ Desktop app (Windows) — platform compatibility confirmed`,
];

const FAULT_SCENARIOS = [
  {
    id: "api-timeout",
    label: "API Response Timeout",
    description: "Simulate Veridat API endpoints returning 504 Gateway Timeout",
    icon: Wifi,
    severity: "high" as const,
    type: "NETWORK",
    message: "API timeout injected — /api/v1/upload returning 504 after 30s",
    delta: -12,
  },
  {
    id: "auth-failure",
    label: "Authentication Failure",
    description: "Force OTP verification and session token invalidation errors",
    icon: Key,
    severity: "critical" as const,
    type: "AUTH",
    message: "Auth failure injected — OTP service returning 500, sessions invalidated",
    delta: -18,
  },
  {
    id: "upload-timeout",
    label: "File Upload Timeout",
    description: "Simulate large file upload timeout during multipart transfer",
    icon: FileText,
    severity: "high" as const,
    type: "UPLOAD",
    message: "Upload timeout injected — 2.4GB dataset transfer interrupted at 67%",
    delta: -10,
  },
  {
    id: "payment-error",
    label: "Payment Gateway Error",
    description: "Inject Stripe payment gateway failure and webhook delivery error",
    icon: CreditCard,
    severity: "critical" as const,
    type: "PAYMENT",
    message: "Stripe gateway error — payment intent creation failed (402), webhook 503",
    delta: -20,
  },
  {
    id: "kyc-failure",
    label: "KYC Verification Failure",
    description: "Simulate KYC document processing service unavailability",
    icon: UserCheck,
    severity: "medium" as const,
    type: "KYC",
    message: "KYC service degraded — document verification timeout after 60s",
    delta: -8,
  },
  {
    id: "rbac-bypass",
    label: "RBAC Bypass Attempt",
    description: "Test unauthorized role escalation and access control enforcement",
    icon: Lock,
    severity: "critical" as const,
    type: "SECURITY",
    message: "RBAC bypass attempted — buyer role accessing /admin endpoints, blocked",
    delta: -15,
  },
];

// ─── Sub-components ──────────────────────────────────────────────────────────

function StageIcon({ status }: { status: PipelineStage["status"] }) {
  if (status === "passed") return <CheckCircle className="w-4 h-4 text-emerald-400" />;
  if (status === "failed") return <XCircle className="w-4 h-4 text-red-400" />;
  if (status === "running") return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
    >
      <Activity className="w-4 h-4 text-cyan-400" />
    </motion.div>
  );
  if (status === "blocked") return <AlertTriangle className="w-4 h-4 text-amber-400" />;
  return <Clock className="w-4 h-4 text-zinc-600" />;
}

function SeverityBadge({ severity }: { severity: FaultEvent["severity"] }) {
  const map = {
    low: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    medium: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    high: "bg-orange-500/20 text-orange-400 border-orange-500/30",
    critical: "bg-red-500/20 text-red-400 border-red-500/30",
  };
  return (
    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${map[severity]}`}>
      {severity.toUpperCase()}
    </span>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function PipelinePage() {
  const {
    systemHealth,
    p99Latency,
    passedCount,
    failedCount,
    isChaosActive,
    faultLog,
    packetLoss,
    jitterMs,
    cpuStarvation,
    pipelineStages,
    setPacketLoss,
    setJitterMs,
    setCpuStarvation,
    injectFault,
    triggerChaosEvent,
    resetChaos,
    tickPipeline,
  } = useChaosStore();

  const [terminalLines, setTerminalLines] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const terminalRef = useRef<HTMLDivElement>(null);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const logRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const addLog = useCallback(() => {
    const template = VERIDAT_LOG_TEMPLATES[Math.floor(Math.random() * VERIDAT_LOG_TEMPLATES.length)];
    const line = template();
    setTerminalLines((prev) => [...prev.slice(-149), line]);
    setTimeout(() => {
      terminalRef.current?.scrollTo({ top: terminalRef.current.scrollHeight, behavior: "smooth" });
    }, 50);
  }, []);

  const startPipeline = useCallback(() => {
    setIsRunning(true);
    tickRef.current = setInterval(tickPipeline, 1000);
    logRef.current = setInterval(addLog, 900);
  }, [tickPipeline, addLog]);

  const stopPipeline = useCallback(() => {
    setIsRunning(false);
    if (tickRef.current) clearInterval(tickRef.current);
    if (logRef.current) clearInterval(logRef.current);
  }, []);

  const handleReset = useCallback(() => {
    stopPipeline();
    resetChaos();
    setTerminalLines([]);
  }, [stopPipeline, resetChaos]);

  useEffect(() => {
    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
      if (logRef.current) clearInterval(logRef.current);
    };
  }, []);

  const healthColor =
    systemHealth >= 80 ? "text-emerald-400" : systemHealth >= 50 ? "text-amber-400" : "text-red-400";
  const healthBg =
    systemHealth >= 80 ? "bg-emerald-500" : systemHealth >= 50 ? "bg-amber-500" : "bg-red-500";

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      {/* Page header */}
      <div className="border-b border-zinc-800/60 bg-[#09090b]/80 backdrop-blur-sm sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
          >
            <motion.div variants={fadeInUp}>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] font-mono text-emerald-400 tracking-widest uppercase">
                  QA Pipeline Gate — Veridat Data Marketplace
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-zinc-100">
                Chaos Engineering &amp; Pipeline Gate
              </h1>
              <p className="text-sm text-zinc-500 mt-1 font-mono">
                {CANDIDATE_NAME} · SQA Engineer · {CANDIDATE_COMPANY} · Lahore, Pakistan
              </p>
            </motion.div>

            {/* Live metrics strip */}
            <motion.div variants={fadeInUp} className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2 bg-zinc-900/80 border border-zinc-800 rounded-lg px-3 py-2">
                <div className={`w-2 h-2 rounded-full ${healthBg} ${isChaosActive ? "animate-pulse" : ""}`} />
                <span className="text-[10px] font-mono text-zinc-500">HEALTH</span>
                <span className={`text-sm font-mono font-bold ${healthColor}`}>{systemHealth}%</span>
              </div>
              <div className="flex items-center gap-2 bg-zinc-900/80 border border-zinc-800 rounded-lg px-3 py-2">
                <Clock className="w-3 h-3 text-amber-400" />
                <span className="text-[10px] font-mono text-zinc-500">P99</span>
                <span className="text-sm font-mono font-bold text-amber-400">{p99Latency}ms</span>
              </div>
              <div className="flex items-center gap-2 bg-zinc-900/80 border border-zinc-800 rounded-lg px-3 py-2">
                <CheckCircle className="w-3 h-3 text-emerald-400" />
                <span className="text-sm font-mono font-bold text-emerald-400">{passedCount}</span>
                <span className="text-[10px] font-mono text-zinc-600">/</span>
                <XCircle className="w-3 h-3 text-red-400" />
                <span className="text-sm font-mono font-bold text-red-400">{failedCount}</span>
              </div>
              {isChaosActive && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-1.5 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2"
                >
                  <AlertTriangle className="w-3 h-3 text-red-400 animate-pulse" />
                  <span className="text-[10px] font-mono text-red-400 font-bold tracking-widest">CHAOS ACTIVE</span>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">

        {/* ── Pipeline Conveyor ─────────────────────────────────────────── */}
        <motion.section
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
                <GitBranch className="w-5 h-5 text-emerald-400" />
                Veridat QA Pipeline
              </h2>
              <p className="text-xs text-zinc-500 font-mono mt-0.5">
                Static Analysis → Unit Tests → Regression → API (Postman) → E2E (Playwright) → Security &amp; Auth
              </p>
            </div>
            <div className="flex items-center gap-2">
              {!isRunning ? (
                <button
                  onClick={startPipeline}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 rounded-lg text-sm font-mono hover:bg-emerald-500/30 transition-all"
                >
                  <Play className="w-4 h-4" /> Run Pipeline
                </button>
              ) : (
                <button
                  onClick={stopPipeline}
                  className="flex items-center gap-2 px-4 py-2 bg-amber-500/20 border border-amber-500/40 text-amber-400 rounded-lg text-sm font-mono hover:bg-amber-500/30 transition-all"
                >
                  <Square className="w-4 h-4" /> Pause
                </button>
              )}
              <button
                onClick={handleReset}
                className="flex items-center gap-2 px-4 py-2 bg-zinc-800 border border-zinc-700 text-zinc-400 rounded-lg text-sm font-mono hover:bg-zinc-700 transition-all"
              >
                <RotateCcw className="w-4 h-4" /> Reset
              </button>
            </div>
          </motion.div>

          {/* Horizontal pipeline */}
          <motion.div variants={scaleIn} className="relative">
            <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-6 overflow-x-auto">
              <div className="flex items-start gap-0 min-w-max">
                {pipelineStages.map((stage, idx) => (
                  <div key={stage.id} className="flex items-start">
                    {/* Stage card */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className={`relative flex flex-col items-center w-40 ${
                        stage.faultInjected ? "opacity-80" : ""
                      }`}
                    >
                      {/* Status indicator */}
                      <div
                        className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center mb-3 transition-all duration-500 ${
                          stage.status === "passed"
                            ? "border-emerald-500/60 bg-emerald-500/10"
                            : stage.status === "running"
                            ? "border-cyan-500/60 bg-cyan-500/10 shadow-[0_0_20px_rgba(6,182,212,0.2)]"
                            : stage.status === "failed"
                            ? "border-red-500/60 bg-red-500/10"
                            : stage.status === "blocked"
                            ? "border-amber-500/60 bg-amber-500/10"
                            : "border-zinc-700 bg-zinc-800/40"
                        }`}
                      >
                        <StageIcon status={stage.status} />
                      </div>

                      {/* Label */}
                      <div className="text-center">
                        <div className="text-xs font-mono font-bold text-zinc-200 leading-tight mb-1">
                          {stage.label}
                        </div>
                        <div
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                            stage.status === "passed"
                              ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
                              : stage.status === "running"
                              ? "text-cyan-400 border-cyan-500/30 bg-cyan-500/10"
                              : stage.status === "failed"
                              ? "text-red-400 border-red-500/30 bg-red-500/10"
                              : stage.status === "blocked"
                              ? "text-amber-400 border-amber-500/30 bg-amber-500/10"
                              : "text-zinc-600 border-zinc-700 bg-zinc-800/40"
                          }`}
                        >
                          {stage.status === "idle" ? "QUEUED" : stage.status.toUpperCase()}
                        </div>
                        {stage.duration > 0 && (
                          <div className="text-[10px] font-mono text-zinc-600 mt-1">
                            {stage.duration}s
                          </div>
                        )}
                        {stage.faultInjected && (
                          <div className="text-[10px] font-mono text-red-400 mt-1 flex items-center gap-1 justify-center">
                            <AlertTriangle className="w-2.5 h-2.5" /> FAULT
                          </div>
                        )}
                      </div>

                      {/* Description tooltip on hover */}
                      <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-36 text-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <p className="text-[9px] text-zinc-500 leading-tight">{stage.description}</p>
                      </div>
                    </motion.div>

                    {/* Connector arrow */}
                    {idx < pipelineStages.length - 1 && (
                      <div className="flex items-center mt-4 mx-1">
                        <div
                          className={`h-0.5 w-8 transition-all duration-500 ${
                            stage.status === "passed"
                              ? "bg-emerald-500/60"
                              : stage.status === "running"
                              ? "bg-cyan-500/60"
                              : stage.status === "failed"
                              ? "bg-red-500/40"
                              : "bg-zinc-700/40"
                          }`}
                        />
                        <ChevronRight
                          className={`w-3 h-3 -ml-1 ${
                            stage.status === "passed"
                              ? "text-emerald-500/60"
                              : stage.status === "running"
                              ? "text-cyan-500/60"
                              : "text-zinc-700/40"
                          }`}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Stage descriptions */}
          <motion.div variants={fadeInUp} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
            {pipelineStages.map((stage) => (
              <div
                key={stage.id}
                className={`bg-zinc-900/40 border rounded-xl p-4 transition-all duration-300 ${
                  stage.status === "running"
                    ? "border-cyan-500/30 shadow-[0_0_12px_rgba(6,182,212,0.1)]"
                    : stage.status === "failed"
                    ? "border-red-500/30"
                    : stage.status === "passed"
                    ? "border-emerald-500/20"
                    : "border-zinc-800/60"
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <StageIcon status={stage.status} />
                  <span className="text-xs font-mono font-bold text-zinc-200">{stage.label}</span>
                </div>
                <p className="text-[11px] text-zinc-500 leading-relaxed">{stage.description}</p>
              </div>
            ))}
          </motion.div>
        </motion.section>

        {/* ── Main grid: Chaos Controls + Terminal ──────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* Chaos Control Panel */}
          <motion.section
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} className="mb-5">
              <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-400" />
                Chaos Control Panel
              </h2>
              <p className="text-xs text-zinc-500 font-mono mt-0.5">
                Inject realistic QA fault scenarios from Rao&apos;s Veridat testing experience
              </p>
            </motion.div>

            {/* Sliders */}
            <motion.div
              variants={scaleIn}
              className="bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-6 mb-4 space-y-6"
            >
              {/* Packet Loss */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Wifi className="w-4 h-4 text-cyan-400" />
                    <span className="text-sm font-mono text-zinc-300">Packet Loss</span>
                  </div>
                  <span
                    className={`text-sm font-mono font-bold ${
                      packetLoss > 50 ? "text-red-400" : packetLoss > 20 ? "text-amber-400" : "text-emerald-400"
                    }`}
                  >
                    {packetLoss}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={packetLoss}
                  onChange={(e) => setPacketLoss(Number(e.target.value))}
                  className="w-full h-1.5 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-cyan-500"
                />
                <p className="text-[10px] text-zinc-600 font-mono mt-1">
                  Simulates Veridat API file upload endpoint packet drops
                </p>
              </div>

              {/* Jitter */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-amber-400" />
                    <span className="text-sm font-mono text-zinc-300">Network Jitter</span>
                  </div>
                  <span
                    className={`text-sm font-mono font-bold ${
                      jitterMs > 200 ? "text-red-400" : jitterMs > 100 ? "text-amber-400" : "text-emerald-400"
                    }`}
                  >
                    {jitterMs}ms
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={500}
                  value={jitterMs}
                  onChange={(e) => setJitterMs(Number(e.target.value))}
                  className="w-full h-1.5 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-amber-500"
                />
                <p className="text-[10px] text-zinc-600 font-mono mt-1">
                  Degrades Stripe payment gateway and real-time chat response times
                </p>
              </div>

              {/* CPU Starvation */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-red-400" />
                    <span className="text-sm font-mono text-zinc-300">CPU Starvation</span>
                  </div>
                  <span
                    className={`text-sm font-mono font-bold ${
                      cpuStarvation > 60 ? "text-red-400" : cpuStarvation > 30 ? "text-amber-400" : "text-emerald-400"
                    }`}
                  >
                    {cpuStarvation}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={cpuStarvation}
                  onChange={(e) => setCpuStarvation(Number(e.target.value))}
                  className="w-full h-1.5 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-red-500"
                />
                <p className="text-[10px] text-zinc-600 font-mono mt-1">
                  Stresses KYC verification and malware scanning services
                </p>
              </div>

              {/* Trigger buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={triggerChaosEvent}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-500/20 border border-red-500/40 text-red-400 rounded-xl text-sm font-mono font-bold hover:bg-red-500/30 transition-all"
                >
                  <AlertTriangle className="w-4 h-4" />
                  Trigger Chaos
                </button>
                <button
                  onClick={resetChaos}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-zinc-800 border border-zinc-700 text-zinc-400 rounded-xl text-sm font-mono hover:bg-zinc-700 transition-all"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset System
                </button>
              </div>
            </motion.div>

            {/* Fault Scenario Cards */}
            <motion.div variants={fadeInUp} className="space-y-2">
              <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-3">
                Veridat Fault Injection Scenarios
              </div>
              {FAULT_SCENARIOS.map((scenario) => {
                const Icon = scenario.icon;
                return (
                  <motion.button
                    key={scenario.id}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => injectFault(scenario.type, scenario.severity, scenario.message, scenario.delta)}
                    className="w-full flex items-start gap-3 bg-zinc-900/40 border border-zinc-800/60 hover:border-zinc-700 rounded-xl p-3 text-left transition-all group"
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        scenario.severity === "critical"
                          ? "bg-red-500/20 border border-red-500/30"
                          : scenario.severity === "high"
                          ? "bg-orange-500/20 border border-orange-500/30"
                          : "bg-amber-500/20 border border-amber-500/30"
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 ${
                          scenario.severity === "critical"
                            ? "text-red-400"
                            : scenario.severity === "high"
                            ? "text-orange-400"
                            : "text-amber-400"
                        }`}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-mono font-bold text-zinc-200">{scenario.label}</span>
                        <SeverityBadge severity={scenario.severity} />
                      </div>
                      <p className="text-[11px] text-zinc-500 leading-relaxed">{scenario.description}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-700 group-hover:text-zinc-500 flex-shrink-0 mt-0.5 transition-colors" />
                  </motion.button>
                );
              })}
            </motion.div>
          </motion.section>

          {/* Terminal + Fault Log */}
          <motion.section
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="flex flex-col gap-6"
          >
            {/* Terminal */}
            <motion.div variants={fadeInUp}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-emerald-400" />
                  QA Test Terminal
                </h2>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-red-500" />
                  <div className="w-2 h-2 rounded-full bg-amber-500" />
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                </div>
              </div>
              <div className="bg-[#030303] border border-zinc-800/60 rounded-2xl overflow-hidden">
                {/* Terminal header */}
                <div className="flex items-center gap-2 px-4 py-2.5 border-b border-zinc-800/60 bg-zinc-900/40">
                  <Terminal className="w-3 h-3 text-emerald-400" />
                  <span className="text-[10px] font-mono text-zinc-500">
                    veridat-qa-pipeline · playwright · postman · jmeter
                  </span>
                  {isRunning && (
                    <span className="ml-auto text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      STREAMING
                    </span>
                  )}
                </div>
                {/* Terminal body */}
                <div
                  ref={terminalRef}
                  className="h-72 overflow-y-auto p-4 space-y-1 font-mono text-[11px] leading-relaxed"
                  style={{ fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}
                >
                  {terminalLines.length === 0 ? (
                    <div className="text-zinc-700 italic">
                      $ Run pipeline to stream Veridat QA test logs...
                    </div>
                  ) : (
                    terminalLines.map((line, i) => {
                      const isError = line.includes("ERROR") || line.includes("FAULT") || line.includes("failed") || line.includes("503") || line.includes("504");
                      const isWarn = line.includes("WARN") || line.includes("timeout") || line.includes("degraded");
                      const isPass = line.includes("✓") || line.includes("PASS") || line.includes("200 OK") || line.includes("201");
                      return (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.2 }}
                          className={`${
                            isError
                              ? "text-red-400"
                              : isWarn
                              ? "text-amber-400"
                              : isPass
                              ? "text-emerald-400"
                              : "text-zinc-400"
                          }`}
                        >
                          {line}
                        </motion.div>
                      );
                    })
                  )}
                </div>
              </div>
            </motion.div>

            {/* Fault Event Log */}
            <motion.div variants={fadeInUp}>
              <h3 className="text-sm font-bold text-zinc-300 flex items-center gap-2 mb-3">
                <AlertCircle className="w-4 h-4 text-red-400" />
                Fault Event Log
                {faultLog.length > 0 && (
                  <span className="ml-auto text-[10px] font-mono text-zinc-600">
                    {faultLog.length} event{faultLog.length !== 1 ? "s" : ""}
                  </span>
                )}
              </h3>
              <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-2xl overflow-hidden">
                <div className="max-h-64 overflow-y-auto">
                  {faultLog.length === 0 ? (
                    <div className="p-6 text-center">
                      <Shield className="w-8 h-8 text-emerald-500/30 mx-auto mb-2" />
                      <p className="text-xs font-mono text-zinc-600">No faults injected — system nominal</p>
                      <p className="text-[10px] font-mono text-zinc-700 mt-1">Adjust sliders and trigger chaos to simulate Veridat failure scenarios</p>
                    </div>
                  ) : (
                    <AnimatePresence>
                      {faultLog.map((event) => (
                        <motion.div
                          key={event.id}
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="flex items-start gap-3 px-4 py-3 border-b border-zinc-800/40 last:border-0 hover:bg-zinc-800/20 transition-colors"
                        >
                          <div className="flex-shrink-0 mt-0.5">
                            <SeverityBadge severity={event.severity} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="text-[10px] font-mono text-zinc-600">{event.timestamp}</span>
                              <span className="text-[10px] font-mono text-zinc-500 font-bold">[{event.type}]</span>
                            </div>
                            <p className="text-xs font-mono text-zinc-300 leading-relaxed">{event.message}</p>
                          </div>
                          <div
                            className={`text-xs font-mono font-bold flex-shrink-0 ${
                              event.delta < 0 ? "text-red-400" : "text-emerald-400"
                            }`}
                          >
                            {event.delta > 0 ? "+" : ""}{event.delta}%
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  )}
                </div>
              </div>
            </motion.div>

            {/* System health bar */}
            <motion.div
              variants={scaleIn}
              className="bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-mono text-zinc-300 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  System Health — Veridat QA Environment
                </span>
                <span className={`text-lg font-mono font-bold ${healthColor}`}>{systemHealth}%</span>
              </div>
              <div className="w-full h-3 bg-zinc-800 rounded-full overflow-hidden">
                <motion.div
                  className={`h-full rounded-full transition-all duration-700 ${
                    systemHealth >= 80
                      ? "bg-gradient-to-r from-emerald-600 to-emerald-400"
                      : systemHealth >= 50
                      ? "bg-gradient-to-r from-amber-600 to-amber-400"
                      : "bg-gradient-to-r from-red-700 to-red-500"
                  }`}
                  style={{ width: `${systemHealth}%` }}
                />
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-[10px] font-mono text-zinc-600">
                  {systemHealth >= 80
                    ? "All Veridat QA services nominal"
                    : systemHealth >= 50
                    ? "Degraded — some test flows impacted"
                    : "Critical — pipeline gate blocked"}
                </span>
                <span className="text-[10px] font-mono text-zinc-600">P99: {p99Latency}ms</span>
              </div>

              {/* Mini metrics row */}
              <div className="grid grid-cols-3 gap-3 mt-4">
                <div className="bg-zinc-800/40 rounded-lg p-3 text-center">
                  <div className="text-[10px] font-mono text-zinc-600 mb-1">PACKET LOSS</div>
                  <div className={`text-sm font-mono font-bold ${packetLoss > 20 ? "text-red-400" : "text-emerald-400"}`}>
                    {packetLoss}%
                  </div>
                </div>
                <div className="bg-zinc-800/40 rounded-lg p-3 text-center">
                  <div className="text-[10px] font-mono text-zinc-600 mb-1">JITTER</div>
                  <div className={`text-sm font-mono font-bold ${jitterMs > 100 ? "text-amber-400" : "text-emerald-400"}`}>
                    {jitterMs}ms
                  </div>
                </div>
                <div className="bg-zinc-800/40 rounded-lg p-3 text-center">
                  <div className="text-[10px] font-mono text-zinc-600 mb-1">CPU STRESS</div>
                  <div className={`text-sm font-mono font-bold ${cpuStarvation > 60 ? "text-red-400" : "text-emerald-400"}`}>
                    {cpuStarvation}%
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.section>
        </div>

        {/* ── About This Pipeline ───────────────────────────────────────── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
          className="border-t border-zinc-800/60 pt-10"
        >
          <motion.div variants={fadeInUp} className="mb-6">
            <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
              <Shield className="w-5 h-5 text-cyan-400" />
              About This QA Pipeline — Veridat Data Marketplace
            </h2>
            <p className="text-xs text-zinc-500 font-mono mt-0.5">
              Real-world QA workflow executed by Rao Muhammad Ali at DaticsAI
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                icon: Eye,
                color: "emerald",
                title: "Static Analysis",
                body: "Code review and static quality checks performed across the Veridat platform codebase before any test execution begins. Ensures baseline code quality standards are met.",
              },
              {
                icon: CheckCircle,
                color: "cyan",
                title: "Functional & Regression Testing",
                body: "Manual and automated functional test cases covering Web, Desktop (macOS, Linux, Windows), and Mobile. Full regression suite executed to prevent regressions across Veridat modules.",
              },
              {
                icon: Wifi,
                color: "amber",
                title: "API Testing with Postman",
                body: "Validated Veridat API request/response behavior, data integrity, and error handling using Postman. Covered file upload, cloud import, Stripe payment, KYC, and RBAC endpoints.",
              },
              {
                icon: Activity,
                color: "violet",
                title: "E2E Playwright Automation",
                body: "Implemented end-to-end test automation using Playwright for critical Veridat user flows: large file uploads, Google Drive/OneDrive imports, buyer-seller chat, and admin panel workflows.",
              },
              {
                icon: Lock,
                color: "rose",
                title: "Security & Auth Validation",
                body: "Verified OTP verification flows, session handling, and role-based access control (RBAC). Tested buyer/seller/admin role isolation and unauthorized access prevention.",
              },
              {
                icon: CreditCard,
                color: "sky",
                title: "Payment & KYC Flows",
                body: "Tested Stripe payment integration and KYC verification flows for buyers and sellers, including onboarding, document verification status updates, and admin-side validation.",
              },
            ].map((item) => {
              const Icon = item.icon;
              const colorMap: Record<string, string> = {
                emerald: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
                cyan: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
                amber: "text-amber-400 bg-amber-500/10 border-amber-500/20",
                violet: "text-violet-400 bg-violet-500/10 border-violet-500/20",
                rose: "text-rose-400 bg-rose-500/10 border-rose-500/20",
                sky: "text-sky-400 bg-sky-500/10 border-sky-500/20",
              };
              const iconClass = colorMap[item.color] || colorMap.emerald;
              return (
                <motion.div
                  key={item.title}
                  variants={scaleIn}
                  className="bg-zinc-900/40 border border-zinc-800/60 rounded-2xl p-5 hover:border-zinc-700 transition-all"
                >
                  <div className={`w-9 h-9 rounded-xl border flex items-center justify-center mb-3 ${iconClass}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-zinc-200 mb-2">{item.title}</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed">{item.body}</p>
                </motion.div>
              );
            })}
          </div>

          {/* ClickUp tracking note */}
          <motion.div
            variants={fadeInUp}
            className="mt-6 bg-zinc-900/40 border border-zinc-800/60 rounded-2xl p-5 flex items-start gap-4"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center flex-shrink-0">
              <GitBranch className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-200 mb-1">Issue Tracking — ClickUp</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                All bugs and issues discovered during Veridat testing were reported and tracked in ClickUp with clear reproduction steps, expected vs. actual results, severity classification, and validation confirmation after developer fixes. Rao actively collaborated with developers and product stakeholders throughout the full development lifecycle.
              </p>
            </div>
          </motion.div>
        </motion.section>
      </div>
    </div>
  );
}
