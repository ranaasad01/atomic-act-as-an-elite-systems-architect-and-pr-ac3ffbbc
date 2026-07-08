"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { Activity, AlertTriangle, CheckCircle, XCircle, Zap, Shield, Clock, Terminal, Play, Square, RotateCcw, Wifi, Cpu, Database, GitBranch, Lock, ChevronRight, AlertCircle, Eye, FileText, CreditCard, UserCheck, Key, ArrowRight, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { fadeInUp, fadeIn, staggerContainer, scaleIn } from "@/lib/motion";
import { CANDIDATE_NAME, CANDIDATE_COMPANY } from "@/lib/data";

import { create } from "zustand";

// ─── Types ───────────────────────────────────────────────────────────────────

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

// ─── Initial pipeline stages ─────────────────────────────────────────────────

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
    label: "API Integration",
    description: "Postman API validation for Veridat endpoints — request/response, data integrity, error handling",
    status: "running",
    duration: 0,
    faultInjected: false,
  },
  {
    id: "e2e",
    label: "E2E Playwright",
    description: "Playwright automation for critical Veridat flows — file uploads, KYC, Stripe payments, chat",
    status: "idle",
    duration: 0,
    faultInjected: false,
  },
  {
    id: "security",
    label: "Security & Auth",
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
    const timestamp = `${now.getHours().toString().padStart(2, "0")}:${now
      .getMinutes()
      .toString()
      .padStart(2, "0")}:${now.getSeconds().toString().padStart(2, "0")}`;
    const event: FaultEvent = { id, timestamp, type, severity, message: msg, delta };
    set((s) => ({
      systemHealth: Math.max(0, Math.min(100, s.systemHealth + delta)),
      faultLog: [event, ...s.faultLog].slice(0, 50),
      failedCount: delta < 0 ? s.failedCount + 1 : s.failedCount,
      isChaosActive: delta < 0 ? true : s.isChaosActive,
    }));
  },

  triggerChaosEvent: () => {
    const { packetLoss, jitterMs, cpuStarvation, injectFault } = get();
    const events: Array<{ condition: boolean; type: string; severity: FaultEvent["severity"]; msg: string; delta: number }> = [
      {
        condition: packetLoss > 0,
        type: "Network",
        severity: packetLoss > 50 ? "critical" : packetLoss > 20 ? "high" : "medium",
        msg: `Packet loss ${packetLoss}% — network degradation injected`,
        delta: -(packetLoss * 0.4),
      },
      {
        condition: jitterMs > 0,
        type: "Latency",
        severity: jitterMs > 500 ? "critical" : jitterMs > 200 ? "high" : "low",
        msg: `Jitter ${jitterMs}ms — P99 latency spike injected`,
        delta: -(jitterMs * 0.05),
      },
      {
        condition: cpuStarvation > 0,
        type: "CPU",
        severity: cpuStarvation > 70 ? "critical" : cpuStarvation > 40 ? "high" : "medium",
        msg: `CPU starvation ${cpuStarvation}% — process scheduling disrupted`,
        delta: -(cpuStarvation * 0.3),
      },
    ];
    events.forEach((e) => {
      if (e.condition) injectFault(e.type, e.severity, e.msg, e.delta);
    });
    if (!events.some((e) => e.condition)) {
      injectFault("Random", "medium", "Random chaos event triggered — system instability injected", -8);
    }
  },

  resetChaos: () =>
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
    }),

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

// ─── Helper components ────────────────────────────────────────────────────────

const STAGE_ICONS: Record<string, React.ReactNode> = {
  lint: <Eye className="w-4 h-4" />,
  unit: <CheckCircle className="w-4 h-4" />,
  mutation: <GitBranch className="w-4 h-4" />,
  api: <Wifi className="w-4 h-4" />,
  e2e: <Activity className="w-4 h-4" />,
  security: <Lock className="w-4 h-4" />,
};

