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
      { label: "Error Handling", value: "Edge Cases", delta: "Boundary inputs" },
    ],
    practices: [
      "OTP verification, session handling, and RBAC enforcement testing",
      "Malware scanning and encryption/decryption flow validation",
      "Error handling: malformed payloads, boundary inputs, timeout scenarios",
      "Real-time chat, message ordering, and transactional email/notification workflows",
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
    id: "e2e-automation",
    icon: Zap,
    color: "violet",
    title: "E2E Test Automation",
    tagline: "Playwright-powered regression and critical flow coverage",
    description:
      "Implementing end-to-end test automation using Playwright to cover critical user flows, regression scenarios, and UI validation. Automation targets the highest-value paths — ensuring that every release is validated against a comprehensive, repeatable suite of checks.",
    metrics: [
      { label: "Framework", value: "Playwright", delta: "E2E automation" },
      { label: "Coverage Focus", value: "Critical", delta: "Regression + UI" },
      { label: "Platforms", value: "Web + Desktop", delta: "Cross-platform" },
    ],
    practices: [
      "Playwright E2E automation for critical user flows and regression coverage",
      "UI validation across web and desktop (macOS, Linux, Windows)",
      "Automated checks for authentication, upload, payment, and admin flows",
      "Continuous regression suite maintenance alongside feature development",
    ],
    accent: "#8b5cf6",
    borderColor: "border-violet-500",
    iconBg: "bg-violet-500/20",
    iconColor: "text-violet-400",
    tagColor: "text-violet-400",
    metricValue: "text-violet-400",
    chevronColor: "text-violet-400",
  },
];

const testingApproaches = [
  {
    icon: FlaskConical,
    label: "Functional Testing",
    desc: "Verifying every feature behaves according to requirements across all user roles and scenarios.",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
  },
  {
    icon: Activity,
    label: "Regression Testing",
    desc: "Ensuring new changes don't break existing functionality through structured regression cycles.",
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
    border: "border-cyan-500/30",
  },
  {
    icon: Search,
    label: "Exploratory Testing",
    desc: "Applying structured heuristics and domain knowledge to uncover defects that scripted tests miss.",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
  },
  {
    icon: Layers,
    label: "Usability Testing",
    desc: "Evaluating user experience, interface clarity, and workflow intuitiveness across all modules.",
    color: "text-violet-400",
    bg: "bg-violet-500/10",
    border: "border-violet-500/30",
  },
  {
    icon: BookOpen,
    label: "Compatibility Testing",
    desc: "Validating consistent behavior across browsers, operating systems, and device types.",
    color: "text-rose-400",
    bg: "bg-rose-500/10",
    border: "border-rose-500/30",
  },
  {
    icon: BarChart2,
    label: "Performance Testing",
    desc: "JMeter load and stress testing to validate system behavior under high-traffic conditions.",
    color: "text-sky-400",
    bg: "bg-sky-500/10",
    border: "border-sky-500/30",
  },
];

const sdlcPhases = [
  { phase: "Requirements", activity: "Test case authoring, risk identification", icon: FileCode, color: "text-emerald-400" },
  { phase: "Design", activity: "Test plan creation, environment setup", icon: Layers, color: "text-cyan-400" },
  { phase: "Development", activity: "API testing, unit-level validation", icon: Terminal, color: "text-amber-400" },
  { phase: "Testing", activity: "Functional, regression, exploratory, E2E", icon: FlaskConical, color: "text-violet-400" },
  { phase: "Release", activity: "Sign-off, regression pass, bug closure", icon: CheckCircle, color: "text-emerald-400" },
  { phase: "Maintenance", activity: "Defect monitoring, regression updates", icon: Activity, color: "text-cyan-400" },
];

// ─── Component ───────────────────────────────────────────────────────────────

