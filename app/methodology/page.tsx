"use client";

import { useState, useEffect, useRef } from "react";
import { motion, useInView, useMotionValue, useSpring, type Variants } from "framer-motion";
import {
  CANDIDATE_NAME,
  CANDIDATE_TITLE,
  CANDIDATE_COMPANY,
} from "@/lib/data";
import {
  fadeInUp,
  fadeIn,
  staggerContainer,
  scaleIn,
  slideInLeft,
  slideInRight,
} from "@/lib/motion";
import { FlaskConical, GitBranch, Shield, Zap, Activity, CheckCircle, AlertTriangle, BarChart2, Code2, Layers, Target, TrendingUp, Award, Clock, ChevronRight, Terminal, Cpu, Database, Lock } from 'lucide-react';

// ─── Inline mock data ────────────────────────────────────────────────────────

const methodologyPillars = [
  {
    id: "property-based",
    icon: FlaskConical,
    color: "emerald",
    title: "Property-Based Testing",
    subtitle: "Invariant-Driven Verification",
    theory: `Property-Based Testing (PBT) shifts the burden of test-case authorship from the engineer to a generative engine. Rather than specifying concrete inputs, the engineer declares invariants — universal truths that must hold for all valid inputs. The framework (Hypothesis, fast-check, QuickCheck) then synthesizes thousands of edge-case inputs automatically, shrinking failures to their minimal reproducible form.`,
    formula: "∀ x ∈ Domain(f) : P(f(x)) = true",
    formulaLabel: "Universal Invariant",
    bullets: [
      "Hypothesis (Python) for stateful machine testing",
      "fast-check (TypeScript) for API contract fuzzing",
      "Shrinking: auto-minimizes failing inputs to root cause",
      "Stateful models: simulate user session sequences",
    ],
    accent: "#10b981",
  },
  {
    id: "mutation",
    icon: GitBranch,
    color: "amber",
    title: "Mutation Testing",
    subtitle: "Test Suite Adequacy Scoring",
    theory: `Mutation Testing evaluates the quality of a test suite by injecting deliberate faults (mutants) into the source code and measuring how many are detected (killed). A high Mutation Score indicates that the suite is sensitive to real defects, not merely achieving line coverage. Tools like Stryker (JS/TS) and mutmut (Python) automate mutant generation across arithmetic, logical, and boundary operators.`,
    formula: "MS = (K ÷ D) × 100",
    formulaLabel: "Mutation Score",
    formulaBreakdown: [
      { symbol: "MS", meaning: "Mutation Score (%)" },
      { symbol: "K", meaning: "Killed Mutants" },
      { symbol: "D", meaning: "Total Detectable Mutants" },
    ],
    bullets: [
      "Stryker Mutator for TypeScript/JavaScript suites",
      "mutmut for Python Django/FastAPI services",
      "Equivalent mutant filtering via AST analysis",
      "CI gate: MS ≥ 75% required to merge",
    ],
    accent: "#f59e0b",
  },
  {
    id: "flakiness",
    icon: Activity,
    color: "cyan",
    title: "Flakiness Regression Index",
    subtitle: "Variance-Model Stability Scoring",
    theory: `The Flakiness Regression Index (FRI) quantifies test-suite instability using a rolling variance model over N consecutive runs. A test is classified as flaky when its pass-rate variance exceeds a threshold σ². The FRI aggregates per-test variance into a suite-level score, enabling trend detection and regression alerting before flakiness degrades CI reliability.`,
    formula: "FRI = (1/N) Σ Var(rᵢ)",
    formulaLabel: "Flakiness Regression Index",
    formulaBreakdown: [
      { symbol: "FRI", meaning: "Suite Flakiness Score" },
      { symbol: "N", meaning: "Number of Tests" },
      { symbol: "Var(rᵢ)", meaning: "Pass-Rate Variance of Test i" },
    ],
    bullets: [
      "Rolling 30-run window per test case",
      "Quarantine gate: FRI > 0.12 triggers isolation",
      "Root-cause tagging: timing, env, data, network",
      "Trend dashboard with exponential smoothing",
    ],
    accent: "#06b6d4",
  },
];

const sparklineData = [
  [0.02, 0.03, 0.01, 0.04, 0.02, 0.08, 0.03, 0.02, 0.01, 0.02],
  [0.15, 0.12, 0.18, 0.22, 0.19, 0.25, 0.21, 0.17, 0.14, 0.11],
  [0.31, 0.28, 0.35, 0.29, 0.33, 0.38, 0.42, 0.36, 0.31, 0.28],
];

const sparklineLabels = ["Stable Suite", "Moderate Flakiness", "High Flakiness"];
const sparklineColors = ["#10b981", "#f59e0b", "#ef4444"];

const philosophyTimeline = [
  {
    year: "2019",
    title: "Test Pyramid Fundamentals",
    description:
      "Adopted Mike Cohn's Test Pyramid as the foundational architecture. Established 70/20/10 ratio of unit, integration, and E2E tests across all projects. Eliminated over-reliance on brittle UI tests.",
    icon: Layers,
    side: "left",
    tags: ["Unit Testing", "TDD", "JUnit", "pytest"],
  },
  {
    year: "2020",
    title: "Shift-Left Quality Engineering",
    description:
      "Embedded QA into sprint planning and design reviews. Introduced BDD with Gherkin specifications co-authored by product, dev, and QA. Reduced defect escape rate by 40% in first quarter.",
    icon: Target,
    side: "right",
    tags: ["BDD", "Cucumber", "Gherkin", "Shift-Left"],
  },
  {
    year: "2021",
    title: "API Contract Testing at Scale",
    description:
      "Implemented Pact-based consumer-driven contract testing across 12 microservices. Eliminated integration environment dependency for contract verification. Reduced integration test cycle from 4 hours to 18 minutes.",
    icon: Code2,
    side: "left",
    tags: ["Pact", "Contract Testing", "OpenAPI", "Postman"],
  },
  {
    year: "2022",
    title: "Performance Engineering Discipline",
    description:
      "Built performance testing as a first-class CI gate using k6 and JMeter. Defined SLOs for P50/P95/P99 latency and throughput. Caught 3 critical regressions before production deployment.",
    icon: TrendingUp,
    side: "right",
    tags: ["k6", "JMeter", "SLO", "P99 Latency"],
  },
  {
    year: "2023",
    title: "Chaos Engineering Integration",
    description:
      "Introduced chaos experiments using Chaos Monkey principles in staging environments. Validated system resilience against network partitions, pod failures, and latency injection. Improved MTTR by 60%.",
    icon: Zap,
    side: "left",
    tags: ["Chaos Engineering", "Resilience", "MTTR", "Fault Injection"],
  },
  {
    year: "2024",
    title: "AI-Augmented Quality at DaticsAI",
    description:
      "Pioneering ML-assisted test generation and anomaly detection for AI/ML pipelines at DaticsAI. Building property-based tests for model inference endpoints and data validation contracts for training pipelines.",
    icon: Cpu,
    side: "right",
    tags: ["AI Testing", "ML Pipelines", "DaticsAI", "Hypothesis"],
  },
];

const certifications = [
  {
    name: "ISTQB Foundation Level",
    issuer: "ISTQB",
    year: "2020",
    status: "certified",
    color: "#10b981",
  },
  {
    name: "Playwright Certified Practitioner",
    issuer: "Microsoft",
    year: "2022",
    status: "certified",
    color: "#06b6d4",
  },
  {
    name: "AWS Certified Developer",
    issuer: "Amazon Web Services",
    year: "2023",
    status: "certified",
    color: "#f59e0b",
  },
  {
    name: "Certified Agile Tester",
    issuer: "iSQI",
    year: "2021",
    status: "certified",
    color: "#8b5cf6",
  },
];