function statusColor(status: PipelineStage["status"]) {
  switch (status) {
    case "passed":
      return "text-emerald-400 bg-emerald-500/10 border-emerald-500/30";
    case "running":
      return "text-amber-400 bg-amber-500/10 border-amber-500/30";
    case "failed":
      return "text-red-400 bg-red-500/10 border-red-500/30";
    case "blocked":
      return "text-red-400 bg-red-500/10 border-red-500/30";
    default:
      return "text-zinc-500 bg-zinc-800/40 border-zinc-700/30";
  }
}

function statusDot(status: PipelineStage["status"]) {
  switch (status) {
    case "passed":
      return "bg-emerald-400";
    case "running":
      return "bg-amber-400 animate-pulse";
    case "failed":
    case "blocked":
      return "bg-red-400";
    default:
      return "bg-zinc-600";
  }
}

function statusLabel(status: PipelineStage["status"]) {
  switch (status) {
    case "passed":
      return "PASSED";
    case "running":
      return "RUNNING";
    case "failed":
      return "FAILED";
    case "blocked":
      return "BLOCKED";
    default:
      return "IDLE";
  }
}

function severityBadge(severity: FaultEvent["severity"]) {
  switch (severity) {
    case "critical":
      return "bg-red-500/20 text-red-400 border border-red-500/30";
    case "high":
      return "bg-orange-500/20 text-orange-400 border border-orange-500/30";
    case "medium":
      return "bg-amber-500/20 text-amber-400 border border-amber-500/30";
    default:
      return "bg-zinc-700/40 text-zinc-400 border border-zinc-600/30";
  }
}

// ─── Pipeline Stage Card ──────────────────────────────────────────────────────

function StageCard({ stage, index }: { stage: PipelineStage; index: number }) {
  const isRunning = stage.status === "running";
  return (
    <motion.div
      variants={scaleIn}
      className={`relative flex flex-col gap-2 rounded-xl border p-4 bg-zinc-900/60 backdrop-blur-sm transition-all duration-300 ${
        isRunning ? "border-amber-500/40 shadow-[0_0_16px_rgba(245,158,11,0.12)]" : "border-zinc-800/60"
      }`}
    >
      {/* Stage number */}
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px] font-mono text-zinc-600 tracking-widest">STAGE {index + 1}</span>
        {stage.duration > 0 && (
          <span className="text-[10px] font-mono text-zinc-500">{stage.duration}s</span>
        )}
      </div>

      {/* Icon + Label */}
      <div className="flex items-center gap-2">
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
            isRunning
              ? "bg-amber-500/15 border-amber-500/40 text-amber-400"
              : stage.status === "passed"
              ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-400"
              : stage.status === "failed" || stage.status === "blocked"
              ? "bg-red-500/15 border-red-500/40 text-red-400"
              : "bg-zinc-800/60 border-zinc-700/40 text-zinc-500"
          }`}
        >
          {STAGE_ICONS[stage.id]}
        </div>
        <div>
          <div className="text-sm font-semibold text-zinc-100 leading-tight">{stage.label}</div>
        </div>
      </div>

      {/* Description */}
      <p className="text-[11px] text-zinc-500 leading-relaxed line-clamp-2">{stage.description}</p>

      {/* Status badge */}
      <div className="flex items-center gap-1.5 mt-1">
        <span className={`w-1.5 h-1.5 rounded-full ${statusDot(stage.status)}`} />
        <span
          className={`text-[10px] font-mono font-semibold tracking-widest px-2 py-0.5 rounded-full border ${
            statusColor(stage.status)
          }`}
        >
          {statusLabel(stage.status)}
        </span>
      </div>

      {/* Running pulse overlay */}
      {isRunning && (
        <motion.div
          className="absolute inset-0 rounded-xl border border-amber-500/20 pointer-events-none"
          animate={{ opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
    </motion.div>
  );
}

// ─── Chaos Slider ─────────────────────────────────────────────────────────────

function ChaosSlider({
  label,
  value,
  min,
  max,
  unit,
  onChange,
  impactMultiplier,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  onChange: (v: number) => void;
  impactMultiplier: number;
}) {
  const impact = Math.round(value * impactMultiplier);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-zinc-300">{label}</span>
        <div className="flex items-center gap-2">
          <span className="text-sm font-mono font-bold text-zinc-100">
            {value}
            {unit}
          </span>
          {impact > 0 && (
            <span className="text-xs font-mono text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded-full">
              −{impact}% health
            </span>
          )}
        </div>
      </div>
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full h-2 rounded-full appearance-none cursor-pointer"
          style={{
            background: `linear-gradient(to right, #10b981 0%, #10b981 ${((value - min) / (max - min)) * 100}%, #27272a ${((value - min) / (max - min)) * 100}%, #27272a 100%)`,
          }}
        />
      </div>
      <div className="flex justify-between text-[10px] font-mono text-zinc-600">
        <span>
          {min}
          {unit}
        </span>
        <span>
          {max}
          {unit}
        </span>
      </div>
    </div>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  unit,
  icon,
  color,
  sub,
}: {
  label: string;
  value: number | string;
  unit?: string;
  icon: React.ReactNode;
  color: "emerald" | "cyan" | "amber" | "red";
  sub?: string;
}) {
  const colorMap = {
    emerald: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    cyan: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
    amber: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    red: "text-red-400 bg-red-500/10 border-red-500/20",
  };
  const iconMap = {
    emerald: "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
    cyan: "bg-cyan-500/15 border-cyan-500/30 text-cyan-400",
    amber: "bg-amber-500/15 border-amber-500/30 text-amber-400",
    red: "bg-red-500/15 border-red-500/30 text-red-400",
  };
  return (
    <div
      className={`rounded-xl border p-4 bg-zinc-900/60 backdrop-blur-sm flex flex-col gap-2 ${
        colorMap[color]
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono text-zinc-500 tracking-wider uppercase">{label}</span>
        <div className={`w-7 h-7 rounded-lg border flex items-center justify-center ${iconMap[color]}`}>
          {icon}
        </div>
      </div>
      <div className="flex items-end gap-1">
        <span className="text-2xl font-bold font-mono text-zinc-100">{value}</span>
        {unit && <span className="text-sm font-mono text-zinc-500 mb-0.5">{unit}</span>}
      </div>
      {sub && <span className="text-[11px] text-zinc-600">{sub}</span>}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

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
    triggerChaosEvent,
    resetChaos,
    tickPipeline,
  } = useChaosStore();

  // Tick pipeline every second
  useEffect(() => {
    const interval = setInterval(tickPipeline, 1000);
    return () => clearInterval(interval);
  }, [tickPipeline]);

  // Compute pipeline progress
  const passedStages = pipelineStages.filter((s) => s.status === "passed").length;
  const totalStages = pipelineStages.length;
  const progressPct = Math.round((passedStages / totalStages) * 100);

  // Health color
  const healthColor =
    systemHealth >= 80 ? "emerald" : systemHealth >= 50 ? "amber" : "red";

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ── PAGE HEADER ─────────────────────────────────────────────────── */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="pt-24 pb-8"
        >
          {/* Section label */}
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-4">
            <span className="text-[10px] font-mono tracking-[0.25em] text-emerald-400 uppercase">
              PIPELINE GATE
            </span>
            <div className="h-px flex-1 max-w-[60px] bg-emerald-500/30" />
            {/* Chaos state badge */}
            {isChaosActive ? (
              <motion.span
                animate={{ opacity: [1, 0.5, 1] }}
                transition={{ duration: 1.2, repeat: Infinity }}
                className="flex items-center gap-1.5 text-[10px] font-mono font-bold tracking-widest text-red-400 bg-red-500/10 border border-red-500/30 px-3 py-1 rounded-full"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                CHAOS ACTIVE
              </motion.span>
            ) : (
              <span className="flex items-center gap-1.5 text-[10px] font-mono tracking-widest text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                NOMINAL
              </span>
            )}
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            className="text-3xl sm:text-4xl lg:text-5xl font-bold text-zinc-100 mb-3 leading-tight"
          >
            Chaos Engineering &{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
              Pipeline Gate
            </span>
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="text-zinc-400 text-base leading-relaxed max-w-2xl"
          >
            Simulate real-world failure scenarios and observe how the automated quality gate responds.
            Adjust chaos parameters, trigger fault injection, and monitor system health in real time
            across the Veridat testing pipeline.
          </motion.p>
        </motion.div>

        {/* ── METRICS PANEL ───────────────────────────────────────────────── */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-10"
        >
          <motion.div variants={scaleIn}>
            <StatCard
              label="System Health"
              value={Math.round(systemHealth)}
              unit="%"
              icon={<Shield className="w-3.5 h-3.5" />}
              color={healthColor as "emerald" | "amber" | "red"}
              sub={systemHealth >= 80 ? "All systems nominal" : systemHealth >= 50 ? "Degraded" : "Critical"}
            />
          </motion.div>
          <motion.div variants={scaleIn}>
            <StatCard
              label="P99 Latency"
              value={Math.round(p99Latency)}
              unit="ms"
              icon={<Clock className="w-3.5 h-3.5" />}
              color={p99Latency > 500 ? "red" : p99Latency > 300 ? "amber" : "cyan"}
              sub="API gateway avg"
            />
          </motion.div>
          <motion.div variants={scaleIn}>
            <StatCard
              label="Tests Passed"
              value={passedCount}
              icon={<CheckCircle className="w-3.5 h-3.5" />}
              color="emerald"
              sub="Cumulative run total"
            />
          </motion.div>
          <motion.div variants={scaleIn}>
            <StatCard
              label="Tests Failed"
              value={failedCount}
              icon={<XCircle className="w-3.5 h-3.5" />}
              color={failedCount > 50 ? "red" : "amber"}
              sub="Requires investigation"
            />
          </motion.div>
        </motion.div>

        {/* ── PIPELINE STAGES ─────────────────────────────────────────────── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
          className="mb-10"
        >
          {/* Section heading */}
          <motion.div variants={fadeInUp} className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                <GitBranch className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-zinc-100">Automated Pipeline Gate</h2>
                <p className="text-xs text-zinc-500">Lint → Unit → Regression → API → E2E → Security</p>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-xs font-mono text-zinc-500">{passedStages}/{totalStages} stages</span>
              <span className="text-sm font-bold font-mono text-emerald-400">{progressPct}%</span>
            </div>
          </motion.div>

          {/* Progress bar */}
          <motion.div variants={fadeInUp} className="mb-5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-mono text-zinc-500">Pipeline Progress</span>
              <span className="text-[11px] font-mono text-emerald-400">{progressPct}% complete</span>
            </div>
            <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            </div>
          </motion.div>

          {/* Stage cards grid — vertical on mobile, horizontal on lg */}
          <div className="flex flex-col lg:flex-row gap-3">
            {pipelineStages.map((stage, i) => (
              <div key={stage.id} className="flex flex-col lg:flex-row items-stretch lg:items-start flex-1 gap-3">
                <div className="flex-1">
                  <StageCard stage={stage} index={i} />
                </div>
                {/* Arrow connector — hidden on mobile, shown on lg */}
                {i < pipelineStages.length - 1 && (
                  <div className="hidden lg:flex items-center justify-center w-6 flex-shrink-0 mt-8">
                    <ChevronRight className="w-4 h-4 text-zinc-600" />
                  </div>
                )}
                {/* Vertical connector on mobile */}
                {i < pipelineStages.length - 1 && (
                  <div className="flex lg:hidden items-center justify-center h-4">
                    <div className="w-px h-full bg-zinc-700" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </motion.section>

        {/* ── MAIN CONTENT: CHAOS PANEL + FAULT LOG ───────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
          {/* ── CHAOS CONTROL PANEL ─────────────────────────────────────── */}
          <motion.section
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
            variants={staggerContainer}
            className="rounded-2xl border border-zinc-800/60 bg-zinc-900/50 backdrop-blur-sm p-6"
          >
            {/* Heading */}
            <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-6">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
              </div>
              <div>
                <h2 className="text-base font-bold text-zinc-100">Chaos Control Panel</h2>
                <p className="text-xs text-zinc-500">Inject faults and observe system degradation</p>
              </div>
            </motion.div>

            {/* Sliders */}
            <motion.div variants={staggerContainer} className="flex flex-col gap-6 mb-6">
              <motion.div variants={fadeInUp}>
                <ChaosSlider
                  label="Packet Loss"
                  value={packetLoss}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={setPacketLoss}
                  impactMultiplier={0.4}
                />
              </motion.div>
              <motion.div variants={fadeInUp}>
                <ChaosSlider
                  label="Network Jitter"
                  value={jitterMs}
                  min={0}
                  max={1000}
                  unit="ms"
                  onChange={setJitterMs}
                  impactMultiplier={0.05}
                />
              </motion.div>
              <motion.div variants={fadeInUp}>
                <ChaosSlider
                  label="CPU Starvation"
                  value={cpuStarvation}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={setCpuStarvation}
                  impactMultiplier={0.3}
                />
              </motion.div>
            </motion.div>

            {/* Total impact preview */}
            {(packetLoss > 0 || jitterMs > 0 || cpuStarvation > 0) && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-5 p-3 rounded-xl bg-red-500/8 border border-red-500/20"
              >
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                  <span className="text-sm text-red-400 font-medium">
                    Estimated Health Impact:{" "}
                    <span className="font-bold font-mono">
                      −
                      {Math.round(
                        packetLoss * 0.4 + jitterMs * 0.05 + cpuStarvation * 0.3
                      )}
                      %
                    </span>
                  </span>
                </div>
              </motion.div>
            )}

            {/* Action buttons */}
            <div className="flex gap-3">
              <button
                onClick={triggerChaosEvent}
                className="flex-1 flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-black font-bold text-sm py-2.5 px-4 rounded-xl transition-all duration-200 shadow-[0_0_16px_rgba(245,158,11,0.25)] hover:shadow-[0_0_24px_rgba(245,158,11,0.4)]"
              >
                <Zap className="w-4 h-4" />
                TRIGGER CHAOS
              </button>
              <button
                onClick={resetChaos}
                className="flex items-center justify-center gap-2 border border-zinc-700 hover:border-zinc-500 text-zinc-400 hover:text-zinc-200 text-sm py-2.5 px-4 rounded-xl transition-all duration-200"
              >
                <RotateCcw className="w-4 h-4" />
                RESET
              </button>
            </div>
          </motion.section>

          {/* ── CHAOS EVENT LOG ─────────────────────────────────────────── */}
          <motion.section
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
            variants={staggerContainer}
            className="rounded-2xl border border-zinc-800/60 bg-zinc-900/50 backdrop-blur-sm p-6 flex flex-col"
          >
            {/* Heading */}
            <motion.div variants={fadeInUp} className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-zinc-800 border border-zinc-700/60 flex items-center justify-center">
                  <Terminal className="w-4 h-4 text-zinc-400" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-zinc-100">Chaos Event Log</h2>
                  <p className="text-xs text-zinc-500">{faultLog.length} events recorded</p>
                </div>
              </div>
              {faultLog.length > 0 && (
                <span className="text-[10px] font-mono text-zinc-600">Latest first</span>
              )}
            </motion.div>

            {/* Log list */}
            <div className="flex-1 overflow-y-auto max-h-72 flex flex-col gap-2 pr-1 scrollbar-thin">
              <AnimatePresence initial={false}>
                {faultLog.length === 0 ? (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-12 text-center"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-zinc-800/60 border border-zinc-700/40 flex items-center justify-center mb-3">
                      <Shield className="w-5 h-5 text-zinc-600" />
                    </div>
                    <p className="text-sm text-zinc-600">No chaos events yet</p>
                    <p className="text-xs text-zinc-700 mt-1">Adjust sliders and trigger chaos to begin</p>
                  </motion.div>
                ) : (
                  faultLog.map((event) => (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 12 }}
                      transition={{ duration: 0.25 }}
                      className="flex items-start gap-3 p-3 rounded-xl bg-zinc-800/40 border border-zinc-700/30"
                    >
                      {/* Severity dot */}
                      <span
                        className={`mt-0.5 w-2 h-2 rounded-full flex-shrink-0 ${
                          event.severity === "critical"
                            ? "bg-red-400"
                            : event.severity === "high"
                            ? "bg-orange-400"
                            : event.severity === "medium"
                            ? "bg-amber-400"
                            : "bg-zinc-500"
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                          <span className="text-[10px] font-mono text-zinc-500">{event.timestamp}</span>
                          <span
                            className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full ${
                              severityBadge(event.severity)
                            }`}
                          >
                            {event.severity.toUpperCase()}
                          </span>
                          <span className="text-[10px] font-mono text-zinc-600">{event.type}</span>
                        </div>
                        <p className="text-xs text-zinc-300 leading-relaxed">{event.message}</p>
                        {event.delta < 0 && (
                          <span className="text-[10px] font-mono text-red-400">
                            Health: {event.delta.toFixed(1)}%
                          </span>
                        )}
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </motion.section>
        </div>

        {/* ── PIPELINE STAGE DETAIL TABLE ──────────────────────────────────── */}
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-40px" }}
          variants={staggerContainer}
          className="mb-16"
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center">
              <FileText className="w-4 h-4 text-cyan-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-100">Stage Detail</h2>
              <p className="text-xs text-zinc-500">Full description and status for each pipeline gate</p>
            </div>
          </motion.div>

          <motion.div variants={staggerContainer} className="flex flex-col gap-3">
            {pipelineStages.map((stage, i) => (
              <motion.div
                key={stage.id}
                variants={fadeInUp}
                className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl border border-zinc-800/60 bg-zinc-900/40 backdrop-blur-sm"
              >
                {/* Index + icon */}
                <div className="flex items-center gap-3 sm:w-48 flex-shrink-0">
                  <span className="text-[10px] font-mono text-zinc-700 w-5">{String(i + 1).padStart(2, "0")}</span>
                  <div
                    className={`w-8 h-8 rounded-lg border flex items-center justify-center flex-shrink-0 ${
                      stage.status === "passed"
                        ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                        : stage.status === "running"
                        ? "bg-amber-500/15 border-amber-500/30 text-amber-400"
                        : stage.status === "failed" || stage.status === "blocked"
                        ? "bg-red-500/15 border-red-500/30 text-red-400"
                        : "bg-zinc-800/60 border-zinc-700/40 text-zinc-500"
                    }`}
                  >
                    {STAGE_ICONS[stage.id]}
                  </div>
                  <span className="text-sm font-semibold text-zinc-200">{stage.label}</span>
                </div>

                {/* Description */}
                <p className="flex-1 text-xs text-zinc-500 leading-relaxed">{stage.description}</p>

                {/* Status + duration */}
                <div className="flex items-center gap-3 flex-shrink-0">
                  {stage.duration > 0 && (
                    <span className="text-xs font-mono text-zinc-600">{stage.duration}s</span>
                  )}
                  <span
                    className={`flex items-center gap-1.5 text-[10px] font-mono font-bold tracking-widest px-2.5 py-1 rounded-full border ${
                      statusColor(stage.status)
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${statusDot(stage.status)}`} />
                    {statusLabel(stage.status)}
                  </span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.section>
      </div>
    </div>
  );
}