export default function DeepTechMethodologyPage() {
  const [activePillar, setActivePillar] = useState<string>(pillars[0].id);

  const selected = pillars.find((p) => p.id === activePillar) ?? pillars[0];
  const Icon = selected.icon;

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      {/* ── Page Header ─────────────────────────────────────────────────── */}
      <section className="relative pt-24 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/3 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto relative">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="text-center"
          >
            {/* Badge */}
            <motion.div variants={fadeInUp} className="flex justify-center mb-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono tracking-widest uppercase">
                <BookOpen className="w-3.5 h-3.5" />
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
              className="text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed mb-4"
            >
              A structured, risk-driven approach to quality engineering — from shift-left test authoring
              to E2E automation, security validation, and exploratory testing across the full SDLC.
            </motion.p>

            <motion.p variants={fadeInUp} className="text-sm font-mono text-zinc-500">
              {CANDIDATE_NAME} · {CANDIDATE_TITLE} · {CANDIDATE_COMPANY}
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* ── Testing Approaches Grid ──────────────────────────────────────── */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} className="mb-10">
              <h2 className="text-2xl font-bold text-zinc-100 mb-2">Testing Approaches</h2>
              <p className="text-zinc-400 text-sm">
                A comprehensive toolkit of testing techniques applied across every project.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {testingApproaches.map((approach) => {
                const ApproachIcon = approach.icon;
                return (
                  <motion.div
                    key={approach.label}
                    variants={scaleIn}
                    className={`p-5 rounded-xl border ${approach.border} ${approach.bg} backdrop-blur-sm hover:scale-[1.02] transition-transform duration-200`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-9 h-9 rounded-lg ${approach.bg} border ${approach.border} flex items-center justify-center flex-shrink-0`}>
                        <ApproachIcon className={`w-4 h-4 ${approach.color}`} />
                      </div>
                      <div>
                        <div className={`text-sm font-semibold ${approach.color} mb-1`}>{approach.label}</div>
                        <div className="text-xs text-zinc-400 leading-relaxed">{approach.desc}</div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Methodology Pillars ──────────────────────────────────────────── */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} className="mb-10">
              <h2 className="text-2xl font-bold text-zinc-100 mb-2">Core Methodology Pillars</h2>
              <p className="text-zinc-400 text-sm">
                Select a pillar to explore the approach, practices, and metrics in depth.
              </p>
            </motion.div>

            {/* Pillar Tabs */}
            <motion.div variants={fadeInUp} className="flex flex-wrap gap-2 mb-8">
              {pillars.map((pillar) => {
                const PillarIcon = pillar.icon;
                const isActive = activePillar === pillar.id;
                return (
                  <button
                    key={pillar.id}
                    onClick={() => setActivePillar(pillar.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-mono transition-all duration-200 ${
                      isActive
                        ? `${pillar.iconBg} ${pillar.borderColor} ${pillar.iconColor}`
                        : "bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-zinc-300"
                    }`}
                  >
                    <PillarIcon className="w-3.5 h-3.5" />
                    {pillar.title}
                  </button>
                );
              })}
            </motion.div>

            {/* Active Pillar Detail */}
            <motion.div
              key={activePillar}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className={`rounded-2xl border ${selected.borderColor} bg-zinc-900/60 backdrop-blur-sm overflow-hidden`}
            >
              {/* Header */}
              <div className={`p-6 border-b ${selected.borderColor} bg-gradient-to-r from-zinc-900 to-zinc-900/50`}>
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl ${selected.iconBg} border ${selected.borderColor} flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-6 h-6 ${selected.iconColor}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className={`text-xs font-mono ${selected.tagColor} tracking-widest uppercase mb-1`}>
                      {selected.tagline}
                    </div>
                    <h3 className="text-xl font-bold text-zinc-100">{selected.title}</h3>
                  </div>
                </div>
              </div>

              <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Description */}
                <div className="lg:col-span-2 space-y-6">
                  <div>
                    <h4 className="text-sm font-mono text-zinc-400 uppercase tracking-widest mb-3">Overview</h4>
                    <p className="text-zinc-300 text-sm leading-relaxed">{selected.description}</p>
                  </div>

                  {/* Practices */}
                  <div>
                    <h4 className="text-sm font-mono text-zinc-400 uppercase tracking-widest mb-3">Key Practices</h4>
                    <ul className="space-y-2">
                      {selected.practices.map((practice, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-zinc-300">
                          <ChevronRight className={`w-4 h-4 ${selected.chevronColor} flex-shrink-0 mt-0.5`} />
                          {practice}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Metrics */}
                <div>
                  <h4 className="text-sm font-mono text-zinc-400 uppercase tracking-widest mb-3">Metrics</h4>
                  <div className="space-y-3">
                    {selected.metrics.map((metric, i) => (
                      <div
                        key={i}
                        className={`p-3 rounded-lg bg-zinc-800/60 border border-zinc-700/50`}
                      >
                        <div className="text-xs text-zinc-500 mb-1">{metric.label}</div>
                        <div className={`text-base font-bold font-mono ${selected.metricValue}`}>{metric.value}</div>
                        <div className="text-xs text-zinc-500 mt-0.5">{metric.delta}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── SDLC Integration ─────────────────────────────────────────────── */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} className="mb-10">
              <h2 className="text-2xl font-bold text-zinc-100 mb-2">SDLC Integration</h2>
              <p className="text-zinc-400 text-sm">
                Quality engineering activities mapped across every phase of the software development lifecycle.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {sdlcPhases.map((phase, i) => {
                const PhaseIcon = phase.icon;
                return (
                  <motion.div
                    key={phase.phase}
                    variants={fadeInUp}
                    className="p-5 rounded-xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm hover:border-zinc-700 transition-colors duration-200"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center">
                        <PhaseIcon className={`w-4 h-4 ${phase.color}`} />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-zinc-600">{String(i + 1).padStart(2, "0")}</span>
                        <span className={`text-sm font-semibold ${phase.color}`}>{phase.phase}</span>
                      </div>
                    </div>
                    <p className="text-xs text-zinc-400 leading-relaxed">{phase.activity}</p>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Tools & Stack ────────────────────────────────────────────────── */}
      <section className="px-4 sm:px-6 lg:px-8 pb-24">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} className="mb-10">
              <h2 className="text-2xl font-bold text-zinc-100 mb-2">Tools & Stack</h2>
              <p className="text-zinc-400 text-sm">
                The complete toolkit powering quality engineering at DaticsAI.
              </p>
            </motion.div>

            <motion.div variants={fadeInUp} className="flex flex-wrap gap-3">
              {[
                { name: "Playwright", color: "emerald" },
                { name: "Postman", color: "amber" },
                { name: "JMeter", color: "cyan" },
                { name: "ClickUp", color: "violet" },
                { name: "Jira", color: "sky" },
                { name: "Git", color: "rose" },
                { name: "JavaScript", color: "amber" },
                { name: "MySQL", color: "cyan" },
                { name: "MongoDB", color: "emerald" },
                { name: "Agile / Scrum", color: "violet" },
                { name: "SDLC", color: "sky" },
                { name: "Manual Testing", color: "emerald" },
                { name: "API Testing", color: "amber" },
                { name: "Regression Testing", color: "cyan" },
                { name: "Exploratory Testing", color: "rose" },
              ].map((tool) => (
                <span
                  key={tool.name}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono border ${
                    tool.color === "emerald"
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                      : tool.color === "cyan"
                      ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400"
                      : tool.color === "amber"
                      ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                      : tool.color === "violet"
                      ? "bg-violet-500/10 border-violet-500/30 text-violet-400"
                      : tool.color === "sky"
                      ? "bg-sky-500/10 border-sky-500/30 text-sky-400"
                      : "bg-rose-500/10 border-rose-500/30 text-rose-400"
                  }`}
                >
                  {tool.name}
                </span>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