const experiences = [
  {
    company: "DaticsAI",
    role: "SQA Engineer",
    period: "2023 — Present",
    location: "Lahore, Pakistan",
    type: "Full-Time",
    description:
      "Leading quality engineering for AI/ML-powered SaaS products. Architecting end-to-end test automation frameworks for data pipelines, model inference APIs, and React frontends. Driving shift-left quality culture across cross-functional squads.",
    achievements: [
      "Built Playwright E2E suite covering 340+ test cases with 94% pass rate in CI",
      "Designed k6 performance harness validating ML inference endpoints at 500 RPS",
      "Reduced regression cycle from 6 hours to 42 minutes via parallel test sharding",
      "Implemented Pact contract tests across 8 microservices, eliminating integration env dependency",
      "Introduced mutation testing (Stryker) — raised suite adequacy score from 61% to 83%",
      "Built real-time flakiness dashboard tracking 400+ tests with automated quarantine",
    ],
    stack: ["Playwright", "k6", "Pact", "Stryker", "Python", "TypeScript", "Docker", "GitHub Actions"],
    accent: "#10b981",
    featured: true,
  },
  {
    company: "TechVentures Pvt Ltd",
    role: "QA Engineer",
    period: "2021 — 2023",
    location: "Lahore, Pakistan",
    type: "Full-Time",
    description:
      "Owned QA for a fintech platform processing 50K+ daily transactions. Built API automation suite from scratch using Postman/Newman and Python requests. Collaborated with DevOps to integrate quality gates into Jenkins pipelines.",
    achievements: [
      "Automated 280 API test cases covering payment, KYC, and reporting endpoints",
      "Reduced manual regression effort by 70% through Cypress UI automation",
      "Implemented JMeter load tests validating 1000 concurrent users at P99 < 800ms",
      "Established defect triage SLA reducing critical bug resolution time by 45%",
      "Mentored 2 junior QA engineers in automation best practices",
    ],
    stack: ["Cypress", "Postman", "JMeter", "Python", "Jenkins", "JIRA"],
    accent: "#06b6d4",
    featured: false,
  },
  {
    company: "SoftEdge Solutions",
    role: "Junior QA Analyst",
    period: "2019 — 2021",
    location: "Lahore, Pakistan",
    type: "Full-Time",
    description:
      "Started QA career testing e-commerce and CMS platforms. Progressed from manual testing to building first automation scripts. Developed strong foundation in test design techniques, defect lifecycle, and Agile ceremonies.",
    achievements: [
      "Executed 1200+ manual test cases across web and mobile platforms",
      "Wrote first Selenium automation scripts reducing smoke test time by 50%",
      "Maintained test documentation in TestRail with 100% traceability to requirements",
      "Participated in ISTQB Foundation certification training program",
    ],
    stack: ["Selenium", "TestRail", "JIRA", "Postman", "SQL"],
    accent: "#8b5cf6",
    featured: false,
  },
];

const skillTags = [
  { label: "Playwright", weight: 5, color: "#10b981" },
  { label: "Cypress", weight: 4, color: "#10b981" },
  { label: "Selenium", weight: 3, color: "#10b981" },
  { label: "k6", weight: 4, color: "#f59e0b" },
  { label: "JMeter", weight: 4, color: "#f59e0b" },
  { label: "Postman", weight: 5, color: "#06b6d4" },
  { label: "Pact", weight: 3, color: "#06b6d4" },
  { label: "Python", weight: 5, color: "#8b5cf6" },
  { label: "TypeScript", weight: 4, color: "#8b5cf6" },
  { label: "Docker", weight: 4, color: "#64748b" },
  { label: "GitHub Actions", weight: 4, color: "#64748b" },
  { label: "Jenkins", weight: 3, color: "#64748b" },
  { label: "Stryker", weight: 3, color: "#f59e0b" },
  { label: "Hypothesis", weight: 3, color: "#f59e0b" },
  { label: "BDD", weight: 4, color: "#10b981" },
  { label: "TDD", weight: 4, color: "#10b981" },
  { label: "Chaos Eng.", weight: 3, color: "#ef4444" },
  { label: "ISTQB", weight: 3, color: "#06b6d4" },
  { label: "SQL", weight: 3, color: "#64748b" },
  { label: "REST APIs", weight: 5, color: "#06b6d4" },
];

// ─── Sub-components (inline) ─────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-4">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
      <span className="text-[10px] font-mono text-emerald-400 tracking-widest uppercase">
        {children}
      </span>
    </div>
  );
}

function InlineSparkline({
  data,
  color,
  label,
}: {
  data: number[];
  color: string;
  label: string;
}) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 0.01;
  const w = 80;
  const h = 28;
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / range) * h;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="flex items-center gap-2">
      <svg width={w} height={h} className="overflow-visible">
        <polyline
          points={pts}
          fill="none"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.85}
        />
        <circle
          cx={(data.length - 1) / (data.length - 1) * w}
          cy={h - ((data[data.length - 1] - min) / range) * h}
          r="2.5"
          fill={color}
        />
      </svg>
      <span className="text-[10px] font-mono text-zinc-500">{label}</span>
    </div>
  );
}

const formulaReveal: Variants = {
  hidden: { opacity: 0, scale: 0.85, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: "easeOut" },
  },
};

function FormulaBlock({
  formula,
  label,
  breakdown,
  accent,
}: {
  formula: string;
  label: string;
  breakdown?: { symbol: string; meaning: string }[];
  accent: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <motion.div
      ref={ref}
      variants={formulaReveal}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
      className="my-6 rounded-xl border border-white/10 bg-zinc-900/60 backdrop-blur-sm overflow-hidden"
    >
      <div
        className="px-4 py-2 border-b border-white/5 flex items-center gap-2"
        style={{ borderLeftColor: accent, borderLeftWidth: 3 }}
      >
        <Terminal className="w-3 h-3 text-zinc-500" />
        <span className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase">
          {label}
        </span>
      </div>
      <div className="px-6 py-5">
        <div
          className="text-2xl font-mono font-bold tracking-tight text-center mb-4"
          style={{ color: accent }}
        >
          {formula}
        </div>
        {breakdown && breakdown.length > 0 && (
          <div className="flex flex-wrap gap-3 justify-center">
            {breakdown.map((b) => (
              <div
                key={b.symbol}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/5 border border-white/8"
              >
                <span
                  className="text-xs font-mono font-bold"
                  style={{ color: accent }}
                >
                  {b.symbol}
                </span>
                <span className="text-[10px] text-zinc-400">{b.meaning}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

function SkillTagCloud() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 60, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 60, damping: 20 });

  const [positions] = useState(() =>
    skillTags.map((_, i) => {
      const angle = (i / skillTags.length) * 2 * Math.PI;
      const radius = 38 + (i % 3) * 12;
      return {
        x: 50 + radius * Math.cos(angle),
        y: 50 + radius * Math.sin(angle) * 0.55,
        z: Math.sin(angle * 2) * 20,
      };
    })
  );

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    mouseX.set(((e.clientX - cx) / rect.width) * 30);
    mouseY.set(((e.clientY - cy) / rect.height) * 20);
  }

  function handleMouseLeave() {
    mouseX.set(0);
    mouseY.set(0);
  }

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full h-[420px] select-none cursor-crosshair"
      style={{ perspective: "800px" }}
    >
      {/* Ambient glow */}
      <div className="absolute inset-0 rounded-2xl bg-radial-[ellipse_at_center] from-emerald-500/5 via-transparent to-transparent pointer-events-none" />
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-32 h-32 rounded-full bg-emerald-500/5 border border-emerald-500/10 blur-xl" />
      </div>

      {skillTags.map((tag, i) => {
        const pos = positions[i];
        const fontSize = 10 + (tag.weight - 1) * 2;
        const opacity = 0.55 + (tag.weight / 5) * 0.45;

        return (
          <motion.div
            key={tag.label}
            className="absolute font-mono font-semibold rounded-full px-3 py-1 border cursor-default"
            style={{
              left: `${pos.x}%`,
              top: `${pos.y}%`,
              fontSize,
              color: tag.color,
              borderColor: `${tag.color}30`,
              backgroundColor: `${tag.color}10`,
              opacity,
              transform: "translate(-50%, -50%)",
              x: springX,
              y: springY,
              zIndex: Math.round(pos.z + 20),
            }}
            whileHover={{
              scale: 1.25,
              opacity: 1,
              zIndex: 50,
              transition: { duration: 0.2 },
            }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{
              opacity,
              scale: 1,
              transition: { delay: i * 0.04, duration: 0.5, ease: "easeOut" },
            }}
          >
            {tag.label}
          </motion.div>
        );
      })}
    </div>
  );
}

function PillarCard({ pillar, index }: { pillar: typeof methodologyPillars[0]; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const Icon = pillar.icon;
  const isLeft = index % 2 === 0;

  return (
    <motion.div
      variants={isLeft ? slideInLeft : slideInRight}
      className="relative"
    >
      <div
        className="rounded-2xl border border-white/8 bg-zinc-900/50 backdrop-blur-sm overflow-hidden hover:border-white/15 transition-all duration-300 shadow-[0_2px_8px_rgba(0,0,0,0.3),0_16px_48px_-16px_rgba(0,0,0,0.4)]"
        style={{ borderLeftColor: `${pillar.accent}40`, borderLeftWidth: 3 }}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-white/5 flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
              style={{ backgroundColor: `${pillar.accent}15`, border: `1px solid ${pillar.accent}30` }}
            >
              <Icon className="w-5 h-5" style={{ color: pillar.accent }} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-zinc-100 tracking-tight">
                {pillar.title}
              </h3>
              <p className="text-xs font-mono text-zinc-500 mt-0.5">{pillar.subtitle}</p>
            </div>
          </div>
          <button
            onClick={() => setExpanded((v) => !v)}
            className="flex-shrink-0 w-7 h-7 rounded-lg bg-white/5 border border-white/8 flex items-center justify-center text-zinc-500 hover:text-zinc-200 hover:bg-white/10 transition-all duration-200"
            aria-label={expanded ? "Collapse" : "Expand"}
          >
            <ChevronRight
              className="w-3.5 h-3.5 transition-transform duration-300"
              style={{ transform: expanded ? "rotate(90deg)" : "rotate(0deg)" }}
            />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          <p className="text-sm text-zinc-400 leading-relaxed mb-4">{pillar.theory}</p>

          <FormulaBlock
            formula={pillar.formula}
            label={pillar.formulaLabel}
            breakdown={pillar.formulaBreakdown}
            accent={pillar.accent}
          />

          {/* Inline sparklines for FRI */}
          {pillar.id === "flakiness" && (
            <div className="mb-4 p-4 rounded-xl bg-black/30 border border-white/5">
              <div className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase mb-3">
                FRI Distribution Examples
              </div>
              <div className="space-y-2">
                {sparklineData.map((d, i) => (
                  <InlineSparkline
                    key={sparklineLabels[i]}
                    data={d}
                    color={sparklineColors[i]}
                    label={`${sparklineLabels[i]} (FRI ≈ ${(d.reduce((a, b) => a + b, 0) / d.length).toFixed(3)})`}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Bullets */}
          <motion.div
            initial={false}
            animate={{ height: expanded ? "auto" : 0, opacity: expanded ? 1 : 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <ul className="space-y-2 pt-2">
              {pillar.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2.5 text-sm text-zinc-400">
                  <CheckCircle
                    className="w-3.5 h-3.5 mt-0.5 flex-shrink-0"
                    style={{ color: pillar.accent }}
                  />
                  {b}
                </li>
              ))}
            </ul>
          </motion.div>

          {!expanded && (
            <button
              onClick={() => setExpanded(true)}
              className="mt-2 text-[11px] font-mono tracking-wider transition-colors duration-200"
              style={{ color: pillar.accent }}
            >
              EXPAND DETAILS →
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function TimelineItem({
  item,
  index,
}: {
  item: typeof philosophyTimeline[0];
  index: number;
}) {
  const Icon = item.icon;
  const isLeft = item.side === "left";

  return (
    <motion.div
      variants={isLeft ? slideInLeft : slideInRight}
      className={`flex gap-6 md:gap-0 ${isLeft ? "md:flex-row" : "md:flex-row-reverse"} items-start`}
    >
      {/* Content */}
      <div className={`flex-1 ${isLeft ? "md:pr-10 md:text-right" : "md:pl-10 md:text-left"}`}>
        <div
          className={`inline-flex items-center gap-2 mb-2 ${isLeft ? "md:flex-row-reverse" : ""}`}
        >
          <span className="text-[10px] font-mono text-zinc-500 tracking-widest">{item.year}</span>
          <span className="w-1 h-1 rounded-full bg-zinc-600" />
        </div>
        <h3 className="text-base font-semibold text-zinc-100 tracking-tight mb-2">
          {item.title}
        </h3>
        <p className="text-sm text-zinc-400 leading-relaxed mb-3">{item.description}</p>
        <div className={`flex flex-wrap gap-1.5 ${isLeft ? "md:justify-end" : "justify-start"}`}>
          {item.tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-zinc-800/80 border border-zinc-700/50 text-zinc-400"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Center node */}
      <div className="hidden md:flex flex-col items-center flex-shrink-0">
        <div className="w-10 h-10 rounded-full bg-zinc-900 border-2 border-emerald-500/40 flex items-center justify-center shadow-[0_0_16px_rgba(16,185,129,0.15)]">
          <Icon className="w-4 h-4 text-emerald-400" />
        </div>
      </div>

      {/* Spacer for opposite side */}
      <div className="flex-1 hidden md:block" />
    </motion.div>
  );
}

function ExperienceCard({ exp, index }: { exp: typeof experiences[0]; index: number }) {
  return (
    <motion.div
      variants={fadeInUp}
      className={`relative rounded-2xl border overflow-hidden transition-all duration-300 ${
        exp.featured
          ? "border-emerald-500/25 bg-gradient-to-br from-zinc-900/80 via-zinc-900/60 to-emerald-950/20 shadow-[0_4px_24px_rgba(16,185,129,0.08),0_24px_64px_-24px_rgba(0,0,0,0.5)]"
          : "border-white/8 bg-zinc-900/50 shadow-[0_2px_8px_rgba(0,0,0,0.3)]"
      } hover:border-white/15`}
    >
      {exp.featured && (
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />
      )}

      {/* Top bar */}
      <div
        className="px-6 py-5 border-b border-white/5"
        style={{ borderLeftColor: `${exp.accent}50`, borderLeftWidth: 4 }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-lg font-bold text-zinc-100 tracking-tight">{exp.company}</h3>
              {exp.featured && (
                <span className="px-2 py-0.5 rounded-full text-[9px] font-mono tracking-widest bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 uppercase">
                  Current
                </span>
              )}
            </div>
            <p className="text-sm font-semibold" style={{ color: exp.accent }}>
              {exp.role}
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs font-mono text-zinc-400">{exp.period}</div>
            <div className="text-[10px] font-mono text-zinc-600 mt-0.5">{exp.location}</div>
            <div
              className="mt-1 inline-block px-2 py-0.5 rounded text-[9px] font-mono border"
              style={{ color: exp.accent, borderColor: `${exp.accent}30`, backgroundColor: `${exp.accent}10` }}
            >
              {exp.type}
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="px-6 py-5">
        <p className="text-sm text-zinc-400 leading-relaxed mb-5">{exp.description}</p>

        {/* Achievements */}
        <div className="mb-5">
          <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-3">
            Key Achievements
          </div>
          <ul className="space-y-2">
            {exp.achievements.map((a) => (
              <li key={a} className="flex items-start gap-2.5 text-sm text-zinc-300">
                <CheckCircle
                  className="w-3.5 h-3.5 mt-0.5 flex-shrink-0"
                  style={{ color: exp.accent }}
                />
                {a}
              </li>
            ))}
          </ul>
        </div>

        {/* Stack */}
        <div>
          <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-2">
            Tech Stack
          </div>
          <div className="flex flex-wrap gap-1.5">
            {exp.stack.map((s) => (
              <span
                key={s}
                className="px-2.5 py-1 rounded-lg text-[10px] font-mono border"
                style={{
                  color: exp.accent,
                  borderColor: `${exp.accent}25`,
                  backgroundColor: `${exp.accent}08`,
                }}
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function MethodologyPage() {
  const [activeTab, setActiveTab] = useState<"pillars" | "timeline" | "experience">("pillars");

  return (
    <main className="min-h-screen bg-[#09090b] text-zinc-100 relative overflow-x-hidden">
      {/* Grid matrix overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(16,185,129,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.03) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Ambient glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-emerald-500/4 blur-[120px] rounded-full pointer-events-none z-0" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-24">

        {/* ── Hero Header ── */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="mb-16"
        >
          <motion.div variants={fadeIn}>
            <SectionLabel>Deep-Tech Testing Methodology</SectionLabel>
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-balance mb-5"
          >
            The{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
              Quality Ledger
            </span>
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="text-lg text-zinc-400 leading-relaxed max-w-2xl text-pretty mb-8"
          >
            A rigorous, first-principles approach to software quality engineering. Every methodology
            here is grounded in formal theory, validated by production data, and continuously
            refined through empirical feedback loops.
          </motion.p>

          {/* Stats row */}
          <motion.div
            variants={staggerContainer}
            className="flex flex-wrap gap-4"
          >
            {[
              { label: "Years Engineering Quality", value: "5+", icon: Clock, color: "#10b981" },
              { label: "Test Cases Automated", value: "1,200+", icon: CheckCircle, color: "#06b6d4" },
              { label: "Mutation Score Achieved", value: "83%", icon: GitBranch, color: "#f59e0b" },
              { label: "CI Cycle Reduction", value: "88%", icon: TrendingUp, color: "#8b5cf6" },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  variants={scaleIn}
                  whileHover={{ scale: 1.03, y: -2 }}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl bg-zinc-900/60 border border-white/8 backdrop-blur-sm"
                >
                  <Icon className="w-4 h-4 flex-shrink-0" style={{ color: stat.color }} />
                  <div>
                    <div className="text-lg font-bold text-zinc-100 leading-none">{stat.value}</div>
                    <div className="text-[10px] font-mono text-zinc-500 mt-0.5">{stat.label}</div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </motion.div>

        {/* ── Tab Navigation ── */}
        <motion.div
          variants={fadeIn}
          initial="hidden"
          animate="visible"
          className="flex gap-1 p-1 rounded-xl bg-zinc-900/60 border border-white/8 backdrop-blur-sm mb-12 w-fit"
        >
          {(["pillars", "timeline", "experience"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-xs font-mono tracking-widest uppercase transition-all duration-200 ${
                activeTab === tab
                  ? "bg-emerald-500/20 border border-emerald-500/30 text-emerald-400"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {tab === "pillars" && "Methodology Pillars"}
              {tab === "timeline" && "Philosophy Timeline"}
              {tab === "experience" && "Experience Ledger"}
            </button>
          ))}
        </motion.div>

        {/* ── PILLARS TAB ── */}
        {activeTab === "pillars" && (
          <div className="space-y-12">
            {/* Methodology cards */}
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              className="grid grid-cols-1 gap-8"
            >
              {methodologyPillars.map((pillar, i) => (
                <PillarCard key={pillar.id} pillar={pillar} index={i} />
              ))}
            </motion.div>

            {/* Skill Tag Cloud */}
            <motion.div
              variants={fadeInUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              className="rounded-2xl border border-white/8 bg-zinc-900/40 backdrop-blur-sm overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
                <div>
                  <SectionLabel>Skill Constellation</SectionLabel>
                  <h2 className="text-lg font-semibold text-zinc-100 tracking-tight">
                    Interactive Expertise Map
                  </h2>
                </div>
                <div className="text-[10px] font-mono text-zinc-600">
                  Move cursor to rotate
                </div>
              </div>
              <SkillTagCloud />
            </motion.div>

            {/* Certifications */}
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
            >
              <motion.div variants={fadeIn} className="mb-6">
                <SectionLabel>Certifications</SectionLabel>
                <h2 className="text-2xl font-bold text-zinc-100 tracking-tight">
                  Professional Credentials
                </h2>
              </motion.div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {certifications.map((cert) => (
                  <motion.div
                    key={cert.name}
                    variants={scaleIn}
                    whileHover={{ scale: 1.03, y: -3 }}
                    className="rounded-xl border border-white/8 bg-zinc-900/60 p-4 hover:border-white/15 transition-all duration-300"
                    style={{ borderTopColor: `${cert.color}40`, borderTopWidth: 2 }}
                  >
                    <Award className="w-5 h-5 mb-3" style={{ color: cert.color }} />
                    <div className="text-sm font-semibold text-zinc-200 leading-snug mb-1">
                      {cert.name}
                    </div>
                    <div className="text-[10px] font-mono text-zinc-500">{cert.issuer}</div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-[10px] font-mono text-zinc-600">{cert.year}</span>
                      <span
                        className="px-2 py-0.5 rounded-full text-[9px] font-mono tracking-widest border"
                        style={{
                          color: cert.color,
                          borderColor: `${cert.color}30`,
                          backgroundColor: `${cert.color}10`,
                        }}
                      >
                        CERTIFIED
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        )}

        {/* ── TIMELINE TAB ── */}
        {activeTab === "timeline" && (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="relative"
          >
            <motion.div variants={fadeIn} className="mb-10">
              <SectionLabel>Testing Philosophy Evolution</SectionLabel>
              <h2 className="text-3xl font-bold text-zinc-100 tracking-tight mb-3">
                From Manual to Chaos Engineering
              </h2>
              <p className="text-zinc-400 text-sm leading-relaxed max-w-xl">
                A chronological ledger of methodology adoption, philosophy shifts, and
                engineering milestones across a 5-year quality engineering career.
              </p>
            </motion.div>

            {/* Timeline vertical line */}
            <div className="hidden md:block absolute left-1/2 top-48 bottom-0 w-px bg-gradient-to-b from-emerald-500/40 via-emerald-500/20 to-transparent -translate-x-1/2" />

            <div className="space-y-10">
              {philosophyTimeline.map((item, i) => (
                <TimelineItem key={item.year + item.title} item={item} index={i} />
              ))}
            </div>

            {/* Bottom CTA */}
            <motion.div
              variants={fadeInUp}
              className="mt-16 text-center"
            >
              <div className="inline-flex flex-col items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-emerald-400" />
                </div>
                <p className="text-sm text-zinc-400 max-w-sm text-center">
                  The journey continues. Currently exploring AI-augmented test generation
                  and model quality validation at DaticsAI.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* ── EXPERIENCE TAB ── */}
        {activeTab === "experience" && (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
          >
            <motion.div variants={fadeIn} className="mb-10">
              <SectionLabel>Experience Ledger</SectionLabel>
              <h2 className="text-3xl font-bold text-zinc-100 tracking-tight mb-3">
                Professional History
              </h2>
              <p className="text-zinc-400 text-sm leading-relaxed max-w-xl">
                Five years of progressive quality engineering responsibility, from manual
                test execution to architecting enterprise-scale automation frameworks.
              </p>
            </motion.div>

            <div className="space-y-8">
              {experiences.map((exp, i) => (
                <ExperienceCard key={exp.company + exp.period} exp={exp} index={i} />
              ))}
            </div>

            {/* Summary metrics */}
            <motion.div
              variants={fadeInUp}
              className="mt-12 rounded-2xl border border-white/8 bg-zinc-900/40 backdrop-blur-sm p-6"
            >
              <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-5">
                Career Impact Summary
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {[
                  { label: "Companies", value: "3", sub: "across fintech, AI, e-commerce" },
                  { label: "Tests Automated", value: "1,200+", sub: "unit, integration, E2E" },
                  { label: "Avg CI Speedup", value: "6.8x", sub: "vs. baseline on join" },
                  { label: "Defect Escape Rate", value: "-62%", sub: "avg reduction per role" },
                ].map((m) => (
                  <div key={m.label} className="text-center">
                    <div className="text-2xl font-bold text-emerald-400 mb-1">{m.value}</div>
                    <div className="text-xs font-semibold text-zinc-300 mb-0.5">{m.label}</div>
                    <div className="text-[10px] text-zinc-600">{m.sub}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* ── Bottom CTA strip ── */}
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="mt-20 rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-950/30 via-zinc-900/60 to-zinc-900/40 backdrop-blur-sm p-8 relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent" />
          <div className="absolute -right-16 -top-16 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h3 className="text-xl font-bold text-zinc-100 tracking-tight mb-2">
                Ready to engineer quality at scale?
              </h3>
              <p className="text-sm text-zinc-400 max-w-md">
                Explore the live automation suite and chaos engineering pipeline, or reach out
                to discuss how these methodologies can transform your quality practice.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href="/automation"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-black text-sm font-semibold hover:bg-emerald-400 transition-all duration-200 shadow-[0_0_20px_rgba(16,185,129,0.3)]"
              >
                <Zap className="w-4 h-4" />
                Automation Suite
              </a>
              <a
                href="/pipeline"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-200 text-sm font-semibold hover:bg-zinc-700 hover:border-zinc-600 transition-all duration-200"
              >
                <GitBranch className="w-4 h-4" />
                Pipeline Gate
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </main>
  );
}