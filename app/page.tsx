"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { Activity, AlertTriangle, ArrowRight, CheckCircle, ChevronRight, Circle, Clock, Code, FileCode, Code2 as Github, Briefcase as Linkedin, Mail, Shield, Sparkles, Terminal, Zap, GitBranch, Star, Eye, Search, Settings, Bell } from 'lucide-react';
import {
  fadeInUp,
  fadeIn,
  staggerContainer,
  scaleIn,
  slideInLeft,
  slideInRight,
  springScale,
  glowPulse,
  terminalReveal,
} from "@/lib/motion";
import {
  CANDIDATE_NAME,
  CANDIDATE_TITLE,
  CANDIDATE_COMPANY,
  CANDIDATE_EMAIL,
  CANDIDATE_LINKEDIN,
  CANDIDATE_GITHUB,
  APP_NAME,
  APP_TAGLINE,
} from "@/lib/data";
import { useSystemStore } from "@/lib/store";

// ─── Inline data ────────────────────────────────────────────────────────────

const EXPERTISE_PILLARS = [
  {
    icon: "terminal",
    label: "Test Automation",
    desc: "Playwright, Cypress, Selenium WebDriver — cross-browser, headless, CI-native suites with 95%+ coverage targets.",
    accent: "emerald",
    stat: "95%",
    statLabel: "Coverage",
  },
  {
    icon: "activity",
    label: "Performance Engineering",
    desc: "JMeter, k6, Gatling — Poisson-load models, P99 SLA gates, and real-time latency regression detection.",
    accent: "cyan",
    stat: "10k+",
    statLabel: "RPS Tested",
  },
  {
    icon: "shield",
    label: "Security Testing",
    desc: "OWASP Top-10 validation, DAST with ZAP, API fuzzing, and dependency vulnerability scanning in every pipeline.",
    accent: "amber",
    stat: "OWASP",
    statLabel: "Compliant",
  },
  {
    icon: "zap",
    label: "Chaos Engineering",
    desc: "Fault injection, network partition simulation, and resilience gate enforcement before every production deploy.",
    accent: "violet",
    stat: "99.9%",
    statLabel: "Uptime SLA",
  },
  {
    icon: "code",
    label: "API & Contract Testing",
    desc: "Postman, REST Assured, Pact — consumer-driven contracts, schema validation, and Veridat API integrity checks.",
    accent: "rose",
    stat: "100%",
    statLabel: "Contract Pass",
  },
  {
    icon: "gitbranch",
    label: "DevOps Integration",
    desc: "GitHub Actions, Jenkins, Docker — quality gates embedded at every pipeline stage with zero-tolerance failure policies.",
    accent: "sky",
    stat: "Zero",
    statLabel: "Escape Rate",
  },
];

const TECH_STACK = [
  { name: "Playwright", category: "Automation", level: 95 },
  { name: "Cypress", category: "Automation", level: 90 },
  { name: "Selenium", category: "Automation", level: 88 },
  { name: "JMeter", category: "Performance", level: 92 },
  { name: "k6", category: "Performance", level: 85 },
  { name: "Postman", category: "API", level: 96 },
  { name: "Python", category: "Language", level: 90 },
  { name: "TypeScript", category: "Language", level: 87 },
  { name: "Docker", category: "DevOps", level: 83 },
  { name: "GitHub Actions", category: "DevOps", level: 91 },
  { name: "Jenkins", category: "DevOps", level: 86 },
  { name: "OWASP ZAP", category: "Security", level: 80 },
];

const EXPERIENCE_TIMELINE = [
  {
    company: "DaticsAI",
    role: "SQA Engineer",
    period: "2023 — Present",
    location: "Lahore, Pakistan",
    highlights: [
      "Architected end-to-end Playwright automation suite reducing regression cycle from 4 days to 3 hours",
      "Implemented chaos engineering gates blocking 12 critical production incidents in Q1 2024",
      "Built real-time performance telemetry dashboard tracking P99 latency across 8 microservices",
      "Established OWASP-compliant security testing pipeline integrated with every PR merge",
    ],
    accent: "emerald",
  },
  {
    company: "FreelanceQA",
    role: "Independent QA Consultant",
    period: "2022 — 2023",
    location: "Remote",
    highlights: [
      "Delivered API test automation frameworks for 6 SaaS clients using Postman and REST Assured",
      "Reduced client defect escape rates by an average of 73% through structured test strategy",
      "Designed JMeter load profiles simulating 5,000 concurrent users for e-commerce platforms",
    ],
    accent: "cyan",
  },
];

const METRICS_SHOWCASE = [
  { label: "Test Cases Authored", value: "4,200+", icon: "file" },
  { label: "Bugs Caught Pre-Prod", value: "1,800+", icon: "shield" },
  { label: "Pipeline Runs Gated", value: "12,000+", icon: "zap" },
  { label: "Avg Coverage Achieved", value: "94.7%", icon: "activity" },
];

const TERMINAL_LINES = [
  { type: "cmd", text: "$ playwright test --project=chromium --reporter=json" },
  { type: "pass", text: "✓ [chromium] › auth/login.spec.ts:12 › valid credentials" },
  { type: "pass", text: "✓ [chromium] › auth/login.spec.ts:28 › MFA flow" },
  { type: "pass", text: "✓ [chromium] › dashboard/metrics.spec.ts:44 › P99 widget renders" },
  { type: "warn", text: "⚠ [chromium] › api/veridat.spec.ts:91 › retry 1/3 (latency spike)" },
  { type: "pass", text: "✓ [chromium] › api/veridat.spec.ts:91 › Veridat integrity check" },
  { type: "cmd", text: "$ k6 run --vus 500 --duration 60s load-profile.js" },
  { type: "info", text: "  http_req_duration p(99)=142ms ✓ SLA < 200ms" },
  { type: "info", text: "  http_reqs=31,240 | checks=100.00% | errors=0.00%" },
  { type: "pass", text: "✓ Performance gate PASSED — deploying to staging" },
  { type: "cmd", text: "$ chaos inject --fault=network-partition --target=auth-svc" },
  { type: "warn", text: "⚡ Fault injected: auth-svc latency +340ms" },
  { type: "pass", text: "✓ Circuit breaker triggered — fallback active" },
  { type: "pass", text: "✓ Resilience gate PASSED" },
];

const PAGES_PREVIEW = [
  {
    href: "/automation",
    title: "Automation Suite",
    badge: "LIVE",
    desc: "High-throughput Playwright and Cypress suites with real-time pass/fail telemetry, flakiness regression index, and BiHelix test-case stream.",
    accent: "emerald",
    icon: "terminal",
  },
  {
    href: "/pipeline",
    title: "Pipeline Gate",
    badge: "CHAOS",
    desc: "Conveyor DevOps gate timeline from Lint to Security, with live chaos fault injection controls and resilience scoring.",
    accent: "amber",
    icon: "zap",
  },
  {
    href: "/methodology",
    title: "Methodology",
    badge: "DEEP",
    desc: "Deep-tech testing philosophy: shift-left contracts, mutation testing, observability-driven QA, and the quality engineering manifesto.",
    accent: "cyan",
    icon: "shield",
  },
];

// ─── Icon resolver ───────────────────────────────────────────────────────────

function IconFor({ name, className }: { name: string; className?: string }) {
  const cls = className ?? "w-5 h-5";
  switch (name) {
    case "terminal": return <Terminal className={cls} />;
    case "activity": return <Activity className={cls} />;
    case "shield": return <Shield className={cls} />;
    case "zap": return <Zap className={cls} />;
    case "code": return <Code className={cls} />;
    case "gitbranch": return <GitBranch className={cls} />;
    case "file": return <FileCode className={cls} />;
    default: return <Circle className={cls} />;
  }
}

// ─── Accent helpers ──────────────────────────────────────────────────────────

function accentText(a: string) {
  switch (a) {
    case "emerald": return "text-emerald-400";
    case "cyan": return "text-cyan-400";
    case "amber": return "text-amber-400";
    case "violet": return "text-violet-400";
    case "rose": return "text-rose-400";
    case "sky": return "text-sky-400";
    default: return "text-emerald-400";
  }
}
function accentBorder(a: string) {
  switch (a) {
    case "emerald": return "border-emerald-500/30";
    case "cyan": return "border-cyan-500/30";
    case "amber": return "border-amber-500/30";
    case "violet": return "border-violet-500/30";
    case "rose": return "border-rose-500/30";
    case "sky": return "border-sky-500/30";
    default: return "border-emerald-500/30";
  }
}
function accentBg(a: string) {
  switch (a) {
    case "emerald": return "bg-emerald-500/10";
    case "cyan": return "bg-cyan-500/10";
    case "amber": return "bg-amber-500/10";
    case "violet": return "bg-violet-500/10";
    case "rose": return "bg-rose-500/10";
    case "sky": return "bg-sky-500/10";
    default: return "bg-emerald-500/10";
  }
}
function accentGlow(a: string) {
  switch (a) {
    case "emerald": return "shadow-[0_0_24px_rgba(16,185,129,0.15)]";
    case "cyan": return "shadow-[0_0_24px_rgba(6,182,212,0.15)]";
    case "amber": return "shadow-[0_0_24px_rgba(245,158,11,0.15)]";
    case "violet": return "shadow-[0_0_24px_rgba(139,92,246,0.15)]";
    case "rose": return "shadow-[0_0_24px_rgba(244,63,94,0.15)]";
    case "sky": return "shadow-[0_0_24px_rgba(14,165,233,0.15)]";
    default: return "shadow-[0_0_24px_rgba(16,185,129,0.15)]";
  }
}

// ─── Sparkline component ─────────────────────────────────────────────────────

function Sparkline({ values, color }: { values: number[]; color: string }) {
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const w = 120;
  const h = 36;
  const pts = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * w;
      const y = h - ((v - min) / range) * h;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.8"
      />
      <polyline
        points={`0,${h} ${pts} ${w},${h}`}
        fill={color}
        opacity="0.08"
        strokeWidth="0"
      />
    </svg>
  );
}

// ─── Live metric ticker ──────────────────────────────────────────────────────

function LiveMetricBadge() {
  const systemHealth = useSystemStore((s) => s.systemHealth);
  const passedCount = useSystemStore((s) => s.passedCount);
  const failedCount = useSystemStore((s) => s.failedCount);
  const p99Latency = useSystemStore((s) => s.p99Latency);

  const healthColor =
    systemHealth >= 80 ? "text-emerald-400" : systemHealth >= 50 ? "text-amber-400" : "text-red-400";

  return (
    <motion.div
      variants={fadeIn}
      initial="hidden"
      animate="visible"
      className="flex flex-wrap items-center gap-3 text-xs font-mono"
    >
      <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-800">
        <span className={`w-1.5 h-1.5 rounded-full ${systemHealth >= 80 ? "bg-emerald-400" : systemHealth >= 50 ? "bg-amber-400" : "bg-red-400"} animate-pulse`} />
        <span className={healthColor}>SYS {systemHealth}%</span>
      </span>
      <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-800">
        <CheckCircle className="w-3 h-3 text-emerald-400" />
        <span className="text-emerald-400">{passedCount} PASS</span>
      </span>
      <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-800">
        <AlertTriangle className="w-3 h-3 text-red-400" />
        <span className="text-red-400">{failedCount} FAIL</span>
      </span>
      <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-800">
        <Clock className="w-3 h-3 text-cyan-400" />
        <span className="text-cyan-400">P99 {p99Latency}ms</span>
      </span>
    </motion.div>
  );
}

// ─── Mini terminal ───────────────────────────────────────────────────────────

function MiniTerminal() {
  const [visibleLines, setVisibleLines] = useState<number>(0);
  const shouldReduce = useReducedMotion();

  useEffect(() => {
    if (shouldReduce) {
      setVisibleLines(TERMINAL_LINES.length);
      return;
    }
    let i = 0;
    const tick = () => {
      i += 1;
      setVisibleLines(i);
      if (i < TERMINAL_LINES.length) {
        setTimeout(tick, 320 + Math.floor(i * 40));
      } else {
        setTimeout(() => setVisibleLines(0), 3000);
        setTimeout(() => {
          i = 0;
          tick();
        }, 3400);
      }
    };
    const t = setTimeout(tick, 800);
    return () => clearTimeout(t);
  }, [shouldReduce]);

  const lineColor = (type: string) => {
    switch (type) {
      case "pass": return "text-emerald-400";
      case "warn": return "text-amber-400";
      case "cmd": return "text-cyan-300";
      case "info": return "text-zinc-400";
      default: return "text-zinc-300";
    }
  };

  return (
    <div className="rounded-xl border border-zinc-800 bg-[#0a0a0c] overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
      {/* Terminal header */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-zinc-800 bg-zinc-900/60">
        <span className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
        <span className="w-2.5 h-2.5 rounded-full bg-amber-500/70" />
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
        <span className="ml-2 text-[10px] font-mono text-zinc-500 tracking-widest">QE-TERMINAL — LIVE STREAM</span>
        <span className="ml-auto flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[9px] font-mono text-emerald-400">ACTIVE</span>
        </span>
      </div>
      {/* Lines */}
      <div className="p-4 font-mono text-[11px] leading-relaxed min-h-[220px] space-y-0.5 overflow-hidden">
        {TERMINAL_LINES.slice(0, visibleLines).map((line, i) => (
          <motion.div
            key={i}
            variants={terminalReveal}
            initial="hidden"
            animate="visible"
            className={lineColor(line.type)}
          >
            {line.text}
          </motion.div>
        ))}
        <span className="inline-block w-2 h-3.5 bg-emerald-400/70 animate-pulse ml-0.5" />
      </div>
    </div>
  );
}

// ─── Telemetry sparklines panel ──────────────────────────────────────────────

function TelemetryPanel() {
  const [rpsHistory, setRpsHistory] = useState<number[]>([120, 145, 132, 178, 165, 190, 210, 198, 225, 240]);
  const [latHistory, setLatHistory] = useState<number[]>([88, 92, 105, 98, 112, 99, 142, 118, 95, 108]);
  const [flakyHistory, setFlakyHistory] = useState<number[]>([2.1, 1.8, 2.4, 1.5, 1.9, 2.2, 1.7, 1.3, 1.6, 1.4]);

  useEffect(() => {
    const interval = setInterval(() => {
      setRpsHistory((prev) => {
        const last = prev[prev.length - 1] ?? 200;
        const next = Math.max(80, Math.min(400, last + (Math.random() - 0.45) * 40));
        return [...prev.slice(-19), Math.round(next)];
      });
      setLatHistory((prev) => {
        const last = prev[prev.length - 1] ?? 100;
        const next = Math.max(40, Math.min(280, last + (Math.random() - 0.45) * 30));
        return [...prev.slice(-19), Math.round(next)];
      });
      setFlakyHistory((prev) => {
        const last = prev[prev.length - 1] ?? 2;
        const next = Math.max(0.2, Math.min(5, last + (Math.random() - 0.5) * 0.4));
        return [...prev.slice(-19), parseFloat(next.toFixed(2))];
      });
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  const panels = [
    {
      label: "Throughput (RPS)",
      values: rpsHistory,
      color: "#10b981",
      current: rpsHistory[rpsHistory.length - 1] ?? 0,
      unit: "req/s",
    },
    {
      label: "P99 Latency",
      values: latHistory,
      color: "#06b6d4",
      current: latHistory[latHistory.length - 1] ?? 0,
      unit: "ms",
    },
    {
      label: "Flakiness Index",
      values: flakyHistory,
      color: "#f59e0b",
      current: flakyHistory[flakyHistory.length - 1] ?? 0,
      unit: "%",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {panels.map((p) => (
        <div
          key={p.label}
          className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 flex flex-col gap-2"
        >
          <div className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase">{p.label}</div>
          <div className="flex items-end justify-between">
            <span className="text-2xl font-mono font-bold" style={{ color: p.color }}>
              {p.current}
              <span className="text-xs text-zinc-500 ml-1">{p.unit}</span>
            </span>
            <Sparkline values={p.values} color={p.color} />
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Main page ───────────────────────────────────────────────────────────────

export default function HomePage() {
  const shouldReduce = useReducedMotion();
  const tickMetrics = useSystemStore((s) => s.tickMetrics);

  useEffect(() => {
    const interval = setInterval(tickMetrics, 2000);
    return () => clearInterval(interval);
  }, [tickMetrics]);

  // Stagger variant for expertise cards
  const cardStagger: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } },
  };

  return (
    <main className="relative min-h-screen bg-[#09090b] text-zinc-100 overflow-x-hidden">
      {/* Grid matrix overlay */}
      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(16,185,129,1) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,1) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Radial glow */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-emerald-500/5 rounded-full blur-[120px]" />
        <div className="absolute top-1/3 right-0 w-[400px] h-[400px] bg-cyan-500/4 rounded-full blur-[100px]" />
      </div>

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section id="hero" className="relative z-10 pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Left: identity */}
            <motion.div
              variants={shouldReduce ? fadeIn : staggerContainer}
              initial="hidden"
              animate="visible"
              className="flex flex-col gap-6"
            >
              {/* Status badge */}
              <motion.div variants={fadeInUp} className="flex items-center gap-3">
                <LiveMetricBadge />
              </motion.div>

              {/* Role label */}
              <motion.div variants={fadeInUp}>
                <span className="inline-flex items-center gap-2 text-[11px] font-mono tracking-widest text-emerald-400 uppercase border border-emerald-500/30 bg-emerald-500/8 px-3 py-1.5 rounded-full">
                  <Sparkles className="w-3 h-3" />
                  {CANDIDATE_TITLE} · {CANDIDATE_COMPANY}
                </span>
              </motion.div>

              {/* Name */}
              <motion.h1
                variants={fadeInUp}
                className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight text-balance leading-[0.95]"
              >
                <span className="text-zinc-100">{CANDIDATE_NAME.split(" ")[0]}</span>
                <br />
                <span className="text-zinc-100">{CANDIDATE_NAME.split(" ").slice(1).join(" ")}</span>
                <br />
                <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-emerald-300 bg-clip-text text-transparent">
                  Quality Engineer
                </span>
              </motion.h1>

              {/* Tagline */}
              <motion.p
                variants={fadeInUp}
                className="text-base sm:text-lg text-zinc-400 leading-relaxed max-w-lg text-pretty"
              >
                Building bulletproof software through chaos engineering, high-throughput automation, and
                data-driven quality gates. Every test is a contract with production.
              </motion.p>

              {/* CTAs */}
              <motion.div variants={fadeInUp} className="flex flex-wrap gap-3">
                <Link
                  href="/automation"
                  className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-sm transition-all duration-200 shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_32px_rgba(16,185,129,0.5)]"
                >
                  <Terminal className="w-4 h-4" />
                  View Automation Suite
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
                </Link>
                <Link
                  href="/pipeline"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-zinc-700 hover:border-amber-500/50 bg-zinc-900/60 hover:bg-amber-500/8 text-zinc-300 hover:text-amber-300 font-semibold text-sm transition-all duration-200"
                >
                  <Zap className="w-4 h-4" />
                  Chaos Pipeline
                </Link>
              </motion.div>

              {/* Contact links */}
              <motion.div variants={fadeInUp} className="flex items-center gap-4 pt-2">
                <a
                  href={CANDIDATE_GITHUB}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-xs font-mono text-zinc-500 hover:text-emerald-400 transition-colors duration-200"
                >
                  <Github className="w-4 h-4" />
                  GitHub
                </a>
                <a
                  href={CANDIDATE_LINKEDIN}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-xs font-mono text-zinc-500 hover:text-cyan-400 transition-colors duration-200"
                >
                  <Linkedin className="w-4 h-4" />
                  LinkedIn
                </a>
                <a
                  href={`mailto:${CANDIDATE_EMAIL}`}
                  className="flex items-center gap-2 text-xs font-mono text-zinc-500 hover:text-amber-400 transition-colors duration-200"
                >
                  <Mail className="w-4 h-4" />
                  Email
                </a>
              </motion.div>
            </motion.div>

            {/* Right: terminal + telemetry */}
            <motion.div
              variants={shouldReduce ? fadeIn : slideInRight}
              initial="hidden"
              animate="visible"
              className="flex flex-col gap-4"
            >
              <MiniTerminal />
              <TelemetryPanel />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── METRICS SHOWCASE ─────────────────────────────────────────────── */}
      <section id="metrics" className="relative z-10 py-16 px-4 sm:px-6 lg:px-8 border-y border-zinc-800/50">
        <div className="max-w-7xl mx-auto">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {METRICS_SHOWCASE.map((m) => (
              <motion.div
                key={m.label}
                variants={scaleIn}
                whileHover={{ scale: 1.03, y: -4 }}
                className="flex flex-col items-center text-center gap-2 p-6 rounded-2xl border border-zinc-800 bg-zinc-900/40 hover:border-emerald-500/30 hover:bg-emerald-500/5 transition-all duration-300 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.2)]"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-1">
                  <IconFor name={m.icon} className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="text-3xl font-black font-mono text-emerald-400 tracking-tight">{m.value}</div>
                <div className="text-xs font-mono text-zinc-500 tracking-wider uppercase">{m.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── EXPERTISE PILLARS ────────────────────────────────────────────── */}
      <section id="expertise" className="relative z-10 py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Section header */}
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="mb-14"
          >
            <div className="text-[10px] font-mono text-emerald-400 tracking-widest uppercase mb-3">
              Core Competencies
            </div>
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-balance">
              Six Pillars of
              <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent"> Quality Engineering</span>
            </h2>
            <p className="mt-4 text-zinc-400 max-w-2xl leading-relaxed text-pretty">
              A full-spectrum quality engineering practice spanning automation, performance, security, chaos, API contracts, and DevOps integration.
            </p>
          </motion.div>

          {/* Bento grid — asymmetric */}
          <motion.div
            variants={cardStagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {EXPERTISE_PILLARS.map((pillar, i) => (
              <motion.div
                key={pillar.label}
                variants={fadeInUp}
                whileHover={{ scale: 1.02, y: -4 }}
                className={`relative rounded-2xl border ${accentBorder(pillar.accent)} bg-zinc-900/50 p-6 flex flex-col gap-4 overflow-hidden transition-all duration-300 ${accentGlow(pillar.accent)} hover:${accentBg(pillar.accent)} ${i === 0 ? "lg:col-span-2" : ""}`}
              >
                {/* Glow corner */}
                <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-10 ${accentBg(pillar.accent)}`} />

                <div className="flex items-start justify-between">
                  <div className={`w-10 h-10 rounded-xl ${accentBg(pillar.accent)} border ${accentBorder(pillar.accent)} flex items-center justify-center`}>
                    <IconFor name={pillar.icon} className={`w-5 h-5 ${accentText(pillar.accent)}`} />
                  </div>
                  <div className="text-right">
                    <div className={`text-2xl font-black font-mono ${accentText(pillar.accent)}`}>{pillar.stat}</div>
                    <div className="text-[9px] font-mono text-zinc-600 tracking-widest uppercase">{pillar.statLabel}</div>
                  </div>
                </div>

                <div>
                  <h3 className="text-base font-bold text-zinc-100 mb-1.5">{pillar.label}</h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">{pillar.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── TECH STACK ───────────────────────────────────────────────────── */}
      <section id="stack" className="relative z-10 py-24 px-4 sm:px-6 lg:px-8 bg-zinc-950/40">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            {/* Left: header */}
            <motion.div
              variants={slideInLeft}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-80px" }}
            >
              <div className="text-[10px] font-mono text-cyan-400 tracking-widest uppercase mb-3">
                Technology Arsenal
              </div>
              <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-balance mb-6">
                Tools That
                <span className="bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent"> Ship Quality</span>
              </h2>
              <p className="text-zinc-400 leading-relaxed text-pretty mb-8">
                A battle-tested toolkit spanning automation frameworks, performance engines, security scanners, and DevOps orchestration. Each tool chosen for measurable impact on defect escape rate and deployment confidence.
              </p>

              {/* Category legend */}
              <div className="flex flex-wrap gap-2">
                {["Automation", "Performance", "API", "Language", "DevOps", "Security"].map((cat) => (
                  <span
                    key={cat}
                    className="text-[10px] font-mono px-2.5 py-1 rounded-full border border-zinc-800 bg-zinc-900 text-zinc-500"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            </motion.div>

            {/* Right: skill bars */}
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              className="flex flex-col gap-3"
            >
              {TECH_STACK.map((skill) => (
                <motion.div key={skill.name} variants={fadeInUp} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-zinc-300">{skill.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] text-zinc-600 uppercase tracking-wider">{skill.category}</span>
                      <span className="text-emerald-400">{skill.level}%</span>
                    </div>
                  </div>
                  <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${skill.level}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
                    />
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── EXPERIENCE TIMELINE ──────────────────────────────────────────── */}
      <section id="experience" className="relative z-10 py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="mb-14"
          >
            <div className="text-[10px] font-mono text-amber-400 tracking-widest uppercase mb-3">
              Career Timeline
            </div>
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-balance">
              Engineering
              <span className="bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent"> Experience</span>
            </h2>
          </motion.div>

          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-emerald-500/40 via-cyan-500/20 to-transparent hidden sm:block" />

            <div className="flex flex-col gap-10">
              {EXPERIENCE_TIMELINE.map((exp, i) => (
                <motion.div
                  key={exp.company}
                  variants={slideInLeft}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-60px" }}
                  className="relative sm:pl-16"
                >
                  {/* Timeline dot */}
                  <div className={`absolute left-4 top-6 w-4 h-4 rounded-full border-2 ${i === 0 ? "border-emerald-400 bg-emerald-400/20" : "border-cyan-400 bg-cyan-400/20"} hidden sm:block -translate-x-1/2`} />

                  <div className={`rounded-2xl border ${accentBorder(exp.accent)} bg-zinc-900/50 p-7 hover:${accentBg(exp.accent)} transition-all duration-300`}>
                    <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
                      <div>
                        <h3 className="text-xl font-bold text-zinc-100">{exp.role}</h3>
                        <div className={`text-sm font-mono ${accentText(exp.accent)} mt-0.5`}>{exp.company}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-mono text-zinc-500">{exp.period}</div>
                        <div className="text-xs font-mono text-zinc-600">{exp.location}</div>
                      </div>
                    </div>

                    <ul className="flex flex-col gap-2.5">
                      {exp.highlights.map((h, j) => (
                        <li key={j} className="flex items-start gap-3 text-sm text-zinc-400 leading-relaxed">
                          <ChevronRight className={`w-4 h-4 mt-0.5 flex-shrink-0 ${accentText(exp.accent)}`} />
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── PAGES PREVIEW ────────────────────────────────────────────────── */}
      <section id="pages" className="relative z-10 py-24 px-4 sm:px-6 lg:px-8 bg-zinc-950/40">
        <div className="max-w-7xl mx-auto">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="mb-14 text-center"
          >
            <div className="text-[10px] font-mono text-violet-400 tracking-widest uppercase mb-3">
              Command Center Modules
            </div>
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-balance">
              Explore the
              <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent"> Full Suite</span>
            </h2>
            <p className="mt-4 text-zinc-400 max-w-xl mx-auto leading-relaxed text-pretty">
              Three specialized command modules — each a deep-dive into a distinct dimension of quality engineering practice.
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {PAGES_PREVIEW.map((page) => (
              <motion.div key={page.href} variants={scaleIn} whileHover={{ scale: 1.02, y: -6 }}>
                <Link
                  href={page.href}
                  className={`group flex flex-col gap-5 p-7 rounded-2xl border ${accentBorder(page.accent)} bg-zinc-900/50 hover:${accentBg(page.accent)} ${accentGlow(page.accent)} transition-all duration-300 h-full`}
                >
                  <div className="flex items-start justify-between">
                    <div className={`w-11 h-11 rounded-xl ${accentBg(page.accent)} border ${accentBorder(page.accent)} flex items-center justify-center`}>
                      <IconFor name={page.icon} className={`w-5 h-5 ${accentText(page.accent)}`} />
                    </div>
                    <span className={`text-[9px] font-mono tracking-widest px-2 py-1 rounded-full border ${accentBorder(page.accent)} ${accentText(page.accent)} ${accentBg(page.accent)}`}>
                      {page.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-zinc-100 mb-2 group-hover:text-white transition-colors">{page.title}</h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">{page.desc}</p>
                  </div>

                  <div className={`flex items-center gap-1.5 text-xs font-mono ${accentText(page.accent)} mt-auto`}>
                    Enter Module
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-200" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────────────── */}
      <section id="contact" className="relative z-10 py-28 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          {/* Glow behind CTA */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-[600px] h-[300px] bg-emerald-500/6 rounded-full blur-[80px]" />
          </div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="relative"
          >
            <motion.div variants={fadeInUp}>
              <span className="inline-flex items-center gap-2 text-[11px] font-mono tracking-widest text-emerald-400 uppercase border border-emerald-500/30 bg-emerald-500/8 px-3 py-1.5 rounded-full mb-6">
                <Star className="w-3 h-3" />
                Open to Opportunities
              </span>
            </motion.div>

            <motion.h2
              variants={fadeInUp}
              className="text-5xl sm:text-6xl font-black tracking-tight text-balance mb-6"
            >
              Ready to Ship
              <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-emerald-300 bg-clip-text text-transparent"> Zero-Defect</span>
              <br />
              Software?
            </motion.h2>

            <motion.p
              variants={fadeInUp}
              className="text-lg text-zinc-400 leading-relaxed max-w-2xl mx-auto mb-10 text-pretty"
            >
              Whether you need a full QA strategy overhaul, a high-throughput automation suite, or chaos engineering gates that protect your production SLAs — let's build it together.
            </motion.p>

            <motion.div variants={fadeInUp} className="flex flex-wrap items-center justify-center gap-4">
              <a
                href={`mailto:${CANDIDATE_EMAIL}`}
                className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm transition-all duration-200 shadow-[0_0_24px_rgba(16,185,129,0.35)] hover:shadow-[0_0_40px_rgba(16,185,129,0.55)]"
              >
                <Mail className="w-4 h-4" />
                Get in Touch
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
              </a>
              <a
                href={CANDIDATE_LINKEDIN}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl border border-zinc-700 hover:border-cyan-500/50 bg-zinc-900/60 hover:bg-cyan-500/8 text-zinc-300 hover:text-cyan-300 font-bold text-sm transition-all duration-200"
              >
                <Linkedin className="w-4 h-4" />
                Connect on LinkedIn
              </a>
            </motion.div>

            {/* Bottom meta */}
            <motion.div
              variants={fadeIn}
              className="mt-14 pt-8 border-t border-zinc-800/60 flex flex-wrap items-center justify-center gap-6 text-xs font-mono text-zinc-600"
            >
              <span className="flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5" />
                Available for full-time roles
              </span>
              <span className="flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5" />
                Remote or Lahore, Pakistan
              </span>
              <span className="flex items-center gap-1.5">
                <Settings className="w-3.5 h-3.5" />
                SQA · SDET · QE Lead
              </span>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}