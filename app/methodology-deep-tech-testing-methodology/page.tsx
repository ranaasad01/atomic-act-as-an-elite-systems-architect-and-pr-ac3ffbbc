"use client";

import { useState } from "react";
import { motion, type Variants } from "framer-motion";
import {
  fadeInUp,
  fadeIn,
  staggerContainer,
  scaleIn,
  slideInLeft,
  slideInRight,
} from "@/lib/motion";
import { Shield, Zap, Activity, GitBranch, Search, AlertTriangle, CheckCircle, Clock, BarChart2, Target, TrendingUp, ChevronRight, Terminal, Lock, FileCode, ArrowRight, Check, FlaskConical, Layers, BookOpen, Cpu } from 'lucide-react';
import { CANDIDATE_NAME, CANDIDATE_TITLE, CANDIDATE_COMPANY } from "@/lib/data";

// ─── Inline mock data ────────────────────────────────────────────────────────

const pillars = [
  {
    id: "shift-left",
    icon: GitBranch,
    color: "emerald",
    title: "Shift-Left Quality",
    tagline: "Catch defects at the source, not in production",
    description:
      "Embedding quality early in the SDLC by authoring test cases before or alongside development. At DaticsAI, Rao collaborates directly with developers and product stakeholders throughout the development lifecycle — spotting issues early and helping deliver smooth, reliable releases.",
    metrics: [
      { label: "Defect Escape Rate", value: "Low", delta: "Early detection" },
      { label: "Test Case Authoring", value: "Pre-Dev", delta: "Shift-left" },
      { label: "Dev Collaboration", value: "Daily", delta: "Core QA role" },
    ],
    practices: [
      "Test case authoring before or alongside feature development",
      "Continuous collaboration with developers and product stakeholders",
      "Functional, UI, and usability scenarios defined from requirements",
      "Bug reports with clear reproduction steps, expected vs actual results",
    ],
    accent: "#10b981",
    borderColor: "border-emerald-500",
    iconBg: "bg-emerald-500/20",
    iconColor: "text-emerald-400",
    tagColor: "text-emerald-400",
    metricValue: "text-emerald-400",
    chevronColor: "text-emerald-400",
  },
  {
    id: "risk-based",
    icon: Shield,
    color: "cyan",
    title: "Risk-Based Test Selection",
    tagline: "Prioritize critical flows — test smarter, not harder",
    description:
      "Focusing testing effort on the highest-risk, highest-impact user flows. On the Veridat Data Marketplace, Rao prioritized Stripe payment flows, KYC onboarding, role-based access control (RBAC), large file uploads, and cloud import workflows — ensuring critical paths received the deepest coverage.",
    metrics: [
      { label: "Critical Flow Coverage", value: "100%", delta: "Stripe, KYC, RBAC" },
      { label: "Platform Modules Tested", value: "3", delta: "Web, Desktop, Admin" },
      { label: "Issue Tracking", value: "ClickUp", delta: "Full lifecycle" },
    ],
    practices: [
      "Stripe payment & KYC flow validation for buyers and sellers",
      "Role-based access control (RBAC) and session handling verification",
      "Large file upload, folder handling, and cloud import (Google Drive, OneDrive)",
      "Admin-side validation and onboarding verification status checks",
    ],
    accent: "#06b6d4",
    borderColor: "border-cyan-500",
    iconBg: "bg-cyan-500/20",
    iconColor: "text-cyan-400",
    tagColor: "text-cyan-400",
    metricValue: "text-cyan-400",
    chevronColor: "text-cyan-400",
  },
  {
    id: "resilience",
    icon: AlertTriangle,
    color: "amber",
    title: "Security & Resilience Testing",
    tagline: "Validate error handling and security boundaries",
    description:
      "Proactively testing security flows, error handling, and edge cases to ensure platform resilience. On Veridat, Rao validated malware scanning, encryption/decryption flows, OTP verification, session management, and error handling during dataset processing — ensuring the platform behaves correctly under adverse conditions.",
    metrics: [
      { label: "Security Flows Tested", value: "OTP, RBAC", delta: "Session handling" },
      { label: "Malware Scanning", value: "Validated", delta: "Encryption/decryption" },
      { label: "Error Handling", value: "Full", delta: "Dataset processing" },
    ],
    practices: [
      "OTP verification and session handling security flows",
      "Malware scanning and encryption/decryption validation",
      "Error handling during large dataset processing and cloud imports",
      "Download integrity checks and platform compatibility across OS",
    ],
    accent: "#f59e0b",
    borderColor: "border-amber-500",
    iconBg: "bg-amber-500/20",
    iconColor: "text-amber-400",
    tagColor: "text-amber-400",
    metricValue: "text-amber-400",
    chevronColor: "text-amber-400",
  },
  {
    id: "regression",
    icon: Activity,
    color: "violet",
    title: "Regression & Compatibility Testing",
    tagline: "Ensure stability across platforms and releases",
    description:
      "Systematic regression testing ensures that new changes don't break existing functionality. Rao conducted desktop testing across macOS, Linux, and Windows, and executed web and mobile regression suites to validate cross-platform compatibility on the Veridat platform.",
    metrics: [
      { label: "OS Platforms", value: "3", delta: "macOS, Linux, Win" },
      { label: "Regression Cycles", value: "Per Sprint", delta: "Agile cadence" },
      { label: "Mobile Testing", value: "Web + App", delta: "Functional & UI" },
    ],
    practices: [
      "Desktop testing across macOS, Linux, and Windows environments",
      "Web and mobile regression suites per sprint release cycle",
      "UI and usability validation across screen sizes and browsers",
      "Compatibility checks for cloud import connectors and file types",
    ],
    accent: "#8b5cf6",
    borderColor: "border-violet-500",
    iconBg: "bg-violet-500/20",
    iconColor: "text-violet-400",
    tagColor: "text-violet-400",
    metricValue: "text-violet-400",
    chevronColor: "text-violet-400",
  },
  {
    id: "performance",
    icon: Zap,
    color: "rose",
    title: "Performance & Load Testing",
    tagline: "Validate system behavior under stress",
    description:
      "Using JMeter to simulate realistic load scenarios and validate that the system meets performance SLAs. Performance testing on Veridat focused on large file upload throughput, API response times under concurrent users, and identifying bottlenecks before production releases.",
    metrics: [
      { label: "Tool", value: "JMeter", delta: "Load & stress" },
      { label: "Focus Area", value: "API + Upload", delta: "Throughput" },
      { label: "SLA Validation", value: "P99 Gates", delta: "Latency targets" },
    ],
    practices: [
      "JMeter load tests simulating concurrent user scenarios",
      "Large file upload throughput and API response time validation",
      "Bottleneck identification and performance regression detection",
      "P99 latency gate enforcement before production sign-off",
    ],
    accent: "#f43f5e",
    borderColor: "border-rose-500",
    iconBg: "bg-rose-500/20",
    iconColor: "text-rose-400",
    tagColor: "text-rose-400",
    metricValue: "text-rose-400",
    chevronColor: "text-rose-400",
  },
  {
    id: "automation",
    icon: Terminal,
    color: "sky",
    title: "E2E Test Automation (Playwright)",
    tagline: "Automate critical flows for continuous regression coverage",
    description:
      "Implementing Playwright-based E2E automation for critical user flows on the Veridat platform. Automation covers authentication, file uploads, cloud imports, payment flows, real-time chat, and admin panel operations — providing fast, reliable regression coverage on every release.",
    metrics: [
      { label: "Framework", value: "Playwright", delta: "E2E automation" },
      { label: "Coverage Scope", value: "Critical Flows", delta: "Auth, Pay, Upload" },
      { label: "Regression Speed", value: "Fast", delta: "CI-integrated" },
    ],
    practices: [
      "Playwright E2E automation for authentication and OTP flows",
      "File upload, cloud import, and download integrity automation",
      "Stripe payment and KYC onboarding automated regression",
      "Real-time chat and transactional notification flow validation",
    ],
    accent: "#0ea5e9",
    borderColor: "border-sky-500",
    iconBg: "bg-sky-500/20",
    iconColor: "text-sky-400",
    tagColor: "text-sky-400",
    metricValue: "text-sky-400",
    chevronColor: "text-sky-400",
  },
];

