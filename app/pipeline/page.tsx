"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { Activity, AlertTriangle, CheckCircle, XCircle, Zap, Shield, Clock, Terminal, Play, Square, RotateCcw, Wifi, Cpu, Database, GitBranch, Lock, ChevronRight, AlertCircle, Eye } from 'lucide-react';
import { fadeInUp, fadeIn, staggerContainer, scaleIn } from "@/lib/motion";
import { CANDIDATE_NAME, CANDIDATE_COMPANY } from "@/lib/data";
import { useTranslations } from "next-intl";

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
  { id: "lint", label: "Lint", status: "passed", duration: 12, faultInjected: false },
  { id: "unit", label: "Unit Tests", status: "passed", duration: 34, faultInjected: false },
  { id: "mutation", label: "Mutation", status: "passed", duration: 89, faultInjected: false },
  { id: "api", label: "API Integration", status: "running", duration: 0, faultInjected: false },
  { id: "e2e", label: "E2E Suite", status: "idle", duration: 0, faultInjected: false },
  { id: "security", label: "Security Scan", status: "idle", duration: 0, faultInjected: false },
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
    const latencySpike = Math.round(jitterMs * 0.8 + packetLoss * 2);

    if (packetLoss > 0) {
      injectFault("NETWORK", packetLoss > 50 ? "critical" : "high", `Packet loss ${packetLoss}% injected on eth0`, healthDelta > -5 ? -3 : -8);
    }
    if (jitterMs > 0) {
      injectFault("LATENCY", jitterMs > 200 ? "high" : "medium", `Network jitter +${jitterMs}ms on API gateway`, -Math.round(jitterMs / 50));
    }
    if (cpuStarvation > 0) {
      injectFault("CPU", cpuStarvation > 70 ? "critical" : "medium", `CPU throttled to ${100 - cpuStarvation}% capacity`, -Math.round(cpuStarvation / 10));
    }

    set((s) => ({
      p99Latency: Math.min(9999, s.p99Latency + latencySpike),
      pipelineStages: s.pipelineStages.map((stage) => {
        if (stage.status === "running" || stage.status === "idle") {
          const shouldFail = totalStress > 40 && Math.random() > 0.6;
          return {
            ...stage,
            faultInjected: true,
            annotation: `+${latencySpike}ms jitter`,
            status: shouldFail ? "failed" : stage.status,
          };
        }
        return stage;
      }),
    }));

    setTimeout(() => set({ isChaosActive: false }), 3000);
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
    set((s) => ({
      pipelineStages: s.pipelineStages.map((stage) => {
        if (stage.status === "running") {
          return { ...stage, duration: stage.duration + 1 };
        }
        return stage;
      }),
    }));
  },
}));

// ─── Variants ────────────────────────────────────────────────────────────────
const pulseRing: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: [0.6, 0, 0.6],
    scale: [1, 1.4, 1],
    transition: { duration: 2, repeat: Infinity, ease: "easeInOut" },
  },
};

const chaosFlicker: Variants = {
  idle: { opacity: 1 },
  active: {
    opacity: [1, 0.4, 1, 0.7, 1],
    transition: { duration: 0.4, repeat: 3 },
  },
};

