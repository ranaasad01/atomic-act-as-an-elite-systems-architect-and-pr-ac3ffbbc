import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type ChaosEvent = {
  id: string;
  type: "network" | "cpu" | "memory" | "disk" | "latency";
  severity: "low" | "medium" | "high" | "critical";
  timestamp: number;
  description: string;
};

export type TerminalLog = {
  id: string;
  timestamp: number;
  level: "info" | "warn" | "error" | "success" | "debug";
  source: string;
  message: string;
};

export type TestRun = {
  id: string;
  name: string;
  status: "idle" | "running" | "passed" | "failed" | "aborted";
  startedAt: number;
  duration: number;
};

export type SystemState = {
  // Metrics
  systemHealth: number;
  p99Latency: number;
  passedCount: number;
  failedCount: number;
  throughputRps: number;
  flakinessIndex: number;
  cpuUsage: number;
  memoryUsage: number;
  packetLoss: number;
  jitterMs: number;

  // Active state
  activeTestRun: TestRun | null;
  chaosEvents: ChaosEvent[];
  terminalLogs: TerminalLog[];
  isChaosActive: boolean;
  faultInjected: boolean;

  // Chaos controls
  networkThrottle: number;
  cpuStarvation: number;

  // Actions
  triggerChaosEvent: (type: ChaosEvent["type"], severity: ChaosEvent["severity"]) => void;
  injectFault: (description: string) => void;
  streamTerminalLog: (log: Omit<TerminalLog, "id" | "timestamp">) => void;
  setNetworkThrottle: (value: number) => void;
  setCpuStarvation: (value: number) => void;
  startTestRun: (name: string) => void;
  completeTestRun: (passed: boolean) => void;
  resetChaos: () => void;
  tickMetrics: () => void;
};

let logCounter = 0;
let chaosCounter = 0;

export const useSystemStore = create<SystemState>()(
  subscribeWithSelector((set, get) => ({
    systemHealth: 98,
    p99Latency: 142,
    passedCount: 1847,
    failedCount: 23,
    throughputRps: 2400,
    flakinessIndex: 2.3,
    cpuUsage: 34,
    memoryUsage: 58,
    packetLoss: 0,
    jitterMs: 0,
    activeTestRun: null,
    chaosEvents: [],
    terminalLogs: [],
    isChaosActive: false,
    faultInjected: false,
    networkThrottle: 0,
    cpuStarvation: 0,

    triggerChaosEvent: (type, severity) => {
      const id = `chaos-${++chaosCounter}`;
      const descriptions: Record<string, string> = {
        network: "Network partition detected — packet routing degraded",
        cpu: "CPU spike injected — process scheduling disrupted",
        memory: "Memory pressure applied — GC thrashing initiated",
        disk: "Disk I/O saturation — write latency elevated",
        latency: "Artificial latency injected — P99 threshold breached",
      };
      const event: ChaosEvent = {
        id,
        type,
        severity,
        timestamp: Date.now(),
        description: descriptions[type] || "Unknown chaos event",
      };
      const healthDrop =
        severity === "critical" ? 18 : severity === "high" ? 10 : severity === "medium" ? 5 : 2;
      const latencySpike =
        severity === "critical" ? 800 : severity === "high" ? 400 : severity === "medium" ? 200 : 80;

      set((s) => ({
        chaosEvents: [event, ...s.chaosEvents].slice(0, 50),
        systemHealth: Math.max(10, s.systemHealth - healthDrop),
        p99Latency: Math.min(9999, s.p99Latency + latencySpike),
        isChaosActive: true,
        faultInjected: true,
      }));

      get().streamTerminalLog({
        level: severity === "critical" || severity === "high" ? "error" : "warn",
        source: "CHAOS_ENGINE",
        message: `[${severity.toUpperCase()}] ${event.description}`,
      });
    },

    injectFault: (description) => {
      set((s) => ({
        faultInjected: true,
        systemHealth: Math.max(5, s.systemHealth - 15),
        p99Latency: Math.min(9999, s.p99Latency + 600),
        failedCount: s.failedCount + 1,
      }));
      get().streamTerminalLog({
        level: "error",
        source: "FAULT_INJECTOR",
        message: `FAULT INJECTED: ${description}`,
      });
    },

    streamTerminalLog: (log) => {
      const id = `log-${++logCounter}`;
      const entry: TerminalLog = { ...log, id, timestamp: Date.now() };
      set((s) => ({
        terminalLogs: [entry, ...s.terminalLogs].slice(0, 200),
      }));
    },

    setNetworkThrottle: (value) => {
      set((s) => ({
        networkThrottle: value,
        packetLoss: value * 0.8,
        p99Latency: Math.max(80, s.p99Latency + value * 12),
        systemHealth: Math.max(10, 98 - value * 0.7 - s.cpuStarvation * 0.5),
      }));
    },

    setCpuStarvation: (value) => {
      set((s) => ({
        cpuStarvation: value,
        cpuUsage: Math.min(99, 34 + value * 0.65),
        systemHealth: Math.max(10, 98 - s.networkThrottle * 0.7 - value * 0.5),
        p99Latency: Math.max(80, s.p99Latency + value * 8),
      }));
    },

    startTestRun: (name) => {
      const run: TestRun = {
        id: `run-${Date.now()}`,
        name,
        status: "running",
        startedAt: Date.now(),
        duration: 0,
      };
      set({ activeTestRun: run });
      get().streamTerminalLog({
        level: "info",
        source: "TEST_RUNNER",
        message: `Starting test run: ${name}`,
      });
    },

    completeTestRun: (passed) => {
      const run = get().activeTestRun;
      if (!run) return;
      const duration = Date.now() - run.startedAt;
      set((s) => ({
        activeTestRun: {
          ...run,
          status: passed ? "passed" : "failed",
          duration,
        },
        passedCount: passed ? s.passedCount + 1 : s.passedCount,
        failedCount: passed ? s.failedCount : s.failedCount + 1,
      }));
      get().streamTerminalLog({
        level: passed ? "success" : "error",
        source: "TEST_RUNNER",
        message: `Test run ${passed ? "PASSED" : "FAILED"} in ${(duration / 1000).toFixed(2)}s`,
      });
    },

    resetChaos: () => {
      set({
        systemHealth: 98,
        p99Latency: 142,
        isChaosActive: false,
        faultInjected: false,
        networkThrottle: 0,
        cpuStarvation: 0,
        packetLoss: 0,
        jitterMs: 0,
        cpuUsage: 34,
      });
      get().streamTerminalLog({
        level: "success",
        source: "CHAOS_ENGINE",
        message: "Chaos reset — system stabilizing to baseline",
      });
    },

    tickMetrics: () => {
      set((s) => {
        const healthDrift = s.isChaosActive ? -0.5 : 0.2;
        const latencyDrift = s.isChaosActive ? 15 : -8;
        const rpsVariance = (Math.random() - 0.5) * 200;
        const flakinessVariance = (Math.random() - 0.5) * 0.4;

        return {
          systemHealth: Math.max(10, Math.min(100, s.systemHealth + healthDrift)),
          p99Latency: Math.max(80, Math.min(9999, s.p99Latency + latencyDrift + (Math.random() - 0.5) * 30)),
          throughputRps: Math.max(100, s.throughputRps + rpsVariance),
          flakinessIndex: Math.max(0, Math.min(100, s.flakinessIndex + flakinessVariance)),
          memoryUsage: Math.max(20, Math.min(95, s.memoryUsage + (Math.random() - 0.5) * 3)),
        };
      });
    },
  }))
);