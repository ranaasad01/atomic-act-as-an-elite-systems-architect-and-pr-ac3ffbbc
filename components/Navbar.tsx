"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { navLinks, APP_NAME, CANDIDATE_TITLE, CANDIDATE_COMPANY } from "@/lib/data";
import { useSystemStore } from "@/lib/store";
import { Activity, Menu, X, Zap, Shield, AlertTriangle } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const systemHealth = useSystemStore((s) => s.systemHealth);
  const passedCount = useSystemStore((s) => s.passedCount);
  const failedCount = useSystemStore((s) => s.failedCount);
  const p99Latency = useSystemStore((s) => s.p99Latency);
  const isChaosActive = useSystemStore((s) => s.isChaosActive);
  const tickMetrics = useSystemStore((s) => s.tickMetrics);

  useEffect(() => {
    const interval = setInterval(tickMetrics, 1800);
    return () => clearInterval(interval);
  }, [tickMetrics]);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const healthColor =
    systemHealth >= 80
      ? "text-emerald-400"
      : systemHealth >= 50
      ? "text-amber-400"
      : "text-red-400";

  const healthBg =
    systemHealth >= 80
      ? "bg-emerald-500"
      : systemHealth >= 50
      ? "bg-amber-500"
      : "bg-red-500";

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-[#09090b]/90 backdrop-blur-xl border-b border-emerald-500/20 shadow-[0_4px_32px_rgba(16,185,129,0.08)]"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Brand */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="relative">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center group-hover:border-emerald-400/70 transition-all duration-300">
                  <Zap className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="absolute inset-0 rounded-lg bg-emerald-500/10 blur-sm group-hover:bg-emerald-500/20 transition-all duration-300" />
              </div>
              <div className="hidden sm:block">
                <div className="text-xs font-mono text-emerald-400 tracking-widest uppercase leading-none">
                  {APP_NAME}
                </div>
                <div className="text-[10px] font-mono text-zinc-500 tracking-wider">
                  {CANDIDATE_TITLE} · {CANDIDATE_COMPANY}
                </div>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);

                if (link.type === "anchor") {
                  return (
                    <Link
                      key={link.href}
                      href={pathname === "/" ? link.href : `/${link.href}`}
                      onClick={(e) => {
                        if (pathname === "/") {
                          e.preventDefault();
                          document
                            .querySelector(link.href)
                            ?.scrollIntoView({ behavior: "smooth" });
                        }
                      }}
                      className={`relative px-3 py-1.5 text-xs font-mono tracking-wider uppercase transition-all duration-200 rounded-md ${
                        isActive
                          ? "text-emerald-400 bg-emerald-500/10"
                          : "text-zinc-400 hover:text-emerald-300 hover:bg-emerald-500/5"
                      }`}
                    >
                      {link.label}
                      {link.badge && (
                        <span className="ml-1.5 px-1 py-0.5 text-[9px] font-mono bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded">
                          {link.badge}
                        </span>
                      )}
                      {isActive && (
                        <motion.div
                          layoutId="nav-indicator"
                          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-emerald-400"
                        />
                      )}
                    </Link>
                  );
                }

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative px-3 py-1.5 text-xs font-mono tracking-wider uppercase transition-all duration-200 rounded-md ${
                      isActive
                        ? "text-emerald-400 bg-emerald-500/10"
                        : "text-zinc-400 hover:text-emerald-300 hover:bg-emerald-500/5"
                    }`}
                  >
                    {link.label}
                    {link.badge && (
                      <span className="ml-1.5 px-1 py-0.5 text-[9px] font-mono bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded">
                        {link.badge}
                      </span>
                    )}
                    {isActive && (
                      <motion.div
                        layoutId="nav-indicator"
                        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-emerald-400"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Live Status Bar */}
            <div className="hidden md:flex items-center gap-3">
              {isChaosActive && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-1.5 px-2 py-1 bg-red-500/10 border border-red-500/30 rounded-md"
                >
                  <AlertTriangle className="w-3 h-3 text-red-400" />
                  <span className="text-[10px] font-mono text-red-400 tracking-wider">CHAOS</span>
                </motion.div>
              )}

              <div className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900/80 border border-zinc-800/60 rounded-lg">
                <div className="flex items-center gap-1.5">
                  <div className={`w-1.5 h-1.5 rounded-full ${healthBg} animate-pulse`} />
                  <span className={`text-[10px] font-mono ${healthColor} tabular-nums`}>
                    {systemHealth.toFixed(0)}%
                  </span>
                </div>
                <div className="w-px h-3 bg-zinc-700" />
                <div className="flex items-center gap-1">
                  <Shield className="w-3 h-3 text-emerald-500" />
                  <span className="text-[10px] font-mono text-emerald-400 tabular-nums">
                    {passedCount.toLocaleString("en-US")}
                  </span>
                </div>
                <div className="w-px h-3 bg-zinc-700" />
                <div className="flex items-center gap-1">
                  <Activity className="w-3 h-3 text-zinc-500" />
                  <span className="text-[10px] font-mono text-zinc-400 tabular-nums">
                    {failedCount}
                  </span>
                </div>
                <div className="w-px h-3 bg-zinc-700" />
                <span className="text-[10px] font-mono text-cyan-400 tabular-nums">
                  P99:{p99Latency.toFixed(0)}ms
                </span>
              </div>

              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2 rounded-md text-zinc-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-all duration-200"
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-md text-zinc-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-all duration-200"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile status bar */}
        <div className="md:hidden px-4 pb-2 flex items-center gap-3">
          <div className={`w-1.5 h-1.5 rounded-full ${healthBg} animate-pulse`} />
          <span className={`text-[10px] font-mono ${healthColor}`}>
            SYS {systemHealth.toFixed(0)}%
          </span>
          <span className="text-[10px] font-mono text-emerald-400">
            ✓{passedCount.toLocaleString("en-US")}
          </span>
          <span className="text-[10px] font-mono text-red-400">
            ✗{failedCount}
          </span>
          <span className="text-[10px] font-mono text-cyan-400">
            P99:{p99Latency.toFixed(0)}ms
          </span>
        </div>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
            className="fixed inset-y-0 right-0 z-40 w-72 bg-[#09090b]/95 backdrop-blur-xl border-l border-emerald-500/20 shadow-[-8px_0_32px_rgba(0,0,0,0.5)] lg:hidden"
          >
            <div className="flex flex-col h-full pt-20 pb-8 px-6">
              <nav className="flex flex-col gap-2">
                {navLinks.map((link, i) => {
                  const isActive =
                    link.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(link.href);

                  const content = (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.07 }}
                      className={`flex items-center justify-between px-4 py-3 rounded-lg border transition-all duration-200 ${
                        isActive
                          ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                          : "bg-zinc-900/50 border-zinc-800/50 text-zinc-400 hover:border-emerald-500/20 hover:text-emerald-300"
                      }`}
                    >
                      <span className="text-sm font-mono tracking-wider uppercase">
                        {link.label}
                      </span>
                      {link.badge && (
                        <span className="px-1.5 py-0.5 text-[9px] font-mono bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded">
                          {link.badge}
                        </span>
                      )}
                    </motion.div>
                  );

                  if (link.type === "anchor") {
                    return (
                      <Link
                        key={link.href}
                        href={pathname === "/" ? link.href : `/${link.href}`}
                        onClick={(e) => {
                          if (pathname === "/") {
                            e.preventDefault();
                            document
                              .querySelector(link.href)
                              ?.scrollIntoView({ behavior: "smooth" });
                          }
                          setMobileOpen(false);
                        }}
                      >
                        {content}
                      </Link>
                    );
                  }

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                    >
                      {content}
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-auto pt-6 border-t border-zinc-800/50">
                <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-3">
                  System Status
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="px-3 py-2 bg-zinc-900/50 border border-zinc-800/50 rounded-lg">
                    <div className="text-[9px] font-mono text-zinc-600 uppercase tracking-wider">Health</div>
                    <div className={`text-sm font-mono font-bold ${healthColor}`}>
                      {systemHealth.toFixed(0)}%
                    </div>
                  </div>
                  <div className="px-3 py-2 bg-zinc-900/50 border border-zinc-800/50 rounded-lg">
                    <div className="text-[9px] font-mono text-zinc-600 uppercase tracking-wider">P99</div>
                    <div className="text-sm font-mono font-bold text-cyan-400">
                      {p99Latency.toFixed(0)}ms
                    </div>
                  </div>
                  <div className="px-3 py-2 bg-zinc-900/50 border border-zinc-800/50 rounded-lg">
                    <div className="text-[9px] font-mono text-zinc-600 uppercase tracking-wider">Passed</div>
                    <div className="text-sm font-mono font-bold text-emerald-400">
                      {passedCount.toLocaleString("en-US")}
                    </div>
                  </div>
                  <div className="px-3 py-2 bg-zinc-900/50 border border-zinc-800/50 rounded-lg">
                    <div className="text-[9px] font-mono text-zinc-600 uppercase tracking-wider">Failed</div>
                    <div className="text-sm font-mono font-bold text-red-400">
                      {failedCount}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          />
        )}
      </AnimatePresence>
    </>
  );
}