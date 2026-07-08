"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { Play, Square, RotateCcw, Terminal, CheckCircle, XCircle, Clock, Zap, Shield, Activity, GitBranch, AlertTriangle, ChevronRight, Circle, Loader } from 'lucide-react';
import { fadeInUp, staggerContainer, scaleIn, slideInLeft, slideInRight } from "@/lib/motion";
import { CANDIDATE_NAME, CANDIDATE_TITLE, CANDIDATE_COMPANY } from "@/lib/data";

// ─── Zustand store (inline minimal to avoid import issues) ───────────────────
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
    category: "E2E Testing",
    level: 95,
    color: "emerald",
    description: "Cross-browser automation, visual regression, API mocking",
    tests: "1,240+",
    badge: "Expert",
  },
  {
    name: "Selenium WebDriver",
    category: "Browser Automation",
    level: 88,
    color: "cyan",
    description: "Grid-based parallel execution, Page Object Model, data-driven",
    tests: "890+",
    badge: "Advanced",
  },
  {
    name: "JMeter",
    category: "Performance Testing",
    level: 82,
    color: "amber",
    description: "Load profiles, distributed testing, real-time dashboards",
    tests: "320+",
    badge: "Advanced",
  },
  {
    name: "Postman / Newman",
    category: "API Testing",
    level: 91,
    color: "orange",
    description: "Collection runners, contract testing, environment chaining",
    tests: "670+",
    badge: "Expert",
  },
  {
    name: "Cypress",
    category: "Component Testing",
    level: 79,
    color: "violet",
    description: "Component isolation, time-travel debugging, CI integration",
    tests: "410+",
    badge: "Proficient",
  },
  {
    name: "k6",
    category: "Load Testing",
    level: 74,
    color: "pink",
    description: "Scripted load scenarios, thresholds, Grafana integration",
    tests: "180+",
    badge: "Proficient",
  },
];

const LOG_TEMPLATES = [
  () => `[PLAYWRIGHT] ✓ page.goto("https://app.daticsai.com/dashboard") → 200 OK (${Math.floor(Math.random() * 300 + 80)}ms)`,
  () => `[PLAYWRIGHT] ✓ expect(locator('[data-testid="metric-card"]')).toBeVisible() → PASS`,
  () => `[PLAYWRIGHT] ✓ page.screenshot({ path: "snapshots/dashboard-${Date.now()}.png" }) → saved`,
  () => `[JMETER] ThreadGroup-1 | RPS: ${(Math.random() * 200 + 50).toFixed(1)} | P99: ${Math.floor(Math.random() * 200 + 80)}ms | Errors: ${Math.floor(Math.random() * 3)}`,
  () => `[POSTMAN] GET /api/v2/models → 200 | body.data.length=${Math.floor(Math.random() * 50 + 10)} | schema: VALID`,
  () => `[POSTMAN] POST /api/v2/inference → 201 | latency=${Math.floor(Math.random() * 150 + 40)}ms | contract: PASS`,
  () => `[VERIDAT] API contract check: /predictions endpoint → schema drift: NONE | version: stable`,
  () => `[VERIDAT] Response payload: ${JSON.stringify({ status: "ok", confidence: (Math.random() * 0.3 + 0.7).toFixed(3), model: "gpt-4-turbo" })}`,
  () => `[CYPRESS] Component: <ModelCard /> → render test PASS | props validated | snapshot updated`,
  () => `[K6] VU: ${Math.floor(Math.random() * 100 + 50)} | Iterations: ${Math.floor(Math.random() * 5000 + 1000)} | http_req_duration p(95)=${Math.floor(Math.random() * 300 + 100)}ms`,
  () => `[MUTATION] Killed mutant #${Math.floor(Math.random() * 999 + 1)} in src/utils/validator.ts:${Math.floor(Math.random() * 200 + 1)} → score: ${(Math.random() * 0.2 + 0.78).toFixed(2)}`,
  () => `[SECURITY] OWASP ZAP scan: /api/v2/** → HIGH: 0 | MEDIUM: ${Math.floor(Math.random() * 2)} | LOW: ${Math.floor(Math.random() * 5)}`,
  () => `[UNIT] jest: PASS src/services/inference.test.ts (${Math.floor(Math.random() * 30 + 5)} tests, ${Math.floor(Math.random() * 2000 + 500)}ms)`,
  () => `[LINT] ESLint: 0 errors, ${Math.floor(Math.random() * 3)} warnings in ${Math.floor(Math.random() * 80 + 20)} files`,
];

