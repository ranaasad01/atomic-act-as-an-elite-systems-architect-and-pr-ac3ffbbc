"use client";

import { motion, type Variants } from "framer-motion";
import {
  fadeInUp,
  fadeIn,
  staggerContainer,
  scaleIn,
  slideInLeft,
  slideInRight,
} from "@/lib/motion";
import { Shield, Zap, Activity, Terminal, GitBranch, Search, AlertTriangle, CheckCircle, Clock, BarChart2, Layers, Eye, Lock, FileCode, Star, ArrowRight, Circle, Check } from 'lucide-react';

// ─── Inline mock data ────────────────────────────────────────────────────────

const pillars = [
  {
    id: "shift-left",
    icon: GitBranch,
    color: "emerald",
    title: "Shift-Left Quality",
    tagline: "Catch defects at the source, not in production",
    description:
      "Embedding quality gates at every commit, pull request, and design review. Static analysis, contract testing, and mutation scoring run before a single line merges to main.",
    metrics: [
      { label: "Defect Escape Rate", value: "0.3%", delta: "-82%" },
      { label: "Mean Time to Detect", value: "4 min", delta: "-91%" },
      { label: "PR Rejection Rate", value: "12%", delta: "healthy" },
    ],
    practices: [
      "Pre-commit hooks with ESLint + Prettier + type-check",
      "Contract-first API design with Pact broker verification",
      "Mutation testing via Stryker with 85%+ kill-rate gate",
      "Architecture fitness functions in CI",
    ],
  },
  {
    id: "risk-based",
    icon: Shield,
    color: "cyan",
    title: "Risk-Based Test Selection",
    tagline: "Test smarter, not harder",
    description:
      "Prioritizing test execution by business impact, change velocity, and historical failure probability. A dynamic risk matrix re-ranks suites on every build.",
    metrics: [
      { label: "Suite Execution Time", value: "8 min", delta: "-67%" },
      { label: "Critical Path Coverage", value: "99.1%", delta: "+14%" },
      { label: "Flakiness Index", value: "0.8%", delta: "-94%" },
    ],
    practices: [
      "Change-impact analysis via AST diff to select relevant tests",
      "Historical failure-rate weighting in test scheduler",
      "Business-criticality tags driving parallel execution priority",
      "Quarantine pipeline for flaky test isolation and root-cause",
    ],
  },
  {
    id: "chaos",
    icon: AlertTriangle,
    color: "amber",
    title: "Chaos Engineering",
    tagline: "Build confidence through controlled failure",
    description:
      "Proactively injecting faults — network partitions, CPU spikes, pod kills, latency injection — to validate system resilience before incidents find you.",
    metrics: [
      { label: "MTTR (Mean Time to Recover)", value: "2.1 min", delta: "-78%" },
      { label: "Blast Radius Contained", value: "100%", delta: "target" },
      { label: "Chaos Experiments / Sprint", value: "14", delta: "+300%" },
    ],
    practices: [
      "Steady-state hypothesis definition before every experiment",
      "Litmus Chaos + custom k6 fault injection scripts",
      "Automated rollback triggers on SLO breach",
      "Game-day exercises with full incident simulation",
    ],
  },
  {
    id: "observability",
    icon: Eye,
    color: "violet",
    title: "Observability-Driven Testing",
    tagline: "Tests that listen to the system",
    description:
      "Coupling test assertions to real telemetry — traces, metrics, and logs — so every test validates not just output but system behavior under load.",
    metrics: [
      { label: "Trace Coverage", value: "94%", delta: "+41%" },
      { label: "Alert Signal-to-Noise", value: "9.2:1", delta: "+380%" },
      { label: "MTTD (Mean Time to Detect)", value: "47 sec", delta: "-88%" },
    ],
    practices: [
      "OpenTelemetry instrumentation across all services",
      "Playwright traces correlated with Jaeger spans",
      "Grafana dashboards as living test documentation",
      "Synthetic monitoring with SLO-aligned alert thresholds",
    ],
  },
];

const testingLayers = [
  {
    layer: "L0",
    name: "Static Analysis",
    tools: ["ESLint", "SonarQube", "Semgrep"],
    coverage: 100,
    speed: "< 30s",
    color: "#10b981",
    description: "Linting, type safety, security pattern scanning on every commit.",
  },
  {
    layer: "L1",
    name: "Unit & Mutation",
    tools: ["Jest", "Vitest", "Stryker"],
    coverage: 94,
    speed: "< 2 min",
    color: "#06b6d4",
    description: "Isolated logic verification with mutation score gate at 85%.",
  },
  {
    layer: "L2",
    name: "Contract Testing",
    tools: ["Pact", "Schemathesis"],
    coverage: 88,
    speed: "< 3 min",
    color: "#8b5cf6",
    description: "Consumer-driven contracts verified against provider stubs.",
  },
  {
    layer: "L3",
    name: "API Integration",
    tools: ["Postman", "Newman", "k6"],
    coverage: 91,
    speed: "< 5 min",
    color: "#f59e0b",
    description: "Full request/response validation with schema and SLA assertions.",
  },
  {
    layer: "L4",
    name: "E2E & Visual",
    tools: ["Playwright", "Cypress", "Percy"],
    coverage: 82,
    speed: "< 12 min",
    color: "#ef4444",
    description: "Critical user journeys with pixel-diff visual regression.",
  },
  {
    layer: "L5",
    name: "Performance & Chaos",
    tools: ["JMeter", "k6", "Litmus"],
    coverage: 76,
    speed: "< 20 min",
    color: "#ec4899",
    description: "Load, stress, soak, and fault-injection under production-like conditions.",
  },
];

const frameworkPhases = [
  {
    phase: "01",
    title: "Discovery & Risk Mapping",
    duration: "Sprint 0",
    activities: [
      "Stakeholder interviews to identify business-critical flows",
      "Threat modeling and attack surface analysis",
      "Historical defect clustering to find hotspots",
      "Test strategy document with risk matrix",
    ],
    output: "Risk-ranked test charter + coverage targets",
  },
  {
    phase: "02",
    title: "Foundation & Toolchain",
    duration: "Sprint 1-2",
    activities: [
      "CI/CD pipeline integration with quality gates",
      "Test data management strategy and factory setup",
      "Environment parity validation (dev → staging → prod)",
      "Observability stack wiring (traces, metrics, logs)",
    ],
    output: "Automated pipeline with L0-L2 gates active",
  },
  {
    phase: "03",
    title: "Coverage Expansion",
    duration: "Sprint 3-6",
    activities: [
      "API contract library build-out with Pact broker",
      "E2E scenario mapping from user story acceptance criteria",
      "Performance baseline establishment with k6",
      "Security scanning integration (SAST + DAST)",
    ],
    output: "Full L0-L5 pyramid operational, dashboards live",
  },
  {
    phase: "04",
    title: "Chaos & Resilience",
    duration: "Sprint 7-8",
    activities: [
      "Steady-state hypothesis definition for all critical services",
      "Chaos experiment library: network, CPU, memory, pod failure",
      "Game-day simulation with incident response team",
      "Runbook automation for common failure patterns",
    ],
    output: "Resilience score baseline + chaos calendar",
  },
  {
    phase: "05",
    title: "Continuous Optimization",
    duration: "Ongoing",
    activities: [
      "Flakiness regression tracking and quarantine automation",
      "Test ROI analysis: cost-per-defect-caught metrics",
      "AI-assisted test generation for new feature coverage",
      "Quarterly chaos game days and SLO review",
    ],
    output: "Self-healing test suite with continuous improvement loop",
  },
];

