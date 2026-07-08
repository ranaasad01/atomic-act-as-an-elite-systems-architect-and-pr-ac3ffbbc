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
import { Shield, Zap, Activity, GitBranch, Search, AlertTriangle, CheckCircle, Clock, BarChart2, Target, TrendingUp, ChevronRight, Terminal, Lock, FileCode, ArrowRight, Check } from 'lucide-react';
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
  },
  {
    id: "regression",
    icon: Activity,
    color: "violet",
    title: "Continuous Quality & Regression",
    tagline: "Automate regression coverage for reliable releases",
    description:
      "Maintaining release confidence through structured regression testing and Playwright automation. Rao implemented E2E test automation at DaticsAI targeting critical user flows, regression coverage, and UI validation — reducing manual regression effort and catching regressions before they reach production.",
    metrics: [
      { label: "Automation Tool", value: "Playwright", delta: "E2E coverage" },
      { label: "Regression Type", value: "Functional + UI", delta: "Critical flows" },
      { label: "Platform Coverage", value: "Web + Desktop", delta: "macOS, Linux, Win" },
    ],
    practices: [
      "Playwright E2E automation for critical user flows and regression suites",
      "UI validation across web and desktop application modules",
      "Manual regression testing for functional and usability scenarios",
      "Cross-platform compatibility testing on macOS, Linux, and Windows",
    ],
    accent: "#8b5cf6",
  },
];

const mutationFormulaBreakdown = [
  { symbol: "MS", meaning: "Mutation Score (%)" },
  { symbol: "K", meaning: "Killed Mutants" },
  { symbol: "D", meaning: "Total Detectable Mutants" },
];

const testingLayers = [
  {
    layer: "L1",
    name: "Manual Testing",
    tools: ["Functional", "Usability", "Exploratory", "Compatibility"],
    color: "emerald",
    coverage: "Web, Mobile, Desktop",
  },
  {
    layer: "L2",
    name: "API Testing",
    tools: ["Postman", "Request/Response", "Data Integrity", "Error Handling"],
    color: "cyan",
    coverage: "REST APIs",
  },
  {
    layer: "L3",
    name: "E2E Automation",
    tools: ["Playwright", "Critical Flows", "Regression", "UI Validation"],
    color: "amber",
    coverage: "Web + Desktop",
  },
  {
    layer: "L4",
    name: "Performance Testing",
    tools: ["JMeter", "Load Testing", "Stress Testing", "Performance Metrics"],
    color: "violet",
    coverage: "API & Web",
  },
];

const skillTags = [
  { name: "Playwright", category: "Automation", color: "emerald", size: "lg" },
  { name: "Postman", category: "API Testing", color: "cyan", size: "lg" },
  { name: "JMeter", category: "Performance", color: "amber", size: "lg" },
  { name: "ClickUp", category: "Issue Tracking", color: "violet", size: "md" },
  { name: "Git", category: "Version Control", color: "orange", size: "md" },
  { name: "HTML", category: "Frontend", color: "rose", size: "md" },
  { name: "CSS", category: "Frontend", color: "pink", size: "md" },
  { name: "JavaScript", category: "Language", color: "yellow", size: "md" },
  { name: "MySQL", category: "Database", color: "blue", size: "md" },
  { name: "MongoDB", category: "Database", color: "green", size: "sm" },
  { name: "Agile/Scrum", category: "Methodology", color: "teal", size: "sm" },
  { name: "SDLC", category: "Methodology", color: "indigo", size: "sm" },
];

const colorMap: Record<string, { border: string; text: string; bg: string; glow: string }> = {
  emerald: {
    border: "border-emerald-500/40",
    text: "text-emerald-400",
    bg: "bg-emerald-500/10",
    glow: "shadow-emerald-500/20",
  },
  cyan: {
    border: "border-cyan-500/40",
    text: "text-cyan-400",
    bg: "bg-cyan-500/10",
    glow: "shadow-cyan-500/20",
  },
  amber: {
    border: "border-amber-500/40",
    text: "text-amber-400",
    bg: "bg-amber-500/10",
    glow: "shadow-amber-500/20",
  },
  violet: {
    border: "border-violet-500/40",
    text: "text-violet-400",
    bg: "bg-violet-500/10",
    glow: "shadow-violet-500/20",
  },
  orange: {
    border: "border-orange-500/40",
    text: "text-orange-400",
    bg: "bg-orange-500/10",
    glow: "shadow-orange-500/20",
  },
  rose: {
    border: "border-rose-500/40",
    text: "text-rose-400",
    bg: "bg-rose-500/10",
    glow: "shadow-rose-500/20",
  },
  pink: {
    border: "border-pink-500/40",
    text: "text-pink-400",
    bg: "bg-pink-500/10",
    glow: "shadow-pink-500/20",
  },
  yellow: {
    border: "border-yellow-500/40",
    text: "text-yellow-400",
    bg: "bg-yellow-500/10",
    glow: "shadow-yellow-500/20",
  },
  blue: {
    border: "border-blue-500/40",
    text: "text-blue-400",
    bg: "bg-blue-500/10",
    glow: "shadow-blue-500/20",
  },
  green: {
    border: "border-green-500/40",
    text: "text-green-400",
    bg: "bg-green-500/10",
    glow: "shadow-green-500/20",
  },
  teal: {
    border: "border-teal-500/40",
    text: "text-teal-400",
    bg: "bg-teal-500/10",
    glow: "shadow-teal-500/20",
  },
  indigo: {
    border: "border-indigo-500/40",
    text: "text-indigo-400",
    bg: "bg-indigo-500/10",
    glow: "shadow-indigo-500/20",
  },
};

const layerColorMap: Record<string, { border: string; text: string; bg: string; badge: string }> = {
  emerald: {
    border: "border-emerald-500/30",
    text: "text-emerald-400",
    bg: "bg-emerald-500/5",
    badge: "bg-emerald-500/20 text-emerald-300",
  },
  cyan: {
    border: "border-cyan-500/30",
    text: "text-cyan-400",
    bg: "bg-cyan-500/5",
    badge: "bg-cyan-500/20 text-cyan-300",
  },
  amber: {
    border: "border-amber-500/30",
    text: "text-amber-400",
    bg: "bg-amber-500/5",
    badge: "bg-amber-500/20 text-amber-300",
  },
  violet: {
    border: "border-violet-500/30",
    text: "text-violet-400",
    bg: "bg-violet-500/5",
    badge: "bg-violet-500/20 text-violet-300",
  },
};

// ─── Page Component ───────────────────────────────────────────────────────────

export default function DeepTechMethodologyPage() {
  const [activePillar, setActivePillar] = useState<string>("shift-left");
  const [hoveredTag, setHoveredTag] = useState<string | null>(null);

  const active = pillars.find((p) => p.id === activePillar) ?? pillars[0];
  const ActiveIcon = active.icon;

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      {/* ── Hero ── */}
      <section className="relative pt-28 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Background glows */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/3 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-cyan-500/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="text-center mb-16"
          >
            {/* Badge */}
            <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 mb-6">
              <div className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-xs font-mono tracking-widest uppercase">
                <Terminal className="w-3 h-3" />
                Deep-Tech Testing Methodology
              </div>
            </motion.div>

            <motion.h1
              variants={fadeInUp}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6"
            >
              <span className="text-zinc-100">Testing</span>{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
                Methodology
              </span>
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              className="text-zinc-400 text-lg max-w-2xl mx-auto leading-relaxed"
            >
              The systematic quality engineering approach applied by{" "}
              <span className="text-emerald-400 font-medium">{CANDIDATE_NAME}</span> at{" "}
              <span className="text-cyan-400 font-medium">{CANDIDATE_COMPANY}</span> — grounded in
              real-world testing experience across the full SDLC.
            </motion.p>
          </motion.div>

          {/* Stat bar */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-16"
          >
            {[
              { label: "Testing Types", value: "6+", color: "emerald" },
              { label: "Tools Mastered", value: "12+", color: "cyan" },
              { label: "Platform Coverage", value: "Web, Mobile, Desktop", color: "amber" },
              { label: "Automation", value: "Playwright", color: "violet" },
            ].map((stat) => (
              <motion.div
                key={stat.label}
                variants={scaleIn}
                className="relative p-4 rounded-xl border border-zinc-800/60 bg-zinc-900/40 backdrop-blur-sm text-center"
              >
                <div
                  className={`text-xl font-bold font-mono mb-1 ${
                    stat.color === "emerald"
                      ? "text-emerald-400"
                      : stat.color === "cyan"
                      ? "text-cyan-400"
                      : stat.color === "amber"
                      ? "text-amber-400"
                      : "text-violet-400"
                  }`}
                >
                  {stat.value}
                </div>
                <div className="text-xs text-zinc-500 font-mono">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Four Pillars ── */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeInUp}
            className="mb-8"
          >
            <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-2">
              Core Methodology Pillars
            </div>
            <h2 className="text-2xl font-bold text-zinc-100">
              Quality Engineering Framework
            </h2>
          </motion.div>

          {/* Pillar selector tabs */}
          <div className="flex flex-wrap gap-2 mb-8">
            {pillars.map((p) => {
              const Icon = p.icon;
              const isActive = activePillar === p.id;
              const c = colorMap[p.color];
              return (
                <button
                  key={p.id}
                  onClick={() => setActivePillar(p.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-mono transition-all duration-200 ${
                    isActive
                      ? `${c.border} ${c.text} ${c.bg}`
                      : "border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {p.title}
                </button>
              );
            })}
          </div>

          {/* Active pillar detail */}
          <motion.div
            key={activePillar}
            initial="hidden"
            animate="visible"
            variants={fadeIn}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-16"
          >
            {/* Main card */}
            <div
              className={`lg:col-span-2 p-6 rounded-2xl border ${
                colorMap[active.color].border
              } bg-zinc-900/60 backdrop-blur-sm`}
            >
              <div className="flex items-start gap-4 mb-6">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    colorMap[active.color].bg
                  } border ${colorMap[active.color].border} flex-shrink-0`}
                >
                  <ActiveIcon className={`w-6 h-6 ${colorMap[active.color].text}`} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-zinc-100 mb-1">{active.title}</h3>
                  <p className={`text-sm font-mono ${colorMap[active.color].text}`}>
                    {active.tagline}
                  </p>
                </div>
              </div>

              <p className="text-zinc-400 text-sm leading-relaxed mb-6">{active.description}</p>

              <div className="space-y-2">
                <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-3">
                  Key Practices
                </div>
                {active.practices.map((practice, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                        colorMap[active.color].bg
                      }`}
                    >
                      <Check className={`w-3 h-3 ${colorMap[active.color].text}`} />
                    </div>
                    <span className="text-sm text-zinc-300">{practice}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Metrics sidebar */}
            <div className="space-y-4">
              <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-2">
                Metrics & Outcomes
              </div>
              {active.metrics.map((metric, i) => (
                <motion.div
                  key={i}
                  variants={fadeInUp}
                  className="p-4 rounded-xl border border-zinc-800/60 bg-zinc-900/40"
                >
                  <div className="text-xs text-zinc-500 font-mono mb-1">{metric.label}</div>
                  <div
                    className={`text-2xl font-bold font-mono mb-1 ${
                      colorMap[active.color].text
                    }`}
                  >
                    {metric.value}
                  </div>
                  <div
                    className={`text-xs font-mono px-2 py-0.5 rounded-full inline-block ${
                      colorMap[active.color].bg
                    } ${colorMap[active.color].text}`}
                  >
                    {metric.delta}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* All pillars grid (overview) */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-20"
          >
            {pillars.map((p) => {
              const Icon = p.icon;
              const c = colorMap[p.color];
              const isActive = activePillar === p.id;
              return (
                <motion.button
                  key={p.id}
                  variants={scaleIn}
                  onClick={() => setActivePillar(p.id)}
                  className={`text-left p-5 rounded-xl border transition-all duration-200 ${
                    isActive
                      ? `${c.border} ${c.bg}`
                      : "border-zinc-800/60 bg-zinc-900/40 hover:border-zinc-700"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${
                      c.bg
                    } border ${c.border}`}
                  >
                    <Icon className={`w-5 h-5 ${c.text}`} />
                  </div>
                  <div className="text-sm font-semibold text-zinc-200 mb-1">{p.title}</div>
                  <div className={`text-xs font-mono ${c.text}`}>{p.tagline}</div>
                </motion.button>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ── Mutation Score Formula ── */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center"
          >
            {/* Formula card */}
            <motion.div
              variants={slideInLeft}
              className="p-8 rounded-2xl border border-amber-500/30 bg-zinc-900/60 backdrop-blur-sm"
            >
              <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-4">
                Mutation Testing Formula
              </div>
              <h3 className="text-xl font-bold text-zinc-100 mb-2">Mutation Score</h3>
              <p className="text-sm text-zinc-400 mb-6">
                Mutation Testing evaluates the quality of a test suite by injecting deliberate
                faults (mutants) into the source code and measuring how many are detected (killed).
                A high Mutation Score indicates the suite is sensitive to real defects — not merely
                achieving line coverage.
              </p>

              {/* Formula display */}
              <div className="p-6 rounded-xl bg-zinc-950/80 border border-amber-500/20 mb-6 text-center">
                <div className="font-mono text-3xl font-bold text-amber-400 mb-2">
                  MS = (K ÷ D) × 100
                </div>
                <div className="text-xs text-zinc-500 font-mono">Mutation Score Formula</div>
              </div>

              {/* Breakdown */}
              <div className="space-y-3">
                {mutationFormulaBreakdown.map((item) => (
                  <div key={item.symbol} className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center flex-shrink-0">
                      <span className="font-mono text-sm font-bold text-amber-400">{item.symbol}</span>
                    </div>
                    <div>
                      <div className="text-sm text-zinc-300">{item.meaning}</div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Testing layers */}
            <motion.div variants={slideInRight} className="space-y-4">
              <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-4">
                Testing Layer Architecture
              </div>
              {testingLayers.map((layer, i) => {
                const lc = layerColorMap[layer.color];
                return (
                  <motion.div
                    key={layer.layer}
                    variants={fadeInUp}
                    className={`p-4 rounded-xl border ${lc.border} ${lc.bg}`}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center ${lc.badge} font-mono text-xs font-bold`}
                      >
                        {layer.layer}
                      </div>
                      <div>
                        <div className={`text-sm font-semibold ${lc.text}`}>{layer.name}</div>
                        <div className="text-xs text-zinc-500 font-mono">{layer.coverage}</div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {layer.tools.map((tool) => (
                        <span
                          key={tool}
                          className={`text-xs px-2 py-0.5 rounded-full font-mono ${lc.badge}`}
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Skills Tag Cloud ── */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={fadeInUp}
            className="text-center mb-10"
          >
            <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-2">
              Tools & Technologies
            </div>
            <h2 className="text-2xl font-bold text-zinc-100">
              Core Skills &{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
                Tool Stack
              </span>
            </h2>
            <p className="text-zinc-500 text-sm mt-2">
              The complete toolkit applied across testing engagements at DaticsAI
            </p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={staggerContainer}
            className="flex flex-wrap justify-center gap-3"
          >
            {skillTags.map((tag) => {
              const c = colorMap[tag.color];
              const isHovered = hoveredTag === tag.name;
              return (
                <motion.button
                  key={tag.name}
                  variants={scaleIn}
                  onMouseEnter={() => setHoveredTag(tag.name)}
                  onMouseLeave={() => setHoveredTag(null)}
                  className={`relative px-4 py-2 rounded-xl border font-mono transition-all duration-200 ${
                    tag.size === "lg"
                      ? "text-sm"
                      : tag.size === "md"
                      ? "text-xs"
                      : "text-[11px]"
                  } ${
                    isHovered
                      ? `${c.border} ${c.text} ${c.bg} shadow-lg ${c.glow}`
                      : "border-zinc-800 text-zinc-400 hover:border-zinc-700"
                  }`}
                >
                  {tag.name}
                  {isHovered && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`absolute -bottom-7 left-1/2 -translate-x-1/2 text-[10px] font-mono px-2 py-0.5 rounded-full whitespace-nowrap ${
                        c.bg
                      } ${c.text} border ${c.border}`}
                    >
                      {tag.category}
                    </motion.div>
                  )}
                </motion.button>
              );
            })}
          </motion.div>

          {/* Category legend */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="mt-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3"
          >
            {[
              { cat: "Automation", color: "emerald" },
              { cat: "API Testing", color: "cyan" },
              { cat: "Performance", color: "amber" },
              { cat: "Issue Tracking", color: "violet" },
              { cat: "Database", color: "blue" },
              { cat: "Methodology", color: "teal" },
            ].map((item) => {
              const c = colorMap[item.color];
              return (
                <div
                  key={item.cat}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${c.border} ${c.bg}`}
                >
                  <div className={`w-2 h-2 rounded-full ${c.text.replace("text", "bg")}`} />
                  <span className={`text-xs font-mono ${c.text}`}>{item.cat}</span>
                </div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ── Testing Philosophy ── */}
      <section className="px-4 sm:px-6 lg:px-8 pb-24">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={staggerContainer}
            className="p-8 rounded-2xl border border-zinc-800/60 bg-zinc-900/40 backdrop-blur-sm"
          >
            <motion.div variants={fadeInUp} className="text-center mb-8">
              <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-2">
                Testing Philosophy
              </div>
              <h2 className="text-2xl font-bold text-zinc-100">
                Quality as a{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
                  Shared Responsibility
                </span>
              </h2>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              {[
                {
                  icon: Target,
                  title: "Hands-On Approach",
                  desc: "Taking a hands-on approach to testing — spotting issues early, collaborating with developers, and helping deliver smooth, reliable releases across every sprint.",
                  color: "emerald",
                },
                {
                  icon: Shield,
                  title: "Full SDLC Coverage",
                  desc: "Experienced across the full Software Development Lifecycle — from requirements review and test case authoring through execution, bug reporting, and post-fix validation.",
                  color: "cyan",
                },
                {
                  icon: TrendingUp,
                  title: "Continuous Improvement",
                  desc: "Continuously improving test coverage and automation maturity — implementing Playwright E2E suites, structured regression cycles, and clear bug reporting workflows.",
                  color: "amber",
                },
              ].map((item) => {
                const Icon = item.icon;
                const c = colorMap[item.color];
                return (
                  <motion.div
                    key={item.title}
                    variants={fadeInUp}
                    className={`p-5 rounded-xl border ${c.border} ${c.bg}`}
                  >
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${c.bg} border ${c.border}`}
                    >
                      <Icon className={`w-5 h-5 ${c.text}`} />
                    </div>
                    <h4 className="text-sm font-semibold text-zinc-200 mb-2">{item.title}</h4>
                    <p className="text-xs text-zinc-400 leading-relaxed">{item.desc}</p>
                  </motion.div>
                );
              })}
            </motion.div>

            {/* CV quote */}
            <motion.div
              variants={fadeInUp}
              className="mt-8 p-5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-center"
            >
              <p className="text-sm text-zinc-300 italic leading-relaxed max-w-3xl mx-auto">
                &ldquo;SQA Engineer skilled in modern testing techniques with a clear understanding of the
                software development lifecycle. Experienced in functional, regression, usability,
                compatibility, and exploratory testing — taking a hands-on approach to spot issues
                early and help deliver smooth, reliable releases.&rdquo;
              </p>
              <div className="mt-3 text-xs font-mono text-emerald-400">
                — {CANDIDATE_NAME}, {CANDIDATE_TITLE} · {CANDIDATE_COMPANY}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