const MUTATION_FORMULA = {
  formula: "MS = (K ÷ D) × 100",
  breakdown: [
    { symbol: "MS", meaning: "Mutation Score (%)", color: "text-emerald-400" },
    { symbol: "K", meaning: "Killed Mutants", color: "text-cyan-400" },
    { symbol: "D", meaning: "Total Detectable Mutants", color: "text-amber-400" },
  ],
  example: { K: 87, D: 112, MS: 77.7 },
};

const FRI_FORMULA = {
  formula: "FRI = 0.024 × σ²",
  breakdown: [
    { symbol: "FRI", meaning: "Flakiness Regression Index", color: "text-emerald-400" },
    { symbol: "σ²", meaning: "Pass-rate variance over N runs", color: "text-cyan-400" },
    { symbol: "0.024", meaning: "Empirical sensitivity constant", color: "text-amber-400" },
  ],
  example: { sigma2: 3.8, FRI: 0.091 },
};

const TABS = [
  { id: "pillars", label: "Testing Pillars", icon: Layers },
  { id: "formulas", label: "Formulas & Math", icon: BarChart2 },
  { id: "skills", label: "Skills & Tools", icon: Target },
];

const SKILLS_DATA = [
  { name: "Manual Testing", level: 95, category: "Testing", color: "emerald" },
  { name: "Functional Testing", level: 95, category: "Testing", color: "emerald" },
  { name: "Regression Testing", level: 92, category: "Testing", color: "emerald" },
  { name: "Exploratory Testing", level: 90, category: "Testing", color: "cyan" },
  { name: "Usability Testing", level: 88, category: "Testing", color: "cyan" },
  { name: "Compatibility Testing", level: 88, category: "Testing", color: "cyan" },
  { name: "API Testing (Postman)", level: 93, category: "API", color: "amber" },
  { name: "Performance Testing (JMeter)", level: 82, category: "Performance", color: "amber" },
  { name: "Playwright E2E", level: 88, category: "Automation", color: "violet" },
  { name: "Bug Reporting (Jira/ClickUp)", level: 92, category: "Methodology", color: "rose" },
  { name: "SDLC", level: 90, category: "Methodology", color: "rose" },
  { name: "Agile / Scrum", level: 88, category: "Methodology", color: "sky" },
  { name: "Git Version Control", level: 85, category: "DevOps", color: "sky" },
  { name: "HTML / CSS / JavaScript", level: 80, category: "Development", color: "violet" },
  { name: "MySQL", level: 75, category: "Database", color: "amber" },
  { name: "MongoDB", level: 72, category: "Database", color: "amber" },
];

const colorMap: Record<string, string> = {
  emerald: "bg-emerald-500",
  cyan: "bg-cyan-500",
  amber: "bg-amber-500",
  violet: "bg-violet-500",
  rose: "bg-rose-500",
  sky: "bg-sky-500",
};

const textColorMap: Record<string, string> = {
  emerald: "text-emerald-400",
  cyan: "text-cyan-400",
  amber: "text-amber-400",
  violet: "text-violet-400",
  rose: "text-rose-400",
  sky: "text-sky-400",
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function DeepTechMethodologyPage() {
  const [activeTab, setActiveTab] = useState<"pillars" | "formulas" | "skills">("pillars");

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ── PAGE HEADER ─────────────────────────────────────────────────── */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="pt-28 pb-10"
        >
          <motion.div variants={fadeInUp} className="mb-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono tracking-widest uppercase">
              <BookOpen className="w-3 h-3" />
              DEEP-TECH METHODOLOGY
            </span>
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            className="text-3xl sm:text-4xl lg:text-5xl font-bold text-zinc-100 mb-4 leading-tight"
          >
            Testing Methodology
            <span className="block text-emerald-400">& Frameworks</span>
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="text-zinc-400 text-base leading-relaxed max-w-2xl"
          >
            A structured breakdown of the testing philosophies, mathematical models, and practical
            frameworks applied by {CANDIDATE_NAME} across the full software development lifecycle —
            from shift-left quality gates to E2E automation and performance validation.
          </motion.p>
        </motion.div>

        {/* ── NAVIGATION TABS ─────────────────────────────────────────────── */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="mb-10"
        >
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-1 flex gap-1 w-fit">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-emerald-500/20 border border-emerald-500/30 text-emerald-400"
                      : "text-zinc-500 hover:text-zinc-300 border border-transparent"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* ── TAB: TESTING PILLARS ─────────────────────────────────────────── */}
        {activeTab === "pillars" && (
          <motion.div
            key="pillars"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-20"
          >
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <motion.div
                  key={pillar.id}
                  variants={fadeInUp}
                  className={`relative bg-zinc-900/50 backdrop-blur-sm border border-zinc-800/60 rounded-2xl p-6 sm:p-8 border-l-4 ${pillar.borderColor} hover:border-zinc-700/60 transition-all duration-300 group`}
                >
                  {/* Icon + Title */}
                  <div className="flex items-start gap-4 mb-4">
                    <div className={`w-12 h-12 rounded-xl ${pillar.iconBg} border border-zinc-700/50 flex items-center justify-center flex-shrink-0`}>
                      <Icon className={`w-6 h-6 ${pillar.iconColor}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xl font-bold text-zinc-100 leading-tight">{pillar.title}</h3>
                      <p className={`text-sm ${pillar.tagColor} italic mt-1`}>{pillar.tagline}</p>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-zinc-300 leading-relaxed mb-5">
                    {pillar.description}
                  </p>

                  {/* Metrics Row */}
                  <div className="grid grid-cols-3 gap-2 mb-5">
                    {pillar.metrics.map((metric, mi) => (
                      <div
                        key={mi}
                        className="bg-zinc-900/60 rounded-lg p-3 text-center border border-zinc-800/40"
                      >
                        <div className={`text-sm font-bold ${pillar.metricValue} leading-tight`}>
                          {metric.value}
                        </div>
                        <div className="text-[10px] text-zinc-500 font-mono mt-0.5 leading-tight">
                          {metric.label}
                        </div>
                        <div className={`text-[10px] ${pillar.tagColor} mt-0.5 leading-tight`}>
                          {metric.delta}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Practices */}
                  <div className="space-y-2">
                    {pillar.practices.map((practice, pi) => (
                      <div key={pi} className="flex items-start gap-2">
                        <ChevronRight className={`w-4 h-4 ${pillar.chevronColor} flex-shrink-0 mt-0.5`} />
                        <span className="text-sm text-zinc-300 leading-relaxed">{practice}</span>
                      </div>
                    ))}
                  </div>

                  {/* Subtle glow on hover */}
                  <div
                    className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{
                      background: `radial-gradient(ellipse at top left, ${pillar.accent}08 0%, transparent 60%)`,
                    }}
                  />
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* ── TAB: FORMULAS & MATH ─────────────────────────────────────────── */}
        {activeTab === "formulas" && (
          <motion.div
            key="formulas"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="space-y-8 pb-20"
          >
            {/* Mutation Score */}
            <motion.div
              variants={fadeInUp}
              className="bg-zinc-900/50 backdrop-blur-sm border border-zinc-800/60 rounded-2xl p-6 sm:p-8 border-l-4 border-amber-500"
            >
              <div className="flex items-start gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-zinc-700/50 flex items-center justify-center flex-shrink-0">
                  <GitBranch className="w-6 h-6 text-amber-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-zinc-100">Mutation Testing</h3>
                  <p className="text-sm text-amber-400 italic mt-1">Test Suite Adequacy Scoring</p>
                </div>
              </div>

              <p className="text-sm text-zinc-300 leading-relaxed mb-6">
                Mutation Testing evaluates the quality of a test suite by injecting deliberate faults (mutants)
                into the source code and measuring how many are detected (killed). A high Mutation Score indicates
                that the suite is sensitive to real defects, not merely achieving line coverage.
              </p>

              {/* Formula Display */}
              <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-6 mb-6 text-center">
                <div className="font-mono text-2xl sm:text-3xl font-bold text-amber-400 mb-2">
                  {MUTATION_FORMULA.formula}
                </div>
                <div className="text-xs text-zinc-500 font-mono">Mutation Score Formula</div>
              </div>

              {/* Symbol Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                {MUTATION_FORMULA.breakdown.map((item) => (
                  <div key={item.symbol} className="bg-zinc-900/60 rounded-lg p-4 border border-zinc-800/40 text-center">
                    <div className={`text-xl font-bold font-mono ${item.color} mb-1`}>{item.symbol}</div>
                    <div className="text-xs text-zinc-400">{item.meaning}</div>
                  </div>
                ))}
              </div>

              {/* Example */}
              <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4">
                <div className="text-xs font-mono text-emerald-400 mb-2 uppercase tracking-wider">Live Example</div>
                <div className="font-mono text-sm text-zinc-300">
                  MS = ({MUTATION_FORMULA.example.K} ÷ {MUTATION_FORMULA.example.D}) × 100 ={" "}
                  <span className="text-emerald-400 font-bold">{MUTATION_FORMULA.example.MS}%</span>
                </div>
                <div className="text-xs text-zinc-500 mt-1">MS ≥ 75% required before release sign-off</div>
              </div>

              {/* Practices */}
              <div className="mt-6 space-y-2">
                {[
                  "Mutant operators: arithmetic (+ → -), logical (&& → ||), boundary (> → >=)",
                  "Equivalent mutant filtering to avoid false negatives in score calculation",
                  "Regression suite adequacy: MS ≥ 75% required before release sign-off",
                  "Applied to critical flows: authentication, payment, and data integrity paths",
                ].map((p, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <ChevronRight className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-zinc-300 leading-relaxed">{p}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Flakiness Regression Index */}
            <motion.div
              variants={fadeInUp}
              className="bg-zinc-900/50 backdrop-blur-sm border border-zinc-800/60 rounded-2xl p-6 sm:p-8 border-l-4 border-cyan-500"
            >
              <div className="flex items-start gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-cyan-500/20 border border-zinc-700/50 flex items-center justify-center flex-shrink-0">
                  <Activity className="w-6 h-6 text-cyan-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-zinc-100">Flakiness Regression Index</h3>
                  <p className="text-sm text-cyan-400 italic mt-1">Regression Stability Model</p>
                </div>
              </div>

              <p className="text-sm text-zinc-300 leading-relaxed mb-6">
                The Flakiness Regression Index (FRI) quantifies test-suite instability using a rolling variance
                model over N consecutive runs. A test is classified as flaky when its pass-rate variance exceeds
                threshold σ². The FRI aggregates per-test variance into a suite-level score, enabling trend
                detection and regression alerting before flakiness degrades release confidence.
              </p>

              {/* Formula Display */}
              <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-6 mb-6 text-center">
                <div className="font-mono text-2xl sm:text-3xl font-bold text-cyan-400 mb-2">
                  {FRI_FORMULA.formula}
                </div>
                <div className="text-xs text-zinc-500 font-mono">Flakiness Regression Index Formula</div>
              </div>

              {/* Symbol Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                {FRI_FORMULA.breakdown.map((item) => (
                  <div key={item.symbol} className="bg-zinc-900/60 rounded-lg p-4 border border-zinc-800/40 text-center">
                    <div className={`text-xl font-bold font-mono ${item.color} mb-1`}>{item.symbol}</div>
                    <div className="text-xs text-zinc-400">{item.meaning}</div>
                  </div>
                ))}
              </div>

              {/* Example */}
              <div className="bg-cyan-500/5 border border-cyan-500/20 rounded-xl p-4">
                <div className="text-xs font-mono text-cyan-400 mb-2 uppercase tracking-wider">Live Example</div>
                <div className="font-mono text-sm text-zinc-300">
                  FRI = 0.024 × {FRI_FORMULA.example.sigma2} ={" "}
                  <span className="text-cyan-400 font-bold">{FRI_FORMULA.example.FRI}</span>
                </div>
                <div className="text-xs text-zinc-500 mt-1">FRI &gt; 0.05 triggers flakiness alert and quarantine</div>
              </div>

              {/* Practices */}
              <div className="mt-6 space-y-2">
                {[
                  "Rolling variance model over N consecutive test runs",
                  "Per-test flakiness classification when pass-rate variance exceeds σ²",
                  "Suite-level FRI aggregation for trend detection and alerting",
                  "Flaky tests quarantined and re-evaluated before release sign-off",
                ].map((p, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <ChevronRight className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-zinc-300 leading-relaxed">{p}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* API Contract Invariant */}
            <motion.div
              variants={fadeInUp}
              className="bg-zinc-900/50 backdrop-blur-sm border border-zinc-800/60 rounded-2xl p-6 sm:p-8 border-l-4 border-emerald-500"
            >
              <div className="flex items-start gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-zinc-700/50 flex items-center justify-center flex-shrink-0">
                  <Shield className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-zinc-100">API Contract Invariant</h3>
                  <p className="text-sm text-emerald-400 italic mt-1">Postman-Driven Contract Verification</p>
                </div>
              </div>

              <p className="text-sm text-zinc-300 leading-relaxed mb-6">
                API Contract Testing ensures that every endpoint behaves exactly as specified — validating
                request/response schemas, data integrity, error handling, and edge cases. Using Postman
                collections, Rao systematically verifies API contracts across environments.
              </p>

              {/* Formula Display */}
              <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-6 mb-6 text-center">
                <div className="font-mono text-base sm:text-lg font-bold text-emerald-400 mb-2 break-all">
                  ∀ endpoint ∈ API : schema(response) ∧ status(200|4xx|5xx) = expected
                </div>
                <div className="text-xs text-zinc-500 font-mono">API Contract Invariant</div>
              </div>

              {/* Practices */}
              <div className="space-y-2">
                {[
                  "Postman collections for request/response validation and data integrity",
                  "Environment-chained API flows: auth → upload → payment → verify",
                  "Exploratory sessions targeting edge cases in KYC, Stripe, and RBAC flows",
                  "Error handling validation: malformed payloads, boundary inputs, timeout scenarios",
                ].map((p, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <ChevronRight className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-zinc-300 leading-relaxed">{p}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* ── TAB: SKILLS & TOOLS ──────────────────────────────────────────── */}
        {activeTab === "skills" && (
          <motion.div
            key="skills"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="pb-20"
          >
            {/* Intro */}
            <motion.div variants={fadeInUp} className="mb-8">
              <div className="bg-zinc-900/50 border border-zinc-800/60 rounded-2xl p-6 border-l-4 border-emerald-500">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-zinc-700/50 flex items-center justify-center flex-shrink-0">
                    <Target className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-zinc-100">Skills & Tools Proficiency</h3>
                    <p className="text-sm text-emerald-400 italic mt-1">Rao Muhammad Ali — SQA Engineer at DaticsAI</p>
                    <p className="text-sm text-zinc-300 leading-relaxed mt-3">
                      A comprehensive view of the tools, frameworks, and methodologies applied across
                      functional, regression, API, performance, and automation testing.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Skills Grid */}
            <motion.div
              variants={staggerContainer}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              {SKILLS_DATA.map((skill) => (
                <motion.div
                  key={skill.name}
                  variants={fadeInUp}
                  className="bg-zinc-900/50 border border-zinc-800/60 rounded-xl p-5 hover:border-zinc-700/60 transition-all duration-200"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <div className="text-sm font-semibold text-zinc-100">{skill.name}</div>
                      <div className="text-xs text-zinc-500 font-mono mt-0.5">{skill.category}</div>
                    </div>
                    <div className={`text-sm font-bold font-mono ${textColorMap[skill.color] ?? "text-zinc-400"}`}>
                      {skill.level}%
                    </div>
                  </div>
                  {/* Progress Bar */}
                  <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${skill.level}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
                      className={`h-full rounded-full ${colorMap[skill.color] ?? "bg-zinc-500"}`}
                    />
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* Tool Tags */}
            <motion.div variants={fadeInUp} className="mt-10">
              <div className="bg-zinc-900/50 border border-zinc-800/60 rounded-2xl p-6 border-l-4 border-cyan-500">
                <h3 className="text-lg font-bold text-zinc-100 mb-1">Core Toolchain</h3>
                <p className="text-sm text-cyan-400 italic mb-5">Tools used in production testing workflows</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    "Playwright", "Postman", "JMeter", "ClickUp", "Jira", "Git",
                    "JavaScript", "HTML", "CSS", "MySQL", "MongoDB", "Agile/Scrum",
                    "SDLC", "Manual Testing", "API Testing", "Regression Testing",
                    "Exploratory Testing", "Usability Testing", "Compatibility Testing",
                  ].map((tool) => (
                    <span
                      key={tool}
                      className="px-3 py-1.5 bg-zinc-900/80 border border-zinc-700/60 rounded-lg text-xs font-mono text-zinc-300 hover:border-emerald-500/40 hover:text-emerald-400 transition-all duration-200"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

      </div>
    </div>
  );
}