const toolEcosystem = [
  { category: "E2E Automation", tools: ["Playwright", "Cypress", "Selenium Grid"], accent: "emerald" },
  { category: "API Testing", tools: ["Postman", "Newman", "REST Assured", "Schemathesis"], accent: "cyan" },
  { category: "Performance", tools: ["Apache JMeter", "k6", "Gatling", "Locust"], accent: "amber" },
  { category: "Security", tools: ["OWASP ZAP", "Burp Suite", "Semgrep", "Trivy"], accent: "red" },
  { category: "Chaos Engineering", tools: ["Litmus Chaos", "Chaos Monkey", "Toxiproxy"], accent: "violet" },
  { category: "Observability", tools: ["Grafana", "Prometheus", "Jaeger", "OpenTelemetry"], accent: "pink" },
  { category: "CI/CD", tools: ["GitHub Actions", "Jenkins", "Docker", "Kubernetes"], accent: "blue" },
  { category: "Contract Testing", tools: ["Pact", "Spring Cloud Contract", "Dredd"], accent: "teal" },
];

const accentMap: Record<string, string> = {
  emerald: "border-emerald-500/30 bg-emerald-500/5 text-emerald-400",
  cyan: "border-cyan-500/30 bg-cyan-500/5 text-cyan-400",
  amber: "border-amber-500/30 bg-amber-500/5 text-amber-400",
  red: "border-red-500/30 bg-red-500/5 text-red-400",
  violet: "border-violet-500/30 bg-violet-500/5 text-violet-400",
  pink: "border-pink-500/30 bg-pink-500/5 text-pink-400",
  blue: "border-blue-500/30 bg-blue-500/5 text-blue-400",
  teal: "border-teal-500/30 bg-teal-500/5 text-teal-400",
};

const pillarsColorMap: Record<string, { border: string; bg: string; text: string; glow: string; badge: string }> = {
  emerald: {
    border: "border-emerald-500/30",
    bg: "bg-emerald-500/10",
    text: "text-emerald-400",
    glow: "shadow-[0_0_24px_rgba(16,185,129,0.15)]",
    badge: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  },
  cyan: {
    border: "border-cyan-500/30",
    bg: "bg-cyan-500/10",
    text: "text-cyan-400",
    glow: "shadow-[0_0_24px_rgba(6,182,212,0.15)]",
    badge: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
  },
  amber: {
    border: "border-amber-500/30",
    bg: "bg-amber-500/10",
    text: "text-amber-400",
    glow: "shadow-[0_0_24px_rgba(245,158,11,0.15)]",
    badge: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  },
  violet: {
    border: "border-violet-500/30",
    bg: "bg-violet-500/10",
    text: "text-violet-400",
    glow: "shadow-[0_0_24px_rgba(139,92,246,0.15)]",
    badge: "bg-violet-500/20 text-violet-300 border-violet-500/30",
  },
};

// ─── Sub-components ──────────────────────────────────────────────────────────

function CoverageBar({ value, color }: { value: number; color: string }) {
  return (
    <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        whileInView={{ width: `${value}%` }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
        className="h-full rounded-full"
        style={{ backgroundColor: color }}
      />
    </div>
  );
}

const cardVariant: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

// ─── Page ────────────────────────────────────────────────────────────────────

export default function MethodologyPage() {
  return (
    <main className="min-h-screen bg-[#09090b] text-zinc-100 overflow-x-hidden">
      {/* Grid overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(16,185,129,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.03) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="max-w-4xl"
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-6">
            <div className="h-px w-8 bg-emerald-500/60" />
            <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
              Deep-Tech Testing Methodology
            </span>
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-balance mb-6"
          >
            Engineering Quality
            <br />
            <span className="text-emerald-400">From First Principles</span>
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="text-lg text-zinc-400 leading-relaxed max-w-2xl mb-10 text-pretty"
          >
            A systematic, data-driven approach to software quality that combines
            shift-left practices, risk-based prioritization, chaos engineering, and
            observability-driven validation. Built for teams that treat quality as a
            product feature, not an afterthought.
          </motion.p>

          {/* Quick stats */}
          <motion.div
            variants={staggerContainer}
            className="grid grid-cols-2 sm:grid-cols-4 gap-4"
          >
            {[
              { label: "Test Layers", value: "6", unit: "pyramid" },
              { label: "Avg Coverage", value: "88%", unit: "across L0-L5" },
              { label: "Defect Escape", value: "0.3%", unit: "production" },
              { label: "Pipeline Gate", value: "< 8 min", unit: "full suite" },
            ].map((stat) => (
              <motion.div
                key={stat.label}
                variants={cardVariant}
                className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-4 backdrop-blur-sm"
              >
                <div className="text-2xl font-bold text-emerald-400 font-mono">
                  {stat.value}
                </div>
                <div className="text-xs text-zinc-500 mt-1">{stat.label}</div>
                <div className="text-[10px] font-mono text-zinc-600 mt-0.5">
                  {stat.unit}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Decorative glow */}
        <div className="absolute top-20 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      </section>

      {/* Four Pillars */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="mb-12">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px w-8 bg-emerald-500/60" />
              <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
                Core Pillars
              </span>
            </div>
            <h2 className="text-3xl font-bold tracking-tight">
              Four Pillars of Quality Engineering
            </h2>
            <p className="text-zinc-400 mt-2 max-w-xl text-pretty">
              Each pillar addresses a distinct failure mode in modern software delivery.
              Together they form a closed-loop quality system.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {pillars.map((pillar, i) => {
              const Icon = pillar.icon;
              const c = pillarsColorMap[pillar.color];
              return (
                <motion.div
                  key={pillar.id}
                  variants={cardVariant}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  className={`relative bg-zinc-900/60 border ${c.border} rounded-2xl p-6 backdrop-blur-sm ${c.glow} overflow-hidden`}
                >
                  {/* Background accent */}
                  <div
                    className={`absolute top-0 right-0 w-32 h-32 ${c.bg} rounded-full blur-2xl pointer-events-none`}
                  />

                  <div className="relative z-10">
                    <div className="flex items-start justify-between mb-4">
                      <div
                        className={`w-10 h-10 rounded-xl ${c.bg} border ${c.border} flex items-center justify-center`}
                      >
                        <Icon className={`w-5 h-5 ${c.text}`} />
                      </div>
                      <span
                        className={`text-[10px] font-mono px-2 py-1 rounded-full border ${c.badge}`}
                      >
                        PILLAR {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <h3 className={`text-xl font-bold mb-1 ${c.text}`}>
                      {pillar.title}
                    </h3>
                    <p className="text-xs font-mono text-zinc-500 mb-3">
                      {pillar.tagline}
                    </p>
                    <p className="text-sm text-zinc-400 leading-relaxed mb-5">
                      {pillar.description}
                    </p>

                    {/* Metrics row */}
                    <div className="grid grid-cols-3 gap-3 mb-5">
                      {pillar.metrics.map((m) => (
                        <div
                          key={m.label}
                          className="bg-zinc-950/60 rounded-lg p-3 border border-zinc-800/40"
                        >
                          <div className={`text-lg font-bold font-mono ${c.text}`}>
                            {m.value}
                          </div>
                          <div className="text-[10px] text-zinc-500 leading-tight mt-0.5">
                            {m.label}
                          </div>
                          <div
                            className={`text-[10px] font-mono mt-1 ${
                              m.delta.startsWith("-")
                                ? "text-emerald-400"
                                : m.delta.startsWith("+")
                                ? "text-cyan-400"
                                : "text-zinc-600"
                            }`}
                          >
                            {m.delta}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Practices */}
                    <ul className="space-y-2">
                      {pillar.practices.map((p) => (
                        <li key={p} className="flex items-start gap-2 text-xs text-zinc-400">
                          <Check className={`w-3.5 h-3.5 mt-0.5 flex-shrink-0 ${c.text}`} />
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </section>

      {/* Testing Pyramid */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="mb-12">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px w-8 bg-cyan-500/60" />
              <span className="text-xs font-mono text-cyan-400 tracking-widest uppercase">
                Test Architecture
              </span>
            </div>
            <h2 className="text-3xl font-bold tracking-tight">
              Six-Layer Testing Pyramid
            </h2>
            <p className="text-zinc-400 mt-2 max-w-xl text-pretty">
              Each layer has a defined scope, toolchain, and coverage target. Faster
              layers gate slower ones, keeping the pipeline under 8 minutes end-to-end.
            </p>
          </motion.div>

          <div className="space-y-3">
            {testingLayers.map((layer, i) => (
              <motion.div
                key={layer.layer}
                variants={cardVariant}
                whileHover={{ x: 4, transition: { duration: 0.2 } }}
                className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-5 backdrop-blur-sm flex flex-col sm:flex-row sm:items-center gap-4"
              >
                {/* Layer badge */}
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 font-mono font-bold text-sm border"
                  style={{
                    backgroundColor: `${layer.color}15`,
                    borderColor: `${layer.color}40`,
                    color: layer.color,
                  }}
                >
                  {layer.layer}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-semibold text-zinc-100">{layer.name}</span>
                    <div className="flex flex-wrap gap-1">
                      {layer.tools.map((t) => (
                        <span
                          key={t}
                          className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700/50"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-zinc-500 mb-2">{layer.description}</p>
                  <CoverageBar value={layer.coverage} color={layer.color} />
                </div>

                {/* Stats */}
                <div className="flex sm:flex-col items-center sm:items-end gap-4 sm:gap-1 flex-shrink-0">
                  <div
                    className="text-lg font-bold font-mono"
                    style={{ color: layer.color }}
                  >
                    {layer.coverage}%
                  </div>
                  <div className="text-[10px] font-mono text-zinc-600">{layer.speed}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Implementation Framework */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="mb-12">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px w-8 bg-violet-500/60" />
              <span className="text-xs font-mono text-violet-400 tracking-widest uppercase">
                Implementation Roadmap
              </span>
            </div>
            <h2 className="text-3xl font-bold tracking-tight">
              From Zero to Quality Engineering
            </h2>
            <p className="text-zinc-400 mt-2 max-w-xl text-pretty">
              A phased rollout that delivers value at each sprint while building toward
              a fully autonomous quality system.
            </p>
          </motion.div>

          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-violet-500/40 via-emerald-500/20 to-transparent hidden sm:block" />

            <div className="space-y-6">
              {frameworkPhases.map((phase, i) => (
                <motion.div
                  key={phase.phase}
                  variants={cardVariant}
                  className="relative sm:pl-16"
                >
                  {/* Phase dot */}
                  <div className="absolute left-3.5 top-5 w-5 h-5 rounded-full bg-zinc-900 border-2 border-violet-500/60 hidden sm:flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-violet-400" />
                  </div>

                  <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-6 backdrop-blur-sm hover:border-violet-500/30 transition-colors duration-300">
                    <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <span className="text-xs font-mono text-violet-400 tracking-widest">
                            PHASE {phase.phase}
                          </span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-500 border border-zinc-700/50">
                            {phase.duration}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-zinc-100">
                          {phase.title}
                        </h3>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <div className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest mb-2">
                          Activities
                        </div>
                        <ul className="space-y-1.5">
                          {phase.activities.map((a) => (
                            <li
                              key={a}
                              className="flex items-start gap-2 text-xs text-zinc-400"
                            >
                              <ArrowRight className="w-3 h-3 mt-0.5 flex-shrink-0 text-violet-400" />
                              {a}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="flex flex-col justify-end">
                        <div className="text-[10px] font-mono text-zinc-600 uppercase tracking-widest mb-2">
                          Deliverable
                        </div>
                        <div className="bg-violet-500/10 border border-violet-500/20 rounded-lg p-3 text-xs text-violet-300 font-mono">
                          {phase.output}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* Tool Ecosystem */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="mb-12">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px w-8 bg-amber-500/60" />
              <span className="text-xs font-mono text-amber-400 tracking-widest uppercase">
                Tool Ecosystem
              </span>
            </div>
            <h2 className="text-3xl font-bold tracking-tight">
              Full-Stack QE Toolchain
            </h2>
            <p className="text-zinc-400 mt-2 max-w-xl text-pretty">
              Carefully selected tools that integrate cleanly, produce actionable
              signals, and scale with team growth.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {toolEcosystem.map((cat) => {
              const cls = accentMap[cat.accent] ?? accentMap["emerald"];
              return (
                <motion.div
                  key={cat.category}
                  variants={cardVariant}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  className={`bg-zinc-900/60 border rounded-xl p-4 backdrop-blur-sm ${cls.split(" ")[0]}`}
                >
                  <div
                    className={`text-[10px] font-mono tracking-widest uppercase mb-3 ${cls.split(" ")[2]}`}
                  >
                    {cat.category}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {cat.tools.map((tool) => (
                      <span
                        key={tool}
                        className={`text-xs px-2 py-1 rounded-lg border ${cls}`}
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </section>

      {/* Quality Principles */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="mb-12">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px w-8 bg-emerald-500/60" />
              <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
                Engineering Principles
              </span>
            </div>
            <h2 className="text-3xl font-bold tracking-tight">
              The Philosophy Behind the Practice
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Star,
                title: "Tests as Contracts",
                body: "Every test is a formal contract between the system and its users. A passing test is a promise kept. A failing test is a broken promise caught before it reaches production.",
              },
              {
                icon: Activity,
                title: "Telemetry Over Intuition",
                body: "Gut feelings about quality are replaced by data. Flakiness rates, coverage deltas, mutation scores, and latency percentiles drive every prioritization decision.",
              },
              {
                icon: Lock,
                title: "Security is a Test Case",
                body: "OWASP Top 10 checks, dependency audits, and secrets scanning are first-class citizens in the pipeline, not a separate security team's problem.",
              },
              {
                icon: Layers,
                title: "Pyramid Over Ice Cream Cone",
                body: "Fast, cheap unit tests at the base. Slow, expensive E2E tests at the tip. Inverting this ratio is the single biggest source of slow, flaky pipelines.",
              },
              {
                icon: Terminal,
                title: "Automation is a Product",
                body: "Test code is production code. It gets code reviews, refactoring, documentation, and on-call ownership. Treating it as a second-class citizen creates technical debt that compounds.",
              },
              {
                icon: Zap,
                title: "Fail Fast, Recover Faster",
                body: "The goal is not zero failures but minimal blast radius and maximum recovery speed. Chaos engineering builds the muscle memory to recover gracefully under pressure.",
              },
            ].map((principle) => {
              const Icon = principle.icon;
              return (
                <motion.div
                  key={principle.title}
                  variants={cardVariant}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  className="bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-6 backdrop-blur-sm hover:border-emerald-500/20 transition-colors duration-300"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-emerald-400" />
                  </div>
                  <h3 className="font-bold text-zinc-100 mb-2">{principle.title}</h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">{principle.body}</p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={fadeInUp}
          className="relative bg-gradient-to-br from-emerald-950/40 via-zinc-900/60 to-zinc-900/60 border border-emerald-500/20 rounded-3xl p-10 md:p-16 text-center overflow-hidden"
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.08),transparent_70%)] pointer-events-none" />
          <div className="relative z-10">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mx-auto mb-6">
              <Shield className="w-7 h-7 text-emerald-400" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4 text-balance">
              Ready to Engineer Quality at Scale?
            </h2>
            <p className="text-zinc-400 max-w-xl mx-auto mb-8 text-pretty leading-relaxed">
              This methodology has been battle-tested across production systems at
              DaticsAI. Let us bring the same rigor to your engineering organization.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <a
                href="mailto:raomuhammadali@example.com"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition-all duration-200 shadow-[0_0_24px_rgba(16,185,129,0.3)] hover:shadow-[0_0_32px_rgba(16,185,129,0.5)]"
              >
                Start a Conversation
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="/automation"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-semibold text-sm border border-zinc-700/60 transition-all duration-200"
              >
                View Automation Suite
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </motion.div>
      </section>
    </main>
  );
}