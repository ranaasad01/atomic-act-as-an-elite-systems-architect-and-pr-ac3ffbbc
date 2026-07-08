"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { Play, Square, RotateCcw, Terminal, CheckCircle, XCircle, Clock, Zap, Shield, Activity, GitBranch, AlertTriangle, ChevronRight, Circle, Loader } from 'lucide-react';
import { fadeInUp, staggerContainer, scaleIn, slideInLeft, slideInRight } from "@/lib/motion";
import { CANDIDATE_NAME, CANDIDATE_TITLE, CANDIDATE_COMPANY } from "@/lib/data";

import { create } from "zustand";

type TestRunStatus = "idle" | "running" | "passed" | "failed";

interface SystemStore {
  systemHealth: number;
  activeTestRun: TestRunStatus;
  p99Latency: number;
  passedCount: number;
  failedCount: number;
  terminalLogs: string[];
  isChaosActive: boolean;
  setActiveTestRun: (status: TestRunStatus) => void;
  incrementPassed: () => void;
  incrementFailed: () => void;
  resetCounts: () => void;
  streamTerminalLog: (line: string) => void;
  clearLogs: () => void;
}

const useStore = create<SystemStore>((set) => ({
  systemHealth: 94,
  activeTestRun: "idle",
  p99Latency: 142,
  passedCount: 0,
  failedCount: 0,
  terminalLogs: [],
  isChaosActive: false,
  setActiveTestRun: (status) => set({ activeTestRun: status }),
  incrementPassed: () => set((s) => ({ passedCount: s.passedCount + 1 })),
  incrementFailed: () => set((s) => ({ failedCount: s.failedCount + 1 })),
  resetCounts: () => set({ passedCount: 0, failedCount: 0, terminalLogs: [], activeTestRun: "idle" }),
  streamTerminalLog: (line) =>
    set((s) => ({ terminalLogs: [...s.terminalLogs.slice(-199), line] })),
  clearLogs: () => set({ terminalLogs: [] }),
}));

// ─── Mock data ───────────────────────────────────────────────────────────────

const PIPELINE_STAGES = [
  { id: "lint", label: "Lint", icon: "⚡", duration: 1200 },
  { id: "unit", label: "Unit", icon: "🧪", duration: 2400 },
  { id: "mutation", label: "Mutation", icon: "🔬", duration: 3600 },
  { id: "api", label: "API Integration", icon: "🔗", duration: 2800 },
  { id: "e2e", label: "E2E", icon: "🎭", duration: 4200 },
  { id: "security", label: "Security", icon: "🛡️", duration: 1800 },
] as const;

type StageId = (typeof PIPELINE_STAGES)[number]["id"];
type StageStatus = "pending" | "running" | "passed" | "failed";

const AUTOMATION_TOOLS = [
  {
    name: "Playwright",
    category: "E2E Automation",
    level: 88,
    color: "emerald",
    description: "Critical user flows, regression coverage, and UI validation across web and desktop platforms.",
    tests: "E2E Flows",
    badge: "Primary Tool",
  },
  {
    name: "Postman",
    category: "API Testing",
    level: 93,
    color: "cyan",
    description: "API request/response validation, data integrity checks, error handling, and endpoint verification.",
    tests: "API Suites",
    badge: "Expert",
  },
  {
    name: "JMeter",
    category: "Performance Testing",
    level: 82,
    color: "amber",
    description: "Load and performance testing to validate system behavior under stress conditions.",
    tests: "Load Tests",
    badge: "Advanced",
  },
  {
    name: "Manual Testing",
    category: "Functional & Exploratory",
    level: 95,
    color: "violet",
    description: "Functional, regression, usability, compatibility, and exploratory testing across web, mobile, and desktop.",
    tests: "Test Cases",
    badge: "Core Skill",
  },
];

const LOG_TEMPLATES = [
  () => `[PLAYWRIGHT] ✓ page.goto("https://veridat-demo.daticsai.com/login") → 200 OK (${Math.floor(Math.random() * 300 + 80)}ms)`,
  () => `[PLAYWRIGHT] ✓ expect(locator('[data-testid="upload-btn"]')).toBeVisible() → PASS`,
  () => `[PLAYWRIGHT] ✓ Veridat file upload flow — large dataset (2.4GB) → upload integrity verified`,
  () => `[PLAYWRIGHT] ✓ Cloud import: Google Drive connector → folder sync validated (${Math.floor(Math.random() * 12 + 3)} files)`,
  () => `[PLAYWRIGHT] ✓ Cloud import: OneDrive connector → download integrity checksum MATCH`,
  () => `[PLAYWRIGHT] ✓ Stripe payment flow — buyer checkout → KYC status: VERIFIED`,
  () => `[PLAYWRIGHT] ✓ OTP verification flow → session token issued, expiry: 900s`,
  () => `[PLAYWRIGHT] ✓ RBAC check — seller role cannot access admin panel → 403 Forbidden PASS`,
  () => `[PLAYWRIGHT] ✓ Real-time chat — buyer/seller message ordering → sequence integrity PASS`,
  () => `[PLAYWRIGHT] ✓ Malware scan trigger → dataset flagged, upload blocked → error handling PASS`,
  () => `[PLAYWRIGHT] ✓ Encryption/decryption flow → dataset key rotation validated`,
  () => `[PLAYWRIGHT] ✓ Admin panel — seller onboarding validation → status update propagated`,
  () => `[POSTMAN] ✓ GET /api/v1/datasets → 200 OK | body.data.length: ${Math.floor(Math.random() * 50 + 10)} | latency: ${Math.floor(Math.random() * 120 + 40)}ms`,
  () => `[POSTMAN] ✓ POST /api/v1/datasets/upload → 201 Created | dataset_id: ds_${Math.random().toString(36).slice(2, 10)}`,
  () => `[POSTMAN] ✓ GET /api/v1/payments/stripe/status → 200 OK | payment_status: "completed"`,
  () => `[POSTMAN] ✓ POST /api/v1/kyc/verify → 200 OK | kyc_status: "approved" | response_time: ${Math.floor(Math.random() * 200 + 60)}ms`,
  () => `[POSTMAN] ✓ DELETE /api/v1/datasets/:id → 204 No Content | data integrity post-delete: PASS`,
  () => `[POSTMAN] ✓ GET /api/v1/admin/users → 200 OK | role: "admin" | RBAC header validated`,
  () => `[POSTMAN] ✗ POST /api/v1/datasets/import → 422 Unprocessable Entity | error: "unsupported_format" → BUG #CU-${Math.floor(Math.random() * 900 + 100)} logged in ClickUp`,
  () => `[JMETER] ⚡ Thread Group: 200 users | Ramp-up: 30s | Loop: 5 | Target: veridat-demo.daticsai.com`,
  () => `[JMETER] ⚡ Throughput: ${Math.floor(Math.random() * 800 + 1200)} req/s | Avg latency: ${Math.floor(Math.random() * 80 + 120)}ms | Error rate: ${(Math.random() * 0.5).toFixed(2)}%`,
  () => `[JMETER] ⚡ P99 latency: ${Math.floor(Math.random() * 200 + 280)}ms | P95: ${Math.floor(Math.random() * 100 + 180)}ms | P50: ${Math.floor(Math.random() * 40 + 90)}ms`,
  () => `[JMETER] ⚡ Load test — dataset download endpoint → peak 500 concurrent users → SLA: PASS`,
  () => `[MANUAL] ✓ TC-042: Veridat seller onboarding — KYC document upload → status: VERIFIED`,
  () => `[MANUAL] ✓ TC-078: Stripe payment — buyer purchase flow → receipt email received → PASS`,
  () => `[MANUAL] ✓ TC-091: Desktop app (macOS) — folder handling → nested folder import → PASS`,
  () => `[MANUAL] ✓ TC-103: Desktop app (Windows) — platform compatibility → UI rendering → PASS`,
  () => `[MANUAL] ✓ TC-115: Mobile web — usability testing → responsive layout → PASS`,
  () => `[MANUAL] ✗ TC-127: Transactional email — branding mismatch detected → BUG #CU-${Math.floor(Math.random() * 900 + 100)} filed in ClickUp`,
  () => `[CLICKUP] 📋 Bug #CU-${Math.floor(Math.random() * 900 + 100)} updated → status: "In Review" | assignee: dev-team`,
  () => `[CLICKUP] 📋 Bug #CU-${Math.floor(Math.random() * 900 + 100)} verified → fix confirmed → status: "Closed"`,
  () => `[SYSTEM] 🔄 Regression suite triggered — branch: main | commit: ${Math.random().toString(36).slice(2, 9)}`,
  () => `[SYSTEM] ✅ E2E suite complete — ${Math.floor(Math.random() * 20 + 140)} tests | passed: ${Math.floor(Math.random() * 10 + 135)} | failed: ${Math.floor(Math.random() * 3)}`,
];

const colorMap: Record<string, { bar: string; badge: string; glow: string; text: string; border: string }> = {
  emerald: {
    bar: "bg-emerald-500",
    badge: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    glow: "shadow-emerald-500/20",
    text: "text-emerald-400",
    border: "border-emerald-500/30",
  },
  cyan: {
    bar: "bg-cyan-500",
    badge: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
    glow: "shadow-cyan-500/20",
    text: "text-cyan-400",
    border: "border-cyan-500/30",
  },
  amber: {
    bar: "bg-amber-500",
    badge: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    glow: "shadow-amber-500/20",
    text: "text-amber-400",
    border: "border-amber-500/30",
  },
  violet: {
    bar: "bg-violet-500",
    badge: "bg-violet-500/20 text-violet-400 border-violet-500/30",
    glow: "shadow-violet-500/20",
    text: "text-violet-400",
    border: "border-violet-500/30",
  },
};

const stageStatusColor: Record<StageStatus, string> = {
  pending: "text-zinc-500 border-zinc-700 bg-zinc-900",
  running: "text-amber-400 border-amber-500/50 bg-amber-500/10",
  passed: "text-emerald-400 border-emerald-500/50 bg-emerald-500/10",
  failed: "text-red-400 border-red-500/50 bg-red-500/10",
};

// ─── Sparkline component ─────────────────────────────────────────────────────

function Sparkline({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 120;
  const h = 32;
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / range) * h;
      return `${x},${y}`;
    })
    .join(" ");

  const strokeColor =
    color === "emerald"
      ? "#10b981"
      : color === "cyan"
      ? "#06b6d4"
      : color === "amber"
      ? "#f59e0b"
      : "#8b5cf6";

  return (
    <svg width={w} height={h} className="overflow-visible">
      <polyline
        points={pts}
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        opacity={0.8}
      />
    </svg>
  );
}

// ─── Main page ───────────────────────────────────────────────────────────────

export default function AutomationPage() {
  const {
    activeTestRun,
    passedCount,
    failedCount,
    terminalLogs,
    setActiveTestRun,
    incrementPassed,
    incrementFailed,
    resetCounts,
    streamTerminalLog,
    clearLogs,
  } = useStore();

  const [stageStatuses, setStageStatuses] = useState<Record<StageId, StageStatus>>(
    Object.fromEntries(PIPELINE_STAGES.map((s) => [s.id, "pending"])) as Record<StageId, StageStatus>
  );
  const [currentStageIdx, setCurrentStageIdx] = useState(-1);
  const [sparkData, setSparkData] = useState<number[]>([40, 55, 48, 62, 58, 71, 65, 78, 72, 85]);
  const terminalRef = useRef<HTMLDivElement>(null);
  const runIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const logIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stageTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-scroll terminal
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminalLogs]);

  // Sparkline ticker
  useEffect(() => {
    const interval = setInterval(() => {
      setSparkData((prev) => {
        const next = [...prev.slice(1), Math.floor(Math.random() * 60 + 40)];
        return next;
      });
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  const stopRun = useCallback(() => {
    if (runIntervalRef.current) clearInterval(runIntervalRef.current);
    if (logIntervalRef.current) clearInterval(logIntervalRef.current);
    if (stageTimeoutRef.current) clearTimeout(stageTimeoutRef.current);
    setActiveTestRun("idle");
    setCurrentStageIdx(-1);
  }, [setActiveTestRun]);

  const startRun = useCallback(() => {
    resetCounts();
    clearLogs();
    setStageStatuses(
      Object.fromEntries(PIPELINE_STAGES.map((s) => [s.id, "pending"])) as Record<StageId, StageStatus>
    );
    setCurrentStageIdx(0);
    setActiveTestRun("running");

    // Stream logs
    logIntervalRef.current = setInterval(() => {
      const template = LOG_TEMPLATES[Math.floor(Math.random() * LOG_TEMPLATES.length)];
      streamTerminalLog(template());
      if (Math.random() > 0.75) incrementPassed();
      if (Math.random() > 0.92) incrementFailed();
    }, 420);

    // Advance pipeline stages
    let idx = 0;
    const advanceStage = () => {
      if (idx >= PIPELINE_STAGES.length) {
        if (logIntervalRef.current) clearInterval(logIntervalRef.current);
        setActiveTestRun("passed");
        setCurrentStageIdx(-1);
        return;
      }
      const stage = PIPELINE_STAGES[idx];
      setCurrentStageIdx(idx);
      setStageStatuses((prev) => ({ ...prev, [stage.id]: "running" }));

      stageTimeoutRef.current = setTimeout(() => {
        const passed = Math.random() > 0.12;
        setStageStatuses((prev) => ({ ...prev, [stage.id]: passed ? "passed" : "failed" }));
        if (!passed) {
          if (logIntervalRef.current) clearInterval(logIntervalRef.current);
          setActiveTestRun("failed");
          streamTerminalLog(`[PIPELINE] ✗ Stage "${stage.label}" FAILED — pipeline halted`);
          return;
        }
        idx += 1;
        advanceStage();
      }, stage.duration);
    };
    advanceStage();
  }, [resetCounts, clearLogs, setActiveTestRun, streamTerminalLog, incrementPassed, incrementFailed]);

  const isRunning = activeTestRun === "running";

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      {/* Page header */}
      <section className="relative pt-28 pb-12 px-4 sm:px-6 lg:px-8 border-b border-zinc-800/60">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="space-y-4"
          >
            <motion.div variants={fadeInUp} className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
                  Automation Suite · DaticsAI
                </span>
              </div>
            </motion.div>

            <motion.h1
              variants={fadeInUp}
              className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight"
            >
              High-Throughput{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
                Automation Suite
              </span>
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              className="text-zinc-400 max-w-2xl text-base leading-relaxed"
            >
              End-to-end test automation infrastructure powering the{" "}
              <span className="text-emerald-400 font-mono">Veridat Data Marketplace</span> at DaticsAI.
              Playwright-driven E2E flows, Postman API validation, JMeter load testing, and comprehensive
              manual testing across web, desktop (macOS, Linux, Windows), and mobile platforms.
            </motion.p>

            {/* Live counters */}
            <motion.div variants={fadeInUp} className="flex flex-wrap items-center gap-4 pt-2">
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-mono text-zinc-300">
                  <span className="text-emerald-400 font-bold">{passedCount}</span> passed
                </span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800">
                <XCircle className="w-4 h-4 text-red-400" />
                <span className="text-sm font-mono text-zinc-300">
                  <span className="text-red-400 font-bold">{failedCount}</span> failed
                </span>
              </div>
              <div
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${
                  isRunning
                    ? "bg-amber-500/10 border-amber-500/30"
                    : activeTestRun === "passed"
                    ? "bg-emerald-500/10 border-emerald-500/30"
                    : activeTestRun === "failed"
                    ? "bg-red-500/10 border-red-500/30"
                    : "bg-zinc-900 border-zinc-800"
                }`}
              >
                {isRunning ? (
                  <Loader className="w-4 h-4 text-amber-400 animate-spin" />
                ) : activeTestRun === "passed" ? (
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                ) : activeTestRun === "failed" ? (
                  <XCircle className="w-4 h-4 text-red-400" />
                ) : (
                  <Circle className="w-4 h-4 text-zinc-500" />
                )}
                <span
                  className={`text-sm font-mono ${
                    isRunning
                      ? "text-amber-400"
                      : activeTestRun === "passed"
                      ? "text-emerald-400"
                      : activeTestRun === "failed"
                      ? "text-red-400"
                      : "text-zinc-500"
                  }`}
                >
                  {isRunning
                    ? "RUNNING"
                    : activeTestRun === "passed"
                    ? "PASSED"
                    : activeTestRun === "failed"
                    ? "FAILED"
                    : "IDLE"}
                </span>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-2 ml-auto">
                <button
                  onClick={isRunning ? stopRun : startRun}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-mono font-medium transition-all duration-200 ${
                    isRunning
                      ? "bg-red-500/20 border border-red-500/40 text-red-400 hover:bg-red-500/30"
                      : "bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/30"
                  }`}
                >
                  {isRunning ? (
                    <>
                      <Square className="w-3.5 h-3.5" /> Stop
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" /> Run Suite
                    </>
                  )}
                </button>
                <button
                  onClick={() => {
                    stopRun();
                    resetCounts();
                    clearLogs();
                    setStageStatuses(
                      Object.fromEntries(
                        PIPELINE_STAGES.map((s) => [s.id, "pending"])
                      ) as Record<StageId, StageStatus>
                    );
                  }}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-mono text-zinc-400 bg-zinc-900 border border-zinc-800 hover:border-zinc-600 transition-all duration-200"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Pipeline stages */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="mb-6">
            <h2 className="text-lg font-mono font-semibold text-zinc-200 tracking-wide">
              Pipeline Execution
            </h2>
            <p className="text-sm text-zinc-500 mt-1">
              Lint → Unit → Mutation → API Integration → E2E (Playwright) → Security
            </p>
          </motion.div>

          <motion.div
            variants={fadeInUp}
            className="flex flex-wrap gap-3"
          >
            {PIPELINE_STAGES.map((stage, i) => {
              const status = stageStatuses[stage.id];
              const isActive = currentStageIdx === i;
              return (
                <div
                  key={stage.id}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-mono transition-all duration-500 ${
                    stageStatusColor[status]
                  } ${isActive ? "ring-1 ring-amber-500/50" : ""}`}
                >
                  <span>{stage.icon}</span>
                  <span>{stage.label}</span>
                  {status === "running" && (
                    <Loader className="w-3 h-3 animate-spin text-amber-400" />
                  )}
                  {status === "passed" && (
                    <CheckCircle className="w-3 h-3 text-emerald-400" />
                  )}
                  {status === "failed" && (
                    <XCircle className="w-3 h-3 text-red-400" />
                  )}
                </div>
              );
            })}
          </motion.div>
        </motion.section>

        {/* Tool cards + terminal */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Tool cards */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="lg:col-span-2 space-y-4"
          >
            <motion.h2
              variants={fadeInUp}
              className="text-lg font-mono font-semibold text-zinc-200 tracking-wide"
            >
              Testing Arsenal
            </motion.h2>

            {AUTOMATION_TOOLS.map((tool) => {
              const c = colorMap[tool.color] ?? colorMap.emerald;
              return (
                <motion.div
                  key={tool.name}
                  variants={scaleIn}
                  className={`p-4 rounded-xl bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 transition-all duration-300 shadow-lg ${c.glow}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`text-base font-bold ${c.text}`}>{tool.name}</span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${c.badge}`}
                        >
                          {tool.badge}
                        </span>
                      </div>
                      <div className="text-xs text-zinc-500 font-mono mt-0.5">{tool.category}</div>
                    </div>
                    <div className="text-right">
                      <div className={`text-lg font-bold font-mono ${c.text}`}>{tool.level}%</div>
                      <div className="text-[10px] text-zinc-600 font-mono">{tool.tests}</div>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden mb-3">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${tool.level}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
                      className={`h-full rounded-full ${c.bar}`}
                    />
                  </div>

                  <p className="text-xs text-zinc-400 leading-relaxed">{tool.description}</p>

                  {/* Sparkline */}
                  <div className="mt-3 opacity-60">
                    <Sparkline data={sparkData} color={tool.color} />
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

          {/* Terminal */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={slideInRight}
            className="lg:col-span-3 flex flex-col"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-mono font-semibold text-zinc-200 tracking-wide">
                Live Test Output
              </h2>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-zinc-500">
                  {terminalLogs.length} lines
                </span>
                <button
                  onClick={clearLogs}
                  className="text-xs font-mono text-zinc-600 hover:text-zinc-400 transition-colors px-2 py-1 rounded border border-zinc-800 hover:border-zinc-700"
                >
                  Clear
                </button>
              </div>
            </div>

            <div
              className="flex-1 bg-[#030303] border border-zinc-800 rounded-xl overflow-hidden"
              style={{ minHeight: "520px" }}
            >
              {/* Terminal header */}
              <div className="flex items-center gap-2 px-4 py-3 border-b border-zinc-800 bg-zinc-900/50">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/70" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/70" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
                </div>
                <div className="flex items-center gap-2 ml-2">
                  <Terminal className="w-3.5 h-3.5 text-zinc-500" />
                  <span className="text-xs font-mono text-zinc-500">
                    veridat-test-runner · {CANDIDATE_COMPANY}
                  </span>
                </div>
                {isRunning && (
                  <div className="ml-auto flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[10px] font-mono text-emerald-400">STREAMING</span>
                  </div>
                )}
              </div>

              {/* Log output */}
              <div
                ref={terminalRef}
                className="p-4 h-[460px] overflow-y-auto space-y-1 font-mono text-xs"
                style={{ scrollBehavior: "smooth" }}
              >
                {terminalLogs.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full gap-3 text-zinc-700">
                    <Terminal className="w-8 h-8" />
                    <p className="text-sm">Press &quot;Run Suite&quot; to start streaming test output</p>
                    <p className="text-xs text-zinc-800">
                      Playwright · Postman · JMeter · Manual Testing
                    </p>
                  </div>
                ) : (
                  <AnimatePresence initial={false}>
                    {terminalLogs.map((line, i) => {
                      const isPass =
                        line.includes("✓") || line.includes("PASS") || line.includes("OK") || line.includes("Closed");
                      const isError =
                        line.includes("✗") || line.includes("FAIL") || line.includes("ERROR") || line.includes("halted");
                      const isWarn =
                        line.includes("⚡") || line.includes("WARN") || line.includes("spike");
                      const isInfo =
                        line.includes("📋") || line.includes("🔄") || line.includes("✅");

                      const textColor = isError
                        ? "text-red-400"
                        : isPass
                        ? "text-emerald-400"
                        : isWarn
                        ? "text-amber-400"
                        : isInfo
                        ? "text-cyan-400"
                        : "text-zinc-400";

                      return (
                        <motion.div
                          key={`log-${i}`}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.2 }}
                          className={`leading-relaxed ${textColor} whitespace-pre-wrap break-all`}
                        >
                          <span className="text-zinc-700 select-none mr-2">
                            {String(i + 1).padStart(4, "0")}
                          </span>
                          {line}
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Veridat project highlight */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
          className="border border-zinc-800 rounded-2xl p-8 bg-zinc-900/40"
        >
          <motion.div variants={fadeInUp} className="mb-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
                Recent Project Engagement
              </span>
            </div>
            <h2 className="text-2xl font-bold text-zinc-100">
              Veridat Data Marketplace
            </h2>
            <a
              href="https://veridat-demo.daticsai.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-mono text-cyan-400 hover:text-cyan-300 transition-colors mt-1 inline-block"
            >
              veridat-demo.daticsai.com ↗
            </a>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {[
              {
                icon: "🗂️",
                title: "Dataset Workflows",
                desc: "Large file uploads, folder handling, cloud imports (Google Drive, OneDrive), and download integrity validation.",
                color: "emerald",
              },
              {
                icon: "🔒",
                title: "Security & Auth",
                desc: "OTP verification, session handling, role-based access control (RBAC), malware scanning, and encryption/decryption flows.",
                color: "cyan",
              },
              {
                icon: "💳",
                title: "Payments & KYC",
                desc: "Stripe payment flows, KYC verification for buyers and sellers, onboarding, and admin-side validation.",
                color: "amber",
              },
              {
                icon: "💬",
                title: "Real-Time Chat",
                desc: "Buyer/seller chat functionality — message ordering, persistence, and notification workflow accuracy.",
                color: "violet",
              },
              {
                icon: "🖥️",
                title: "Cross-Platform Desktop",
                desc: "Desktop application testing across macOS, Linux, and Windows for platform compatibility and stability.",
                color: "emerald",
              },
              {
                icon: "📋",
                title: "Bug Tracking",
                desc: "Issues reported and tracked in ClickUp with clear reproduction steps, expected vs actual results, and fix validation.",
                color: "cyan",
              },
            ].map((item) => {
              const c = colorMap[item.color] ?? colorMap.emerald;
              return (
                <motion.div
                  key={item.title}
                  variants={scaleIn}
                  className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-all duration-200"
                >
                  <div className="text-2xl mb-2">{item.icon}</div>
                  <div className={`text-sm font-semibold mb-1 ${c.text}`}>{item.title}</div>
                  <p className="text-xs text-zinc-500 leading-relaxed">{item.desc}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </motion.section>

        {/* Skills summary */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
        >
          <motion.h2
            variants={fadeInUp}
            className="text-lg font-mono font-semibold text-zinc-200 tracking-wide mb-6"
          >
            Core Testing Competencies
          </motion.h2>

          <motion.div
            variants={staggerContainer}
            className="flex flex-wrap gap-2"
          >
            {[
              "Manual Software Testing",
              "Functional Testing",
              "Regression Testing",
              "API Testing (Postman)",
              "Performance Testing (JMeter)",
              "Playwright E2E",
              "Exploratory Testing",
              "Usability Testing",
              "Compatibility Testing",
              "Bug Reporting (ClickUp)",
              "SDLC",
              "Agile / Scrum",
              "Git",
              "Web Testing",
              "Mobile Testing",
              "Desktop Testing",
              "RBAC Validation",
              "Security Flow Testing",
              "Payment Flow Testing",
              "KYC Verification Testing",
            ].map((skill) => (
              <motion.span
                key={skill}
                variants={scaleIn}
                className="px-3 py-1.5 text-xs font-mono rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:border-emerald-500/40 hover:text-emerald-400 transition-all duration-200 cursor-default"
              >
                {skill}
              </motion.span>
            ))}
          </motion.div>
        </motion.section>
      </div>
    </div>
  );
}