// ─── Health Gauge ─────────────────────────────────────────────────────────────
function HealthGauge({ health }: { health: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const progress = ((100 - health) / 100) * circumference;
  const safeHealth = Math.max(0, Math.min(100, health));

  const color =
    safeHealth >= 80 ? "#10b981" : safeHealth >= 50 ? "#f59e0b" : "#ef4444";
  const label =
    safeHealth >= 80 ? "NOMINAL" : safeHealth >= 50 ? "DEGRADED" : "CRITICAL";
  const glowColor =
    safeHealth >= 80
      ? "rgba(16,185,129,0.4)"
      : safeHealth >= 50
      ? "rgba(245,158,11,0.4)"
      : "rgba(239,68,68,0.4)";

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative" style={{ filter: `drop-shadow(0 0 12px ${glowColor})` }}>
        <svg width="140" height="140" viewBox="0 0 140 140">
          {/* Background track */}
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="10"
          />
          {/* Animated progress */}
          <motion.circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: progress }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            transform="rotate(-90 70 70)"
          />
          {/* Tick marks */}
          {Array.from({ length: 20 }).map((_, i) => {
            const angle = (i / 20) * 360 - 90;
            const rad = (angle * Math.PI) / 180;
            const x1 = 70 + 62 * Math.cos(rad);
            const y1 = 70 + 62 * Math.sin(rad);
            const x2 = 70 + 68 * Math.cos(rad);
            const y2 = 70 + 68 * Math.sin(rad);
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="rgba(255,255,255,0.15)"
                strokeWidth="1"
              />
            );
          })}
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            key={safeHealth}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-3xl font-mono font-bold"
            style={{ color }}
          >
            {safeHealth}
          </motion.span>
          <span className="text-[10px] font-mono text-zinc-500 tracking-widest">%</span>
        </div>
      </div>
      <div className="text-center">
        <motion.div
          key={label}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xs font-mono tracking-widest font-bold"
          style={{ color }}
        >
          {label}
        </motion.div>
        <div className="text-[10px] font-mono text-zinc-600 mt-0.5">SYSTEM HEALTH</div>
      </div>
    </div>
  );
}

// ─── Slider Control ───────────────────────────────────────────────────────────
function SliderControl({
  label,
  value,
  min,
  max,
  unit,
  icon: Icon,
  color,
  onChange,
  description,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  icon: React.ElementType;
  color: string;
  onChange: (v: number) => void;
  description: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  const trackColor =
    pct > 70 ? "#ef4444" : pct > 40 ? "#f59e0b" : color;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className="w-3.5 h-3.5" style={{ color }} />
          <span className="text-xs font-mono text-zinc-300">{label}</span>
        </div>
        <motion.span
          key={value}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-xs font-mono font-bold tabular-nums"
          style={{ color: trackColor }}
        >
          {value}
          {unit}
        </motion.span>
      </div>
      <div className="relative h-2 bg-zinc-800 rounded-full overflow-hidden">
        <motion.div
          className="absolute left-0 top-0 h-full rounded-full"
          style={{ backgroundColor: trackColor, width: `${pct}%` }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.2 }}
        />
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 opacity-0 absolute cursor-pointer"
        style={{ marginTop: "-8px" }}
        aria-label={label}
      />
      <p className="text-[10px] text-zinc-600 font-mono">{description}</p>
    </div>
  );
}

// ─── Pipeline Stage Badge ─────────────────────────────────────────────────────
function StageBadge({ stage, index }: { stage: PipelineStage; index: number }) {
  const statusConfig = {
    idle: { color: "text-zinc-500", bg: "bg-zinc-800/60", border: "border-zinc-700/50", icon: Clock, label: "IDLE" },
    running: { color: "text-cyan-400", bg: "bg-cyan-500/10", border: "border-cyan-500/40", icon: Activity, label: "RUNNING" },
    passed: { color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/40", icon: CheckCircle, label: "PASSED" },
    failed: { color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/40", icon: XCircle, label: "FAILED" },
    blocked: { color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/40", icon: AlertTriangle, label: "BLOCKED" },
  };

  const cfg = statusConfig[stage.status];
  const Icon = cfg.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className={`relative flex flex-col gap-2 p-3 rounded-xl border ${cfg.bg} ${cfg.border} min-w-[120px]`}
    >
      {/* Fault badge */}
      {stage.faultInjected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-2 -right-2 bg-red-500 text-white text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full z-10"
        >
          FAULT
        </motion.div>
      )}

      {/* Status icon */}
      <div className="flex items-center justify-between">
        <Icon className={`w-4 h-4 ${cfg.color}`} />
        {stage.status === "running" && (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            className="w-3 h-3 border border-cyan-400 border-t-transparent rounded-full"
          />
        )}
      </div>

      {/* Label */}
      <div>
        <div className="text-xs font-mono font-bold text-zinc-200">{stage.label}</div>
        <div className={`text-[9px] font-mono ${cfg.color} tracking-widest`}>{cfg.label}</div>
      </div>

      {/* Duration */}
      {stage.duration > 0 && (
        <div className="text-[9px] font-mono text-zinc-600">{stage.duration}s</div>
      )}

      {/* Jitter annotation */}
      {stage.annotation && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-[9px] font-mono text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded"
        >
          {stage.annotation}
        </motion.div>
      )}

      {/* Connector arrow */}
      {index < 5 && (
        <div className="absolute -right-4 top-1/2 -translate-y-1/2 z-20">
          <ChevronRight className="w-4 h-4 text-zinc-600" />
        </div>
      )}
    </motion.div>
  );
}

// ─── Fault Log Entry ──────────────────────────────────────────────────────────
function FaultLogEntry({ event, index }: { event: FaultEvent; index: number }) {
  const severityConfig = {
    low: { color: "text-zinc-400", dot: "bg-zinc-500", border: "border-zinc-700/40" },
    medium: { color: "text-amber-400", dot: "bg-amber-500", border: "border-amber-500/20" },
    high: { color: "text-orange-400", dot: "bg-orange-500", border: "border-orange-500/20" },
    critical: { color: "text-red-400", dot: "bg-red-500", border: "border-red-500/30" },
  };

  const cfg = severityConfig[event.severity] ?? severityConfig.low;

  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04, duration: 0.3 }}
      className={`flex items-start gap-3 p-2.5 rounded-lg border ${cfg.border} bg-zinc-900/40`}
    >
      <div className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${cfg.dot}`} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-[9px] font-mono text-zinc-600">{event.timestamp}</span>
          <span className={`text-[9px] font-mono font-bold ${cfg.color} tracking-widest`}>
            {event.type}
          </span>
          <span className={`text-[9px] font-mono ${cfg.color}`}>
            {event.delta > 0 ? `+${event.delta}` : event.delta}% health
          </span>
        </div>
        <p className="text-[10px] font-mono text-zinc-400 truncate">{event.message}</p>
      </div>
    </motion.div>
  );
}

// ─── Sparkline ────────────────────────────────────────────────────────────────
function Sparkline({ data, color, height = 40 }: { data: number[]; color: string; height?: number }) {
  if (!data || data.length < 2) return null;
  const max = Math.max(...data, 1);
  const min = Math.min(...data);
  const range = max - min || 1;
  const width = 200;
  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - ((v - min) / range) * height;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polyline
        points={`0,${height} ${points} ${width},${height}`}
        fill={color}
        fillOpacity="0.08"
        stroke="none"
      />
    </svg>
  );
}

// ─── Metric Card ──────────────────────────────────────────────────────────────
function MetricCard({
  label,
  value,
  unit,
  color,
  sparkData,
  icon: Icon,
  delta,
}: {
  label: string;
  value: number;
  unit: string;
  color: string;
  sparkData: number[];
  icon: React.ElementType;
  delta?: number;
}) {
  return (
    <motion.div
      variants={scaleIn}
      whileHover={{ scale: 1.02, y: -2 }}
      className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-4 flex flex-col gap-3 shadow-[0_1px_2px_rgba(0,0,0,0.2),0_8px_24px_-8px_rgba(0,0,0,0.3)]"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className="w-3.5 h-3.5" style={{ color }} />
          <span className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase">{label}</span>
        </div>
        {delta !== undefined && (
          <span
            className="text-[9px] font-mono font-bold"
            style={{ color: delta >= 0 ? "#10b981" : "#ef4444" }}
          >
            {delta >= 0 ? "+" : ""}
            {delta}%
          </span>
        )}
      </div>
      <div className="flex items-end justify-between gap-2">
        <div>
          <span className="text-2xl font-mono font-bold tabular-nums" style={{ color }}>
            {value.toLocaleString("en-US")}
          </span>
          <span className="text-xs font-mono text-zinc-600 ml-1">{unit}</span>
        </div>
      </div>
      <Sparkline data={sparkData} color={color} />
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function PipelinePage() {
  const t = useTranslations();

  const systemHealth = useChaosStore((s) => s.systemHealth);
  const p99Latency = useChaosStore((s) => s.p99Latency);
  const passedCount = useChaosStore((s) => s.passedCount);
  const failedCount = useChaosStore((s) => s.failedCount);
  const isChaosActive = useChaosStore((s) => s.isChaosActive);
  const faultLog = useChaosStore((s) => s.faultLog);
  const packetLoss = useChaosStore((s) => s.packetLoss);
  const jitterMs = useChaosStore((s) => s.jitterMs);
  const cpuStarvation = useChaosStore((s) => s.cpuStarvation);
  const pipelineStages = useChaosStore((s) => s.pipelineStages);

  const setPacketLoss = useChaosStore((s) => s.setPacketLoss);
  const setJitterMs = useChaosStore((s) => s.setJitterMs);
  const setCpuStarvation = useChaosStore((s) => s.setCpuStarvation);
  const injectFault = useChaosStore((s) => s.injectFault);
  const triggerChaosEvent = useChaosStore((s) => s.triggerChaosEvent);
  const resetChaos = useChaosStore((s) => s.resetChaos);
  const tickPipeline = useChaosStore((s) => s.tickPipeline);

  // Sparkline history
  const [latencyHistory, setLatencyHistory] = useState<number[]>([142, 138, 155, 149, 162, 144, 158, 142]);
  const [healthHistory, setHealthHistory] = useState<number[]>([94, 93, 95, 94, 92, 94, 93, 94]);
  const [throughputHistory, setThroughputHistory] = useState<number[]>([820, 840, 810, 860, 830, 850, 820, 840]);
  const [errorRateHistory, setErrorRateHistory] = useState<number[]>([1.2, 1.1, 1.3, 1.2, 1.4, 1.2, 1.3, 1.2]);

  const [chaosMode, setChaosMode] = useState<"idle" | "armed" | "firing">("idle");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Tick pipeline durations
  useEffect(() => {
    const interval = setInterval(tickPipeline, 1000);
    return () => clearInterval(interval);
  }, [tickPipeline]);

  // Update sparkline histories
  useEffect(() => {
    if (!mounted) return;
    const interval = setInterval(() => {
      setLatencyHistory((prev) => [...prev.slice(-19), p99Latency]);
      setHealthHistory((prev) => [...prev.slice(-19), systemHealth]);
      setThroughputHistory((prev) => {
        const last = prev[prev.length - 1] ?? 830;
        const next = Math.max(100, Math.min(2000, last + (Math.random() > 0.5 ? 1 : -1) * Math.round(Math.random() * 30)));
        return [...prev.slice(-19), next];
      });
      setErrorRateHistory((prev) => {
        const base = failedCount / Math.max(1, passedCount + failedCount) * 100;
        return [...prev.slice(-19), parseFloat(base.toFixed(2))];
      });
    }, 1800);
    return () => clearInterval(interval);
  }, [mounted, p99Latency, systemHealth, failedCount, passedCount]);

  const handleFireChaos = useCallback(() => {
    setChaosMode("firing");
    triggerChaosEvent();
    setTimeout(() => setChaosMode("idle"), 3500);
  }, [triggerChaosEvent]);

  const handleReset = useCallback(() => {
    resetChaos();
    setChaosMode("idle");
    setLatencyHistory([142, 138, 155, 149, 162, 144, 158, 142]);
    setHealthHistory([94, 93, 95, 94, 92, 94, 93, 94]);
    setThroughputHistory([820, 840, 810, 860, 830, 850, 820, 840]);
    setErrorRateHistory([1.2, 1.1, 1.3, 1.2, 1.4, 1.2, 1.3, 1.2]);
  }, [resetChaos]);

  const handleQuickFault = useCallback(
    (type: string) => {
      const faults: Record<string, { severity: FaultEvent["severity"]; msg: string; delta: number }> = {
        "DB_TIMEOUT": { severity: "high", msg: "PostgreSQL connection pool exhausted — timeout after 30s", delta: -12 },
        "OOM_KILL": { severity: "critical", msg: "Container OOM killed — memory limit 512Mi exceeded", delta: -22 },
        "DNS_FAIL": { severity: "medium", msg: "DNS resolution failure on internal service mesh", delta: -8 },
        "CERT_EXPIRE": { severity: "high", msg: "TLS certificate expired on api.daticsai.internal", delta: -15 },
        "RATE_LIMIT": { severity: "low", msg: "Rate limiter triggered — 429 on /v2/predict endpoint", delta: -4 },
      };
      const f = faults[type];
      if (f) injectFault(type, f.severity, f.msg, f.delta);
    },
    [injectFault]
  );

  const totalTests = passedCount + failedCount;
  const passRate = totalTests > 0 ? ((passedCount / totalTests) * 100).toFixed(1) : "0.0";

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
        <div className="text-emerald-400 font-mono text-sm animate-pulse">Initializing chaos engine...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] relative overflow-x-hidden">
      {/* Grid matrix overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(16,185,129,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(16,185,129,0.03) 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
        }}
      />

      {/* Chaos active overlay */}
      <AnimatePresence>
        {isChaosActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 pointer-events-none z-10"
            style={{
              background: "radial-gradient(ellipse at center, rgba(239,68,68,0.06) 0%, transparent 70%)",
            }}
          />
        )}
      </AnimatePresence>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-32">

        {/* ── Page Header ── */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="mb-12"
        >
          <motion.div variants={fadeIn} className="flex items-center gap-3 mb-4">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/30">
              <motion.div
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="w-1.5 h-1.5 rounded-full bg-red-500"
              />
              <span className="text-[10px] font-mono text-red-400 tracking-widest">CHAOS ENGINE ACTIVE</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800">
              <Shield className="w-3 h-3 text-zinc-500" />
              <span className="text-[10px] font-mono text-zinc-500 tracking-widest">PIPELINE GATE v3.2.1</span>
            </div>
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            className="text-4xl sm:text-5xl font-mono font-bold text-white tracking-tight text-balance mb-3"
          >
            Chaos Engineering
            <span className="text-red-400"> &amp; </span>
            Pipeline Gate
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="text-zinc-400 text-base leading-relaxed max-w-2xl font-mono"
          >
            Inject controlled failures, observe system resilience, and validate pipeline quality gates under adversarial conditions. Every fault is a lesson in production readiness.
          </motion.p>
        </motion.div>

        {/* ── Top Metrics Row ── */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10"
        >
          <MetricCard
            label="System Health"
            value={systemHealth}
            unit="%"
            color={systemHealth >= 80 ? "#10b981" : systemHealth >= 50 ? "#f59e0b" : "#ef4444"}
            sparkData={healthHistory}
            icon={Activity}
            delta={systemHealth - 94}
          />
          <MetricCard
            label="P99 Latency"
            value={p99Latency}
            unit="ms"
            color={p99Latency < 200 ? "#10b981" : p99Latency < 500 ? "#f59e0b" : "#ef4444"}
            sparkData={latencyHistory}
            icon={Clock}
            delta={p99Latency - 142}
          />
          <MetricCard
            label="Throughput"
            value={throughputHistory[throughputHistory.length - 1] ?? 830}
            unit="rps"
            color="#06b6d4"
            sparkData={throughputHistory}
            icon={Zap}
          />
          <MetricCard
            label="Pass Rate"
            value={parseFloat(passRate)}
            unit="%"
            color={parseFloat(passRate) >= 95 ? "#10b981" : "#f59e0b"}
            sparkData={errorRateHistory.map((v) => 100 - v)}
            icon={CheckCircle}
          />
        </motion.div>

        {/* ── Main Grid: Chaos Panel + Health Gauge ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">

          {/* Chaos Control Panel */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={fadeInUp}
            className="lg:col-span-2 bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.2),0_8px_32px_-8px_rgba(0,0,0,0.4)]"
          >
            {/* Panel header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-red-500/20 border border-red-500/40 flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                </div>
                <div>
                  <div className="text-sm font-mono font-bold text-white">Chaos Control Panel</div>
                  <div className="text-[10px] font-mono text-zinc-600">Fault injection parameters</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <motion.div
                  animate={isChaosActive ? { opacity: [1, 0.3, 1] } : { opacity: 1 }}
                  transition={{ duration: 0.5, repeat: isChaosActive ? Infinity : 0 }}
                  className={`text-[9px] font-mono font-bold px-2 py-1 rounded-full border ${
                    isChaosActive
                      ? "text-red-400 bg-red-500/10 border-red-500/40"
                      : "text-zinc-600 bg-zinc-800/60 border-zinc-700/40"
                  }`}
                >
                  {isChaosActive ? "INJECTING" : "STANDBY"}
                </motion.div>
              </div>
            </div>

            {/* Sliders */}
            <div className="space-y-6 mb-6">
              <div className="relative">
                <SliderControl
                  label="Packet Loss"
                  value={packetLoss}
                  min={0}
                  max={100}
                  unit="%"
                  icon={Wifi}
                  color="#06b6d4"
                  onChange={setPacketLoss}
                  description="Simulates network packet drop on eth0 interface — affects API response reliability"
                />
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={packetLoss}
                  onChange={(e) => setPacketLoss(Number(e.target.value))}
                  className="w-full mt-1 accent-cyan-500 cursor-pointer"
                  aria-label="Packet Loss"
                />
              </div>

              <div className="relative">
                <SliderControl
                  label="Network Jitter"
                  value={jitterMs}
                  min={0}
                  max={500}
                  unit="ms"
                  icon={Activity}
                  color="#a78bfa"
                  onChange={setJitterMs}
                  description="Adds variable latency to outbound requests — degrades P99 and SLA compliance"
                />
                <input
                  type="range"
                  min={0}
                  max={500}
                  value={jitterMs}
                  onChange={(e) => setJitterMs(Number(e.target.value))}
                  className="w-full mt-1 accent-violet-500 cursor-pointer"
                  aria-label="Network Jitter"
                />
              </div>

              <div className="relative">
                <SliderControl
                  label="CPU Starvation"
                  value={cpuStarvation}
                  min={0}
                  max={100}
                  unit="%"
                  icon={Cpu}
                  color="#f97316"
                  onChange={setCpuStarvation}
                  description="Throttles available CPU cycles — triggers timeout cascades and queue buildup"
                />
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={cpuStarvation}
                  onChange={(e) => setCpuStarvation(Number(e.target.value))}
                  className="w-full mt-1 accent-orange-500 cursor-pointer"
                  aria-label="CPU Starvation"
                />
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap gap-3">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleFireChaos}
                disabled={isChaosActive}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-mono text-sm font-bold transition-all duration-200 ${
                  isChaosActive
                    ? "bg-zinc-800 text-zinc-600 cursor-not-allowed"
                    : "bg-red-500 hover:bg-red-400 text-white shadow-[0_0_20px_rgba(239,68,68,0.3)]"
                }`}
              >
                <Play className="w-4 h-4" />
                {isChaosActive ? "Injecting..." : "Fire Chaos Event"}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleReset}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-mono text-sm text-zinc-400 border border-zinc-700/60 hover:border-zinc-600 hover:text-zinc-200 transition-all duration-200"
              >
                <RotateCcw className="w-4 h-4" />
                Reset System
              </motion.button>
            </div>
          </motion.div>

          {/* Health Gauge Panel */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={fadeInUp}
            className="bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-6 flex flex-col items-center justify-between shadow-[0_1px_2px_rgba(0,0,0,0.2),0_8px_32px_-8px_rgba(0,0,0,0.4)]"
          >
            <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-4 self-start">
              Live Health Monitor
            </div>

            <HealthGauge health={systemHealth} />

            {/* Stats below gauge */}
            <div className="w-full mt-6 space-y-2">
              <div className="flex items-center justify-between py-2 border-t border-zinc-800/60">
                <span className="text-[10px] font-mono text-zinc-600">PASSED</span>
                <span className="text-xs font-mono font-bold text-emerald-400 tabular-nums">
                  {passedCount.toLocaleString("en-US")}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-t border-zinc-800/60">
                <span className="text-[10px] font-mono text-zinc-600">FAILED</span>
                <span className="text-xs font-mono font-bold text-red-400 tabular-nums">
                  {failedCount.toLocaleString("en-US")}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-t border-zinc-800/60">
                <span className="text-[10px] font-mono text-zinc-600">P99 LATENCY</span>
                <span
                  className="text-xs font-mono font-bold tabular-nums"
                  style={{ color: p99Latency < 200 ? "#10b981" : p99Latency < 500 ? "#f59e0b" : "#ef4444" }}
                >
                  {p99Latency.toLocaleString("en-US")}ms
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* ── Pipeline Gate Visualization ── */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={fadeInUp}
          className="mb-10"
        >
          <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.2),0_8px_32px_-8px_rgba(0,0,0,0.4)]">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center">
                  <GitBranch className="w-4 h-4 text-cyan-400" />
                </div>
                <div>
                  <div className="text-sm font-mono font-bold text-white">DevOps Pipeline Gate</div>
                  <div className="text-[10px] font-mono text-zinc-600">
                    Branch: feature/chaos-resilience-v2 · Commit: a3f9c12
                  </div>
                </div>
              </div>
              <div className="hidden sm:flex items-center gap-2 text-[10px] font-mono text-zinc-600">
                <Eye className="w-3 h-3" />
                Live monitoring
              </div>
            </div>

            {/* Pipeline stages */}
            <div className="overflow-x-auto pb-2">
              <div className="flex items-center gap-8 min-w-max">
                {pipelineStages.map((stage, i) => (
                  <StageBadge key={stage.id} stage={stage} index={i} />
                ))}
              </div>
            </div>

            {/* Pipeline progress bar */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-zinc-600">PIPELINE PROGRESS</span>
                <span className="text-[10px] font-mono text-zinc-500">
                  {pipelineStages.filter((s) => s.status === "passed").length} / {pipelineStages.length} gates passed
                </span>
              </div>
              <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-full"
                  animate={{
                    width: `${(pipelineStages.filter((s) => s.status === "passed").length / pipelineStages.length) * 100}%`,
                  }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── Quick Fault Injection + Fault Log ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">

          {/* Quick Fault Injection */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={fadeInUp}
            className="bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.2),0_8px_32px_-8px_rgba(0,0,0,0.4)]"
          >
            <div className="flex items-center gap-3 mb-5">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
                <Zap className="w-4 h-4 text-amber-400" />
              </div>
              <div>
                <div className="text-sm font-mono font-bold text-white">Quick Fault Injection</div>
                <div className="text-[10px] font-mono text-zinc-600">Pre-configured failure scenarios</div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {[
                { id: "DB_TIMEOUT", label: "DB Connection Timeout", severity: "HIGH", color: "text-orange-400 border-orange-500/30 hover:border-orange-500/60 hover:bg-orange-500/5" },
                { id: "OOM_KILL", label: "Container OOM Kill", severity: "CRITICAL", color: "text-red-400 border-red-500/30 hover:border-red-500/60 hover:bg-red-500/5" },
                { id: "DNS_FAIL", label: "DNS Resolution Failure", severity: "MEDIUM", color: "text-amber-400 border-amber-500/30 hover:border-amber-500/60 hover:bg-amber-500/5" },
                { id: "CERT_EXPIRE", label: "TLS Certificate Expired", severity: "HIGH", color: "text-orange-400 border-orange-500/30 hover:border-orange-500/60 hover:bg-orange-500/5" },
                { id: "RATE_LIMIT", label: "Rate Limit Triggered", severity: "LOW", color: "text-zinc-400 border-zinc-700/40 hover:border-zinc-600 hover:bg-zinc-800/40" },
              ].map((fault) => (
                <motion.button
                  key={fault.id}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleQuickFault(fault.id)}
                  className={`flex items-center justify-between w-full px-4 py-3 rounded-xl border font-mono text-xs transition-all duration-200 ${fault.color}`}
                >
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{fault.label}</span>
                  </div>
                  <span className="text-[9px] tracking-widest opacity-70">{fault.severity}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Fault Event Log */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={fadeInUp}
            className="bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.2),0_8px_32px_-8px_rgba(0,0,0,0.4)]"
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700/60 flex items-center justify-center">
                  <Terminal className="w-4 h-4 text-zinc-400" />
                </div>
                <div>
                  <div className="text-sm font-mono font-bold text-white">Fault Event Log</div>
                  <div className="text-[10px] font-mono text-zinc-600">
                    {faultLog.length} event{faultLog.length !== 1 ? "s" : ""} recorded
                  </div>
                </div>
              </div>
              {faultLog.length > 0 && (
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="w-2 h-2 rounded-full bg-red-500"
                />
              )}
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-1 scrollbar-thin">
              <AnimatePresence mode="popLayout">
                {faultLog.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-12 text-center"
                  >
                    <Shield className="w-8 h-8 text-zinc-700 mb-3" />
                    <div className="text-xs font-mono text-zinc-600">No faults injected yet</div>
                    <div className="text-[10px] font-mono text-zinc-700 mt-1">System operating nominally</div>
                  </motion.div>
                ) : (
                  faultLog.map((event, i) => (
                    <FaultLogEntry key={event.id} event={event} index={i} />
                  ))
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        {/* ── Chaos Methodology Section ── */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
          className="mb-10"
        >
          <motion.div variants={fadeInUp} className="mb-6">
            <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-2">
              Engineering Philosophy
            </div>
            <h2 className="text-2xl font-mono font-bold text-white tracking-tight">
              Chaos Engineering Principles
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                icon: AlertTriangle,
                color: "#ef4444",
                bg: "bg-red-500/10",
                border: "border-red-500/20",
                title: "Hypothesis-Driven Failure",
                desc: "Every chaos experiment begins with a formal hypothesis: given steady-state behavior X, injecting fault Y should produce observable degradation Z within tolerance T. No random destruction.",
                tags: ["Steady State", "Blast Radius", "Rollback"],
              },
              {
                icon: Shield,
                color: "#10b981",
                bg: "bg-emerald-500/10",
                border: "border-emerald-500/20",
                title: "Blast Radius Control",
                desc: "Faults are scoped to isolated namespaces and feature flags. Circuit breakers, bulkheads, and timeout policies are validated before any production-adjacent experiment runs.",
                tags: ["Circuit Breaker", "Bulkhead", "Timeout"],
              },
              {
                icon: Database,
                color: "#06b6d4",
                bg: "bg-cyan-500/10",
                border: "border-cyan-500/20",
                title: "Observability-First",
                desc: "P99 latency, error budgets, and SLO burn rates are instrumented before chaos begins. If you cannot measure the impact, you cannot safely inject the fault.",
                tags: ["SLO", "Error Budget", "P99"],
              },
            ].map((card, i) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.title}
                  variants={scaleIn}
                  whileHover={{ y: -4, scale: 1.01 }}
                  className={`${card.bg} border ${card.border} rounded-2xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.1),0_8px_24px_-8px_rgba(0,0,0,0.3)]`}
                >
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center mb-4"
                    style={{ backgroundColor: `${card.color}20`, border: `1px solid ${card.color}40` }}
                  >
                    <Icon className="w-4 h-4" style={{ color: card.color }} />
                  </div>
                  <h3 className="text-sm font-mono font-bold text-white mb-2">{card.title}</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed mb-4">{card.desc}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {card.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[9px] font-mono px-2 py-0.5 rounded-full border"
                        style={{ color: card.color, borderColor: `${card.color}30`, backgroundColor: `${card.color}10` }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* ── Resilience Scorecard ── */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={fadeInUp}
          className="bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.2),0_8px_32px_-8px_rgba(0,0,0,0.4)]"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
              <Lock className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <div className="text-sm font-mono font-bold text-white">Resilience Scorecard</div>
              <div className="text-[10px] font-mono text-zinc-600">
                {CANDIDATE_NAME} · {CANDIDATE_COMPANY} · Chaos Engineering Competencies
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: "Fault Injection Coverage", score: 94, color: "#10b981" },
              { label: "MTTR (Mean Time to Recovery)", score: 88, color: "#10b981" },
              { label: "Circuit Breaker Efficacy", score: 91, color: "#10b981" },
              { label: "Blast Radius Containment", score: 96, color: "#10b981" },
              { label: "Observability Depth", score: 89, color: "#10b981" },
              { label: "Chaos Hypothesis Accuracy", score: 85, color: "#f59e0b" },
            ].map((item) => (
              <div key={item.label} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-zinc-400">{item.label}</span>
                  <span className="text-[10px] font-mono font-bold" style={{ color: item.color }}>
                    {item.score}%
                  </span>
                </div>
                <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: item.color }}
                    initial={{ width: 0 }}
                    whileInView={{ width: `${item.score}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

      </div>
    </div>
  );
}