const colorMap: Record<string, string> = {
  emerald: "bg-emerald-500",
  cyan: "bg-cyan-500",
  amber: "bg-amber-500",
  orange: "bg-orange-500",
  violet: "bg-violet-500",
  pink: "bg-pink-500",
};

const textColorMap: Record<string, string> = {
  emerald: "text-emerald-400",
  cyan: "text-cyan-400",
  amber: "text-amber-400",
  orange: "text-orange-400",
  violet: "text-violet-400",
  pink: "text-pink-400",
};

const borderColorMap: Record<string, string> = {
  emerald: "border-emerald-500/30",
  cyan: "border-cyan-500/30",
  amber: "border-amber-500/30",
  orange: "border-orange-500/30",
  violet: "border-violet-500/30",
  pink: "border-pink-500/30",
};

const badgeColorMap: Record<string, string> = {
  Expert: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  Advanced: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  Proficient: "bg-amber-500/20 text-amber-400 border-amber-500/30",
};

// ─── AdvancedTerminal ────────────────────────────────────────────────────────

const terminalLineVariant: Variants = {
  hidden: { opacity: 0, x: -8, filter: "blur(2px)" },
  visible: {
    opacity: 1,
    x: 0,
    filter: "blur(0px)",
    transition: { duration: 0.25, ease: "easeOut" },
  },
};

function AdvancedTerminal({
  logs,
  isRunning,
}: {
  logs: string[];
  isRunning: boolean;
}) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const getLineColor = (line: string) => {
    if (line.includes("PASS") || line.includes("✓") || line.includes("VALID") || line.includes("NONE"))
      return "text-emerald-400";
    if (line.includes("FAIL") || line.includes("ERROR") || line.includes("HIGH:"))
      return "text-red-400";
    if (line.includes("WARN") || line.includes("MEDIUM") || line.includes("LOW:"))
      return "text-amber-400";
    if (line.includes("[PLAYWRIGHT]")) return "text-cyan-300";
    if (line.includes("[JMETER]")) return "text-orange-300";
    if (line.includes("[POSTMAN]")) return "text-violet-300";
    if (line.includes("[VERIDAT]")) return "text-pink-300";
    if (line.includes("[K6]")) return "text-yellow-300";
    if (line.includes("[MUTATION]")) return "text-teal-300";
    if (line.includes("[SECURITY]")) return "text-red-300";
    if (line.includes("[UNIT]")) return "text-blue-300";
    if (line.includes("[LINT]")) return "text-zinc-400";
    return "text-zinc-300";
  };

  const visibleLogs = logs.slice(-60);

  return (
    <div className="relative rounded-xl border border-zinc-800/80 bg-[#0a0a0f] overflow-hidden shadow-[0_4px_32px_rgba(0,0,0,0.5)]">
      {/* Terminal header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-800/80 bg-zinc-900/60">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/80" />
            <div className="w-3 h-3 rounded-full bg-amber-500/80" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
          </div>
          <span className="text-xs font-mono text-zinc-500 ml-2">
            qe-command-center — test-runner
          </span>
        </div>
        <div className="flex items-center gap-2">
          {isRunning && (
            <motion.div
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="flex items-center gap-1.5"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span className="text-[10px] font-mono text-emerald-400">STREAMING</span>
            </motion.div>
          )}
          <Terminal className="w-3.5 h-3.5 text-zinc-600" />
        </div>
      </div>

      {/* Terminal body */}
      <div className="h-72 overflow-y-auto p-4 font-mono text-xs leading-relaxed scrollbar-thin scrollbar-track-transparent scrollbar-thumb-zinc-800">
        {visibleLogs.length === 0 ? (
          <div className="flex items-center gap-2 text-zinc-600">
            <span className="text-emerald-500">$</span>
            <span>Awaiting test run initialization...</span>
            <motion.span
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="inline-block w-2 h-3.5 bg-emerald-500/60"
            />
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {visibleLogs.map((line, i) => (
              <motion.div
                key={`${i}-${line.slice(0, 20)}`}
                variants={terminalLineVariant}
                initial="hidden"
                animate="visible"
                className={`mb-0.5 ${getLineColor(line)}`}
              >
                <span className="text-zinc-600 mr-2 select-none">
                  {String(i + 1).padStart(3, "0")}
                </span>
                {line}
              </motion.div>
            ))}
          </AnimatePresence>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

// ─── ConveyorPipeline ────────────────────────────────────────────────────────

function ConveyorPipeline({
  stageStatuses,
  activeStage,
}: {
  stageStatuses: Record<string, StageStatus>;
  activeStage: string | null;
}) {
  const getStageStyle = (status: StageStatus) => {
    switch (status) {
      case "passed":
        return {
          border: "border-emerald-500/60",
          bg: "bg-emerald-500/10",
          text: "text-emerald-400",
          glow: "shadow-[0_0_16px_rgba(16,185,129,0.25)]",
          icon: <CheckCircle className="w-4 h-4 text-emerald-400" />,
        };
      case "failed":
        return {
          border: "border-red-500/60",
          bg: "bg-red-500/10",
          text: "text-red-400",
          glow: "shadow-[0_0_16px_rgba(239,68,68,0.25)]",
          icon: <XCircle className="w-4 h-4 text-red-400" />,
        };
      case "running":
        return {
          border: "border-amber-500/60",
          bg: "bg-amber-500/10",
          text: "text-amber-400",
          glow: "shadow-[0_0_16px_rgba(245,158,11,0.3)]",
          icon: (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              <Loader className="w-4 h-4 text-amber-400" />
            </motion.div>
          ),
        };
      default:
        return {
          border: "border-zinc-700/60",
          bg: "bg-zinc-900/40",
          text: "text-zinc-500",
          glow: "",
          icon: <Circle className="w-4 h-4 text-zinc-600" />,
        };
    }
  };

  return (
    <div className="relative">
      {/* Connector line */}
      <div className="absolute top-8 left-8 right-8 h-px bg-zinc-800 z-0" />
      <motion.div
        className="absolute top-8 left-8 h-px bg-gradient-to-r from-emerald-500 to-emerald-500/0 z-0"
        initial={{ width: 0 }}
        animate={{
          width: `${
            (Object.values(stageStatuses).filter((s) => s === "passed").length /
              PIPELINE_STAGES.length) *
            100
          }%`,
        }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        style={{ maxWidth: "calc(100% - 4rem)" }}
      />

      <div className="relative z-10 flex items-start justify-between gap-2 overflow-x-auto pb-2">
        {PIPELINE_STAGES.map((stage, idx) => {
          const status = stageStatuses[stage.id] ?? "pending";
          const style = getStageStyle(status);

          return (
            <div key={stage.id} className="flex flex-col items-center gap-2 min-w-[90px]">
              <motion.div
                className={`w-16 h-16 rounded-xl border ${style.border} ${style.bg} ${style.glow} flex flex-col items-center justify-center gap-1 transition-all duration-300`}
                animate={
                  status === "running"
                    ? { scale: [1, 1.05, 1] }
                    : { scale: 1 }
                }
                transition={
                  status === "running"
                    ? { duration: 1.5, repeat: Infinity }
                    : {}
                }
              >
                <span className="text-lg leading-none">{stage.icon}</span>
                {style.icon}
              </motion.div>
              <div className="text-center">
                <div className={`text-[10px] font-mono font-semibold ${style.text} tracking-wide`}>
                  {stage.label}
                </div>
                <div className="text-[9px] font-mono text-zinc-600 capitalize">{status}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Skills Matrix ────────────────────────────────────────────────────────────

function SkillBar({ tool, index }: { tool: (typeof AUTOMATION_TOOLS)[number]; index: number }) {
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setInView(true);
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <motion.div
      ref={ref}
      variants={scaleIn}
      className={`rounded-xl border ${borderColorMap[tool.color] ?? "border-zinc-700/40"} bg-zinc-900/50 p-5 hover:bg-zinc-900/80 transition-all duration-300 group`}
      whileHover={{ y: -2, scale: 1.01 }}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-sm font-semibold ${textColorMap[tool.color] ?? "text-zinc-300"}`}>
              {tool.name}
            </span>
            <span
              className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${badgeColorMap[tool.badge] ?? "bg-zinc-800 text-zinc-400 border-zinc-700"}`}
            >
              {tool.badge}
            </span>
          </div>
          <div className="text-[10px] font-mono text-zinc-500">{tool.category}</div>
        </div>
        <div className={`text-lg font-bold font-mono ${textColorMap[tool.color] ?? "text-zinc-300"}`}>
          {tool.level}%
        </div>
      </div>

      <div className="mb-3">
        <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
          <motion.div
            className={`h-full ${colorMap[tool.color] ?? "bg-zinc-500"} rounded-full`}
            initial={{ width: 0 }}
            animate={{ width: inView ? `${tool.level}%` : 0 }}
            transition={{
              type: "spring",
              stiffness: 100,
              damping: 15,
              delay: index * 0.08,
            }}
          />
        </div>
      </div>

      <p className="text-[11px] text-zinc-500 leading-relaxed mb-3">{tool.description}</p>

      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono text-zinc-600">Tests authored</span>
        <span className={`text-[11px] font-mono font-semibold ${textColorMap[tool.color] ?? "text-zinc-300"}`}>
          {tool.tests}
        </span>
      </div>
    </motion.div>
  );
}

// ─── Stat Card ───────────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  sub,
  color,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  sub: string;
  color: string;
  icon: React.ElementType;
}) {
  return (
    <motion.div
      variants={scaleIn}
      className="rounded-xl border border-zinc-800/60 bg-zinc-900/50 p-5 flex flex-col gap-2"
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
    >
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase">{label}</span>
        <Icon className={`w-4 h-4 ${color}`} />
      </div>
      <div className={`text-2xl font-bold font-mono ${color}`}>{value}</div>
      <div className="text-[10px] font-mono text-zinc-600">{sub}</div>
    </motion.div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────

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

  const [stageStatuses, setStageStatuses] = useState<Record<string, StageStatus>>(() => {
    const init: Record<string, StageStatus> = {};
    PIPELINE_STAGES.forEach((s) => { init[s.id] = "pending"; });
    return init;
  });
  const [activeStage, setActiveStage] = useState<string | null>(null);
  const [totalTests, setTotalTests] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  const runIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const logIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stageTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const elapsedIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearAllTimers = useCallback(() => {
    if (runIntervalRef.current) clearInterval(runIntervalRef.current);
    if (logIntervalRef.current) clearInterval(logIntervalRef.current);
    if (stageTimeoutRef.current) clearTimeout(stageTimeoutRef.current);
    if (elapsedIntervalRef.current) clearInterval(elapsedIntervalRef.current);
  }, []);

  const runPipelineStages = useCallback(
    (stageIndex: number) => {
      if (stageIndex >= PIPELINE_STAGES.length) {
        setActiveTestRun("passed");
        setActiveStage(null);
        clearAllTimers();
        return;
      }

      const stage = PIPELINE_STAGES[stageIndex];
      if (!stage) return;

      setActiveStage(stage.id);
      setStageStatuses((prev) => ({ ...prev, [stage.id]: "running" }));

      stageTimeoutRef.current = setTimeout(() => {
        const passed = Math.random() > 0.12;
        setStageStatuses((prev) => ({
          ...prev,
          [stage.id]: passed ? "passed" : "failed",
        }));

        if (!passed) {
          setActiveTestRun("failed");
          setActiveStage(null);
          return;
        }

        runPipelineStages(stageIndex + 1);
      }, stage.duration);
    },
    [setActiveTestRun, clearAllTimers]
  );

  const startTestRun = useCallback(() => {
    if (activeTestRun === "running") return;

    clearAllTimers();
    clearLogs();
    setActiveTestRun("running");
    setTotalTests(0);
    setElapsed(0);

    const resetStatuses: Record<string, StageStatus> = {};
    PIPELINE_STAGES.forEach((s) => { resetStatuses[s.id] = "pending"; });
    setStageStatuses(resetStatuses);

    // Stream logs
    logIntervalRef.current = setInterval(() => {
      const template = LOG_TEMPLATES[Math.floor(Math.random() * LOG_TEMPLATES.length)];
      if (template) streamTerminalLog(template());

      const passed = Math.random() > 0.15;
      if (passed) incrementPassed();
      else incrementFailed();
      setTotalTests((t) => t + 1);
    }, 380);

    // Elapsed timer
    elapsedIntervalRef.current = setInterval(() => {
      setElapsed((e) => e + 1);
    }, 1000);

    // Run pipeline
    runPipelineStages(0);
  }, [
    activeTestRun,
    clearAllTimers,
    clearLogs,
    setActiveTestRun,
    streamTerminalLog,
    incrementPassed,
    incrementFailed,
    runPipelineStages,
  ]);

  const stopTestRun = useCallback(() => {
    clearAllTimers();
    setActiveTestRun("idle");
    setActiveStage(null);
  }, [clearAllTimers, setActiveTestRun]);

  const resetTestRun = useCallback(() => {
    clearAllTimers();
    resetCounts();
    setActiveStage(null);
    setTotalTests(0);
    setElapsed(0);
    const resetStatuses: Record<string, StageStatus> = {};
    PIPELINE_STAGES.forEach((s) => { resetStatuses[s.id] = "pending"; });
    setStageStatuses(resetStatuses);
  }, [clearAllTimers, resetCounts]);

  // Cleanup on unmount
  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  // Stop log streaming when test run ends
  useEffect(() => {
    if (activeTestRun !== "running") {
      if (logIntervalRef.current) clearInterval(logIntervalRef.current);
      if (elapsedIntervalRef.current) clearInterval(elapsedIntervalRef.current);
    }
  }, [activeTestRun]);

  const isRunning = activeTestRun === "running";
  const passRate =
    totalTests > 0 ? ((passedCount / totalTests) * 100).toFixed(1) : "0.0";

  const formatElapsed = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  return (
    <main className="min-h-screen bg-[#09090b] text-zinc-100 pt-20 pb-32">
      {/* Background grid */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(16,185,129,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.8) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="mb-12"
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-2 mb-4">
            <div className="h-px w-8 bg-emerald-500/60" />
            <span className="text-[10px] font-mono text-emerald-400 tracking-widest uppercase">
              Automation Suite
            </span>
            <div className="h-px flex-1 bg-zinc-800" />
            <span className="text-[10px] font-mono text-zinc-600">
              {CANDIDATE_NAME} · {CANDIDATE_TITLE} · {CANDIDATE_COMPANY}
            </span>
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-4"
          >
            High-Throughput{" "}
            <span className="text-emerald-400">Automation Suite</span>
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="text-zinc-400 text-lg leading-relaxed max-w-2xl"
          >
            Real-time test orchestration across Playwright, Selenium, JMeter, Postman, and Cypress.
            Watch the pipeline execute live, monitor pass rates, and stream assertion logs as they happen.
          </motion.p>
        </motion.div>

        {/* Stat Cards */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
          className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10"
        >
          <StatCard
            label="Tests Run"
            value={totalTests.toLocaleString("en-US")}
            sub="this session"
            color="text-cyan-400"
            icon={Activity}
          />
          <StatCard
            label="Passed"
            value={passedCount.toLocaleString("en-US")}
            sub="assertions green"
            color="text-emerald-400"
            icon={CheckCircle}
          />
          <StatCard
            label="Failed"
            value={failedCount.toLocaleString("en-US")}
            sub="assertions red"
            color="text-red-400"
            icon={XCircle}
          />
          <StatCard
            label="Pass Rate"
            value={`${passRate}%`}
            sub={`elapsed ${formatElapsed(elapsed)}`}
            color="text-amber-400"
            icon={Zap}
          />
        </motion.div>

        {/* Control Panel + Pipeline */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={fadeInUp}
          className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 p-6 mb-8 shadow-[0_4px_32px_rgba(0,0,0,0.3)]"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-lg font-semibold text-white mb-1 flex items-center gap-2">
                <GitBranch className="w-5 h-5 text-emerald-400" />
                DevOps Pipeline Gate
              </h2>
              <p className="text-xs font-mono text-zinc-500">
                Lint → Unit → Mutation → API Integration → E2E → Security
              </p>
            </div>

            {/* Control Buttons */}
            <div className="flex items-center gap-3">
              <motion.button
                onClick={startTestRun}
                disabled={isRunning}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold font-mono transition-all duration-200 ${
                  isRunning
                    ? "bg-zinc-800 text-zinc-600 cursor-not-allowed"
                    : "bg-emerald-500 text-black hover:bg-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_28px_rgba(16,185,129,0.5)]"
                }`}
                whileHover={!isRunning ? { scale: 1.03 } : {}}
                whileTap={!isRunning ? { scale: 0.97 } : {}}
              >
                <Play className="w-4 h-4" />
                {isRunning ? "Running..." : "Start Run"}
              </motion.button>

              <motion.button
                onClick={stopTestRun}
                disabled={!isRunning}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold font-mono border transition-all duration-200 ${
                  !isRunning
                    ? "border-zinc-800 text-zinc-700 cursor-not-allowed"
                    : "border-amber-500/50 text-amber-400 hover:bg-amber-500/10"
                }`}
                whileHover={isRunning ? { scale: 1.03 } : {}}
                whileTap={isRunning ? { scale: 0.97 } : {}}
              >
                <Square className="w-4 h-4" />
                Stop
              </motion.button>

              <motion.button
                onClick={resetTestRun}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold font-mono border border-zinc-700/60 text-zinc-400 hover:text-zinc-200 hover:border-zinc-600 transition-all duration-200"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </motion.button>
            </div>
          </div>

          {/* Status badge */}
          <div className="flex items-center gap-3 mb-6">
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-mono ${
                activeTestRun === "running"
                  ? "border-amber-500/40 bg-amber-500/10 text-amber-400"
                  : activeTestRun === "passed"
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                  : activeTestRun === "failed"
                  ? "border-red-500/40 bg-red-500/10 text-red-400"
                  : "border-zinc-700/40 bg-zinc-900/40 text-zinc-500"
              }`}
            >
              {activeTestRun === "running" && (
                <motion.div
                  animate={{ scale: [1, 1.4, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="w-1.5 h-1.5 rounded-full bg-amber-400"
                />
              )}
              {activeTestRun === "passed" && <CheckCircle className="w-3.5 h-3.5" />}
              {activeTestRun === "failed" && <XCircle className="w-3.5 h-3.5" />}
              {activeTestRun === "idle" && <Clock className="w-3.5 h-3.5" />}
              <span className="uppercase tracking-wider">
                {activeTestRun === "idle" ? "Awaiting Trigger" : activeTestRun}
              </span>
            </div>
            {isRunning && activeStage && (
              <span className="text-[10px] font-mono text-zinc-500">
                Active gate:{" "}
                <span className="text-amber-400">
                  {PIPELINE_STAGES.find((s) => s.id === activeStage)?.label ?? activeStage}
                </span>
              </span>
            )}
          </div>

          <ConveyorPipeline stageStatuses={stageStatuses} activeStage={activeStage} />
        </motion.div>

        {/* Terminal */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={slideInLeft}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Terminal className="w-5 h-5 text-cyan-400" />
              Live Test Stream
            </h2>
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-mono text-zinc-600">
                {terminalLogs.length} lines
              </span>
              <button
                onClick={clearLogs}
                className="text-[10px] font-mono text-zinc-600 hover:text-zinc-400 transition-colors"
              >
                clear
              </button>
            </div>
          </div>
          <AdvancedTerminal logs={terminalLogs} isRunning={isRunning} />
        </motion.div>

        {/* Skills Matrix */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={staggerContainer}
          className="mb-12"
        >
          <motion.div variants={fadeInUp} className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <div className="h-px w-8 bg-emerald-500/60" />
              <span className="text-[10px] font-mono text-emerald-400 tracking-widest uppercase">
                Skills Matrix
              </span>
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-white mb-2">
              Automation Tool Proficiency
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed max-w-xl">
              Hands-on expertise across the full automation stack, from browser-level E2E to
              distributed load generation and API contract validation.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {AUTOMATION_TOOLS.map((tool, i) => (
              <SkillBar key={tool.name} tool={tool} index={i} />
            ))}
          </div>
        </motion.div>

        {/* Framework deep-dive */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={staggerContainer}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12"
        >
          {/* Playwright deep-dive */}
          <motion.div
            variants={slideInLeft}
            className="rounded-2xl border border-emerald-500/20 bg-zinc-900/40 p-6"
          >
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                <span className="text-lg">🎭</span>
              </div>
              <div>
                <div className="text-sm font-semibold text-emerald-400">Playwright</div>
                <div className="text-[10px] font-mono text-zinc-500">Primary E2E Framework</div>
              </div>
            </div>

            <div className="space-y-3">
              {[
                { label: "Cross-browser coverage", value: "Chrome, Firefox, Safari, Edge" },
                { label: "Test architecture", value: "Page Object Model + Fixtures" },
                { label: "CI integration", value: "GitHub Actions, Jenkins, GitLab CI" },
                { label: "Reporting", value: "Allure, HTML Reporter, Slack webhooks" },
                { label: "Special capabilities", value: "Visual regression, API mocking, tracing" },
              ].map((item) => (
                <div key={item.label} className="flex items-start justify-between gap-4 py-2 border-b border-zinc-800/60 last:border-0">
                  <span className="text-[11px] font-mono text-zinc-500 shrink-0">{item.label}</span>
                  <span className="text-[11px] font-mono text-zinc-300 text-right">{item.value}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* JMeter deep-dive */}
          <motion.div
            variants={slideInRight}
            className="rounded-2xl border border-amber-500/20 bg-zinc-900/40 p-6"
          >
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
                <span className="text-lg">⚡</span>
              </div>
              <div>
                <div className="text-sm font-semibold text-amber-400">JMeter</div>
                <div className="text-[10px] font-mono text-zinc-500">Performance Testing Engine</div>
              </div>
            </div>

            <div className="space-y-3">
              {[
                { label: "Max concurrent users", value: "10,000+ VUs (distributed)" },
                { label: "Load profiles", value: "Ramp-up, spike, soak, stress" },
                { label: "Protocols", value: "HTTP/S, WebSocket, gRPC, JDBC" },
                { label: "Monitoring", value: "Grafana + InfluxDB real-time" },
                { label: "Thresholds", value: "P99 < 500ms, error rate < 1%" },
              ].map((item) => (
                <div key={item.label} className="flex items-start justify-between gap-4 py-2 border-b border-zinc-800/60 last:border-0">
                  <span className="text-[11px] font-mono text-zinc-500 shrink-0">{item.label}</span>
                  <span className="text-[11px] font-mono text-zinc-300 text-right">{item.value}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={fadeInUp}
          className="rounded-2xl border border-zinc-800/60 bg-gradient-to-br from-zinc-900/80 to-zinc-900/40 p-8 text-center relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent pointer-events-none" />
          <div className="relative">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-[10px] font-mono tracking-widest uppercase mb-4">
              <Shield className="w-3 h-3" />
              Quality at Scale
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">
              Ready to explore the full pipeline?
            </h3>
            <p className="text-zinc-400 text-sm mb-6 max-w-md mx-auto leading-relaxed">
              Head to the Pipeline Gate to trigger chaos events, inject faults, and watch the
              system respond in real time.
            </p>
            <motion.a
              href="/pipeline"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 text-black font-semibold text-sm hover:bg-emerald-400 transition-all duration-200 shadow-[0_0_24px_rgba(16,185,129,0.3)]"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
            >
              Open Pipeline Gate
              <ChevronRight className="w-4 h-4" />
            </motion.a>
          </div>
        </motion.div>
      </div>
    </main>
  );
}