"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Square, RotateCcw, Terminal, CheckCircle, XCircle, Clock, Zap, Shield, Activity, GitBranch, AlertTriangle, Circle, Loader } from 'lucide-react';
import { fadeInUp, staggerContainer, scaleIn, slideInLeft, slideInRight } from "@/lib/motion";
import { CANDIDATE_NAME, CANDIDATE_TITLE, CANDIDATE_COMPANY } from "@/lib/data";
import { create } from "zustand";

// ─── Local store ─────────────────────────────────────────────────────────────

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
  resetCounts: () =>
    set({ passedCount: 0, failedCount: 0, terminalLogs: [], activeTestRun: "idle" }),
  streamTerminalLog: (line) =>
    set((s) => ({ terminalLogs: [...s.terminalLogs.slice(-199), line] })),
  clearLogs: () => set({ terminalLogs: [] }),
}));

// ─── Mock data ───────────────────────────────────────────────────────────────

const PIPELINE_STAGES = [
  { id: "lint", label: "Lint", duration: 1200 },
  { id: "unit", label: "Unit", duration: 2400 },
  { id: "mutation", label: "Mutation", duration: 3600 },
  { id: "api", label: "API Integration", duration: 2800 },
  { id: "e2e", label: "E2E", duration: 4200 },
  { id: "security", label: "Security", duration: 1800 },
] as const;

type StageId = (typeof PIPELINE_STAGES)[number]["id"];
type StageStatus = "pending" | "running" | "passed" | "failed";

const AUTOMATION_TOOLS = [
  {
    name: "Playwright",
    category: "E2E Automation",
    level: 88,
    color: "emerald",
    badgeClass: "badge-emerald",
    description:
      "Critical user flows, regression coverage, and UI validation across web and desktop platforms.",
    badge: "Primary Tool",
  },
  {
    name: "Postman",
    category: "API Testing",
    level: 93,
    color: "cyan",
    badgeClass: "badge-cyan",
    description:
      "API request/response validation, data integrity checks, error handling, and endpoint verification.",
    badge: "Expert",
  },
  {
    name: "JMeter",
    category: "Performance Testing",
    level: 82,
    color: "amber",
    badgeClass: "badge-amber",
    description:
      "Load and performance testing to validate system behavior under stress conditions.",
    badge: "Advanced",
  },
  {
    name: "Manual Testing",
    category: "Functional & Exploratory",
    level: 95,
    color: "violet",
    badgeClass: "badge-violet",
    description:
      "Functional, regression, usability, compatibility, and exploratory testing across web, mobile, and desktop.",
    badge: "Core Skill",
  },
];

const LOG_TEMPLATES = [
  () =>
    `[PLAYWRIGHT] ✓ page.goto("https://veridat-demo.daticsai.com/login") → 200 OK (${Math.floor(Math.random() * 300 + 80)}ms)`,
  () =>
    `[PLAYWRIGHT] ✓ expect(locator('[data-testid="upload-btn"]')).toBeVisible() → PASS`,
  () =>
    `[PLAYWRIGHT] ✓ Veridat file upload flow — large dataset (2.4GB) → upload integrity verified`,
  () =>
    `[PLAYWRIGHT] ✓ Cloud import: Google Drive connector → folder sync validated (${Math.floor(Math.random() * 12 + 3)} files)`,
  () =>
    `[PLAYWRIGHT] ✓ Cloud import: OneDrive connector → download integrity checksum MATCH`,
  () =>
    `[PLAYWRIGHT] ✓ Stripe payment flow → charge.succeeded webhook validated`,
  () =>
    `[PLAYWRIGHT] ✓ KYC onboarding — seller verification → status: APPROVED`,
  () =>
    `[PLAYWRIGHT] ✓ RBAC check — buyer role cannot access admin panel → 403 Forbidden PASS`,
  () =>
    `[PLAYWRIGHT] ✓ OTP verification flow → session token issued → PASS`,
  () =>
    `[PLAYWRIGHT] ✓ Real-time chat — message ordering validated (${Math.floor(Math.random() * 20 + 5)} messages)`,
  () =>
    `[PLAYWRIGHT] ✓ Malware scan — uploaded file flagged correctly → quarantine PASS`,
  () =>
    `[PLAYWRIGHT] ✓ Encryption/decryption flow → data integrity checksum MATCH`,
  () =>
    `[POSTMAN] ✓ POST /api/v1/datasets → 201 Created (${Math.floor(Math.random() * 200 + 50)}ms)`,
  () =>
    `[POSTMAN] ✓ GET /api/v1/marketplace/listings → 200 OK, schema validated`,
  () =>
    `[POSTMAN] ✓ DELETE /api/v1/sessions/:id → 204 No Content`,
  () =>
    `[POSTMAN] ✓ POST /api/v1/payments/stripe → charge.created → 200 OK`,
  () =>
    `[JMETER] ✓ Load test — 500 concurrent users → avg response: ${Math.floor(Math.random() * 100 + 120)}ms`,
  () =>
    `[JMETER] ✓ Throughput: ${Math.floor(Math.random() * 500 + 1800)} RPS — within SLA`,
  () =>
    `[JMETER] ✓ P99 latency: ${Math.floor(Math.random() * 80 + 140)}ms — threshold: 500ms PASS`,
  () =>
    `[MANUAL] ✓ Desktop compatibility — macOS Sonoma → all UI elements render correctly`,
  () =>
    `[MANUAL] ✓ Desktop compatibility — Windows 11 → file upload dialog functional`,
  () =>
    `[MANUAL] ✓ Desktop compatibility — Ubuntu 22.04 → no layout regressions`,
  () =>
    `[MANUAL] ✓ Mobile web — iOS Safari → responsive layout validated`,
  () =>
    `[MANUAL] ✓ Usability — admin panel navigation → all flows accessible`,
  () =>
    `[SYSTEM] ℹ Suite health: ${Math.floor(Math.random() * 5 + 93)}% | Active workers: ${Math.floor(Math.random() * 4 + 2)}`,
];

const LOG_LEVELS = ["info", "warn", "error", "success", "debug"] as const;
type LogLevel = (typeof LOG_LEVELS)[number];

const LOG_LEVEL_PREFIXES: Record<LogLevel, string> = {
  info: "[INFO]",
  warn: "[WARN]",
  error: "[ERROR]",
  success: "[PASS]",
  debug: "[DEBUG]",
};

function getLogLevel(line: string): LogLevel {
  if (line.includes("✓") || line.includes("PASS") || line.includes("MATCH") || line.includes("APPROVED")) return "success";
  if (line.includes("WARN") || line.includes("warn")) return "warn";
  if (line.includes("ERROR") || line.includes("error") || line.includes("FAIL")) return "error";
  if (line.includes("[SYSTEM]") || line.includes("ℹ")) return "info";
  return "debug";
}

function getLogColor(level: LogLevel): string {
  switch (level) {
    case "success": return "text-emerald-400";
    case "warn": return "text-amber-400";
    case "error": return "text-red-400";
    case "info": return "text-cyan-400";
    case "debug": return "text-zinc-500";
    default: return "text-zinc-400";
  }
}

function getStageStatusIcon(status: StageStatus) {
  switch (status) {
    case "passed": return <CheckCircle className="w-4 h-4 text-emerald-400" />;
    case "running": return <Loader className="w-4 h-4 text-amber-400 animate-spin" />;
    case "failed": return <XCircle className="w-4 h-4 text-red-400" />;
    default: return <Circle className="w-4 h-4 text-zinc-600" />;
  }
}

function getStageStatusClasses(status: StageStatus): string {
  switch (status) {
    case "passed": return "border-emerald-500/50 bg-emerald-500/10 text-emerald-300";
    case "running": return "border-amber-500/50 bg-amber-500/10 text-amber-300";
    case "failed": return "border-red-500/50 bg-red-500/10 text-red-300";
    default: return "border-zinc-700/50 bg-zinc-800/30 text-zinc-500";
  }
}

function getToolAccentClasses(color: string) {
  switch (color) {
    case "emerald": return { bar: "bg-emerald-500", glow: "shadow-emerald-500/20", border: "border-emerald-500/20", text: "text-emerald-400" };
    case "cyan": return { bar: "bg-cyan-500", glow: "shadow-cyan-500/20", border: "border-cyan-500/20", text: "text-cyan-400" };
    case "amber": return { bar: "bg-amber-500", glow: "shadow-amber-500/20", border: "border-amber-500/20", text: "text-amber-400" };
    case "violet": return { bar: "bg-violet-500", glow: "shadow-violet-500/20", border: "border-violet-500/20", text: "text-violet-400" };
    default: return { bar: "bg-zinc-500", glow: "", border: "border-zinc-700", text: "text-zinc-400" };
  }
}

function getBadgeClasses(color: string): string {
  switch (color) {
    case "emerald": return "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30";
    case "cyan": return "bg-cyan-500/15 text-cyan-400 border border-cyan-500/30";
    case "amber": return "bg-amber-500/15 text-amber-400 border border-amber-500/30";
    case "violet": return "bg-violet-500/15 text-violet-400 border border-violet-500/30";
    default: return "bg-zinc-800 text-zinc-400 border border-zinc-700";
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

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

  const [stageStatuses, setStageStatuses] = useState<Record<StageId, StageStatus>>({
    lint: "pending",
    unit: "pending",
    mutation: "pending",
    api: "pending",
    e2e: "pending",
    security: "pending",
  });

  const terminalRef = useRef<HTMLDivElement>(null);
  const runIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stageTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentStageRef = useRef(0);
  const isRunningRef = useRef(false);

  // Auto-scroll terminal
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminalLogs]);

  const stopRun = useCallback(() => {
    isRunningRef.current = false;
    if (runIntervalRef.current) clearInterval(runIntervalRef.current);
    if (stageTimeoutRef.current) clearTimeout(stageTimeoutRef.current);
    setActiveTestRun("idle");
  }, [setActiveTestRun]);

  const runNextStage = useCallback(
    (stageIndex: number) => {
      if (!isRunningRef.current || stageIndex >= PIPELINE_STAGES.length) {
        if (isRunningRef.current) {
          setActiveTestRun("passed");
          streamTerminalLog(
            `[SYSTEM] ✓ All pipeline stages complete — suite PASSED (${passedCount + failedCount} assertions)`
          );
          isRunningRef.current = false;
        }
        return;
      }

      const stage = PIPELINE_STAGES[stageIndex];
      setStageStatuses((prev) => ({ ...prev, [stage.id]: "running" }));
      streamTerminalLog(`[PIPELINE] ▶ Stage: ${stage.label} — starting`);

      stageTimeoutRef.current = setTimeout(() => {
        if (!isRunningRef.current) return;
        const passed = Math.random() > 0.08;
        setStageStatuses((prev) => ({
          ...prev,
          [stage.id]: passed ? "passed" : "failed",
        }));
        if (passed) {
          incrementPassed();
          streamTerminalLog(`[PIPELINE] ✓ Stage: ${stage.label} — PASSED`);
          runNextStage(stageIndex + 1);
        } else {
          incrementFailed();
          streamTerminalLog(`[PIPELINE] ✗ Stage: ${stage.label} — FAILED`);
          setActiveTestRun("failed");
          isRunningRef.current = false;
        }
      }, stage.duration);
    },
    [incrementFailed, incrementPassed, passedCount, failedCount, setActiveTestRun, streamTerminalLog]
  );

  const startRun = useCallback(() => {
    resetCounts();
    clearLogs();
    currentStageRef.current = 0;
    isRunningRef.current = true;

    setStageStatuses({
      lint: "pending",
      unit: "pending",
      mutation: "pending",
      api: "pending",
      e2e: "pending",
      security: "pending",
    });

    setActiveTestRun("running");
    streamTerminalLog(`[SYSTEM] ▶ Automation suite initiated — ${CANDIDATE_NAME} QE Command Center`);
    streamTerminalLog(`[SYSTEM] ℹ Target: Veridat Data Marketplace — https://veridat-demo.daticsai.com`);

    // Stream log lines periodically
    runIntervalRef.current = setInterval(() => {
      if (!isRunningRef.current) {
        if (runIntervalRef.current) clearInterval(runIntervalRef.current);
        return;
      }
      const template = LOG_TEMPLATES[Math.floor(Math.random() * LOG_TEMPLATES.length)];
      streamTerminalLog(template());
    }, 600);

    runNextStage(0);
  }, [clearLogs, resetCounts, runNextStage, setActiveTestRun, streamTerminalLog]);

  const handleReset = useCallback(() => {
    stopRun();
    resetCounts();
    clearLogs();
    setStageStatuses({
      lint: "pending",
      unit: "pending",
      mutation: "pending",
      api: "pending",
      e2e: "pending",
      security: "pending",
    });
  }, [stopRun, resetCounts, clearLogs]);

  useEffect(() => {
    return () => {
      isRunningRef.current = false;
      if (runIntervalRef.current) clearInterval(runIntervalRef.current);
      if (stageTimeoutRef.current) clearTimeout(stageTimeoutRef.current);
    };
  }, []);

  const isRunning = activeTestRun === "running";
  const total = passedCount + failedCount;
  const passRate = total > 0 ? Math.round((passedCount / total) * 100) : 0;

  return (
    <div className="min-h-screen">
      {/* ── Page Header ─────────────────────────────────────────────────── */}
      <motion.section
        initial="hidden"
        animate="visible"
        variants={staggerContainer}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-8"
      >
        <motion.div variants={fadeInUp} className="mb-2">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono tracking-widest uppercase">
            <Activity className="w-3 h-3" />
            Automation Suite
          </span>
        </motion.div>
        <motion.h1
          variants={fadeInUp}
          className="text-3xl sm:text-4xl lg:text-5xl font-bold text-zinc-100 mt-3 mb-4 leading-tight"
        >
          High-Throughput{" "}
          <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
            Test Automation
          </span>
        </motion.h1>
        <motion.p
          variants={fadeInUp}
          className="text-zinc-400 text-base leading-relaxed max-w-2xl"
        >
          Live automation pipeline for the Veridat Data Marketplace — streaming Playwright E2E
          assertions, Postman API validations, and JMeter performance results in real time. Run the
          suite to watch each stage execute.
        </motion.p>
      </motion.section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 space-y-10">

        {/* ── Stats Row ───────────────────────────────────────────────────── */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="grid grid-cols-2 sm:grid-cols-4 gap-4"
        >
          {[
            { label: "Passed", value: passedCount, color: "emerald", icon: <CheckCircle className="w-4 h-4" /> },
            { label: "Failed", value: failedCount, color: "red", icon: <XCircle className="w-4 h-4" /> },
            { label: "Pass Rate", value: `${passRate}%`, color: "cyan", icon: <Activity className="w-4 h-4" /> },
            { label: "Status", value: activeTestRun.toUpperCase(), color: isRunning ? "amber" : activeTestRun === "passed" ? "emerald" : activeTestRun === "failed" ? "red" : "zinc", icon: <Zap className="w-4 h-4" /> },
          ].map((stat) => (
            <motion.div
              key={stat.label}
              variants={scaleIn}
              className="rounded-xl border border-zinc-800/60 bg-zinc-900/50 backdrop-blur-sm p-4 flex flex-col gap-1"
            >
              <div className={`flex items-center gap-2 text-xs font-mono uppercase tracking-wider ${
                stat.color === "emerald" ? "text-emerald-400" :
                stat.color === "red" ? "text-red-400" :
                stat.color === "cyan" ? "text-cyan-400" :
                stat.color === "amber" ? "text-amber-400" : "text-zinc-500"
              }`}>
                {stat.icon}
                {stat.label}
              </div>
              <div className="text-2xl font-bold text-zinc-100 font-mono">{stat.value}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* ── Pipeline Stages Bar ─────────────────────────────────────────── */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="rounded-xl border border-zinc-800/60 bg-zinc-900/40 backdrop-blur-sm p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-zinc-300 font-mono uppercase tracking-wider flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-emerald-400" />
              Pipeline Stages
            </h2>
            {isRunning && (
              <span className="flex items-center gap-1.5 text-xs text-amber-400 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                RUNNING
              </span>
            )}
          </div>

          {/* Scrollable stage pills */}
          <div className="overflow-x-auto pb-2">
            <div className="flex items-center gap-0 min-w-max">
              {PIPELINE_STAGES.map((stage, idx) => {
                const status = stageStatuses[stage.id];
                return (
                  <div key={stage.id} className="flex items-center">
                    <div
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-mono font-medium transition-all duration-300 ${
                        getStageStatusClasses(status)
                      }`}
                    >
                      {getStageStatusIcon(status)}
                      <span>{stage.label}</span>
                    </div>
                    {idx < PIPELINE_STAGES.length - 1 && (
                      <div className="w-6 h-px bg-zinc-700 mx-1 flex-shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* ── Control Buttons ─────────────────────────────────────────────── */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="flex flex-wrap items-center gap-3"
        >
          {/* Play */}
          <button
            onClick={startRun}
            disabled={isRunning}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-black font-semibold text-sm transition-all duration-200 shadow-lg shadow-emerald-500/20"
          >
            <Play className="w-4 h-4" />
            Run Suite
          </button>

          {/* Stop */}
          <button
            onClick={stopRun}
            disabled={!isRunning}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg border border-red-500/40 text-red-400 hover:bg-red-500/10 disabled:opacity-40 disabled:cursor-not-allowed text-sm font-medium transition-all duration-200"
          >
            <Square className="w-4 h-4" />
            Stop
          </button>

          {/* Reset */}
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg border border-zinc-700 text-zinc-400 hover:text-zinc-200 hover:border-zinc-600 text-sm font-medium transition-all duration-200"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>

          {activeTestRun === "passed" && (
            <span className="flex items-center gap-2 text-sm text-emerald-400 font-mono">
              <CheckCircle className="w-4 h-4" />
              Suite passed — all stages green
            </span>
          )}
          {activeTestRun === "failed" && (
            <span className="flex items-center gap-2 text-sm text-red-400 font-mono">
              <XCircle className="w-4 h-4" />
              Stage failed — check terminal
            </span>
          )}
        </motion.div>

        {/* ── Automation Tools Cards ──────────────────────────────────────── */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
        >
          {AUTOMATION_TOOLS.map((tool) => {
            const accent = getToolAccentClasses(tool.color);
            return (
              <motion.div
                key={tool.name}
                variants={scaleIn}
                whileHover={{ y: -4, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 100, damping: 15 }}
                className={`rounded-xl border ${accent.border} bg-zinc-900/50 backdrop-blur-sm p-6 flex flex-col gap-4 cursor-default hover:bg-zinc-900/70 transition-colors duration-200`}
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-lg font-semibold text-zinc-100">{tool.name}</div>
                    <div className="text-xs text-zinc-500 mt-0.5">{tool.category}</div>
                  </div>
                  <span className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-mono font-medium ${getBadgeClasses(tool.color)}`}>
                    {tool.badge}
                  </span>
                </div>

                {/* Progress bar */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs text-zinc-500 font-mono">Proficiency</span>
                    <span className={`text-xs font-mono font-semibold ${accent.text}`}>{tool.level}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${tool.level}%` }}
                      transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
                      className={`h-full rounded-full ${accent.bar}`}
                    />
                  </div>
                </div>

                {/* Description */}
                <p className="text-sm text-zinc-400 leading-relaxed flex-1">{tool.description}</p>
              </motion.div>
            );
          })}
        </motion.div>

        {/* ── Terminal Section ────────────────────────────────────────────── */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="rounded-xl border border-zinc-800/60 overflow-hidden"
        >
          {/* Terminal header bar */}
          <div className="flex items-center justify-between px-4 py-3 bg-zinc-900/80 border-b border-zinc-800/60">
            <div className="flex items-center gap-2">
              {/* Traffic-light dots */}
              <span className="w-3 h-3 rounded-full bg-red-500/80" />
              <span className="w-3 h-3 rounded-full bg-amber-500/80" />
              <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
            </div>
            <span className="font-mono text-xs text-zinc-500 tracking-widest uppercase">
              AUTOMATION TERMINAL
            </span>
            <div className="flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5 text-zinc-600" />
              <span className="font-mono text-xs text-zinc-600">
                {terminalLogs.length} lines
              </span>
            </div>
          </div>

          {/* Terminal body */}
          <div
            ref={terminalRef}
            className="bg-[#030303] p-4 font-mono text-xs leading-relaxed h-80 overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent"
          >
            {terminalLogs.length === 0 ? (
              <div className="text-zinc-600 italic">
                $ Waiting for suite to start — press{" "}
                <span className="text-emerald-400 not-italic">Run Suite</span> to begin...
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {terminalLogs.map((line, idx) => {
                  const level = getLogLevel(line);
                  const colorClass = getLogColor(level);
                  const isLast = idx === terminalLogs.length - 1;
                  return (
                    <motion.div
                      key={`log-${idx}`}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className={`${colorClass} whitespace-pre-wrap break-all`}
                    >
                      <span className="text-zinc-600 select-none mr-2">
                        {String(idx + 1).padStart(3, "0")}
                      </span>
                      {line}
                      {isLast && isRunning && (
                        <span className="inline-block w-2 h-3.5 bg-emerald-400 ml-1 animate-pulse align-middle" />
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
            {/* Blinking cursor when idle */}
            {!isRunning && terminalLogs.length === 0 && (
              <span className="inline-block w-2 h-3.5 bg-zinc-500 ml-0.5 animate-pulse align-middle" />
            )}
          </div>
        </motion.div>

        {/* ── Veridat Project Context ─────────────────────────────────────── */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="rounded-xl border border-zinc-800/60 bg-zinc-900/30 p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <Shield className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-zinc-300 font-mono uppercase tracking-wider">
              Key Project — Veridat Data Marketplace
            </h2>
            <a
              href="https://veridat-demo.daticsai.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto text-xs text-cyan-400 hover:text-cyan-300 font-mono underline underline-offset-2 transition-colors"
            >
              veridat-demo.daticsai.com ↗
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { label: "Modules Tested", value: "Web · Desktop · Admin Panel", color: "emerald" },
              { label: "Payment & KYC", value: "Stripe · Seller/Buyer Onboarding", color: "cyan" },
              { label: "Security", value: "OTP · RBAC · Session Handling", color: "amber" },
              { label: "File Operations", value: "Upload · Cloud Import · Malware Scan", color: "violet" },
              { label: "Real-time", value: "Chat · Notifications · Email", color: "rose" },
              { label: "Issue Tracking", value: "ClickUp — Full Lifecycle", color: "sky" },
            ].map((item) => (
              <div
                key={item.label}
                className="flex flex-col gap-1 p-3 rounded-lg bg-zinc-900/60 border border-zinc-800/40"
              >
                <span className="text-xs text-zinc-500 font-mono uppercase tracking-wider">{item.label}</span>
                <span className="text-sm text-zinc-200 font-medium">{item.value}</span>
              </div>
            ))}
          </div>
        </motion.div>

      </div>
    </div>
  );
}
