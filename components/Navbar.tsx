"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { navLinks, APP_NAME, CANDIDATE_TITLE, CANDIDATE_COMPANY } from "@/lib/data";
import { useSystemStore } from "@/lib/store";
import { Activity, Menu, X, Zap, Shield, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const systemHealth = useSystemStore((s) => s.systemHealth);
  const passedCount = useSystemStore((s) => s.passedCount);
  const failedCount = useSystemStore((s) => s.failedCount);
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

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const healthColor =
    systemHealth >= 80
      ? "text-emerald-400"
      : systemHealth >= 50
      ? "text-amber-400"
      : "text-red-400";

  const healthDotColor =
    systemHealth >= 80
      ? "bg-emerald-400"
      : systemHealth >= 50
      ? "bg-amber-400"
      : "bg-red-400";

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

            {/* ── Brand ─────────────────────────────────────────── */}
            <Link href="/" className="flex items-center gap-3 group flex-shrink-0">
              <div className="relative">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center group-hover:border-emerald-400/70 transition-all duration-300">
                  <Zap className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="absolute inset-0 rounded-lg bg-emerald-500/10 blur-sm group-hover:bg-emerald-500/20 transition-all duration-300" />
              </div>
              <div className="hidden sm:block">
                <div className="text-sm font-mono font-semibold text-emerald-400 tracking-widest uppercase leading-none group-hover:text-emerald-300 transition-colors duration-200 relative">
                  {APP_NAME}
                  <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-emerald-400 group-hover:w-full transition-all duration-300" />
                </div>
                <div className="text-[10px] font-mono text-zinc-500 tracking-wider mt-0.5">
                  {CANDIDATE_TITLE} · {CANDIDATE_COMPANY}
                </div>
              </div>
            </Link>

            {/* ── Desktop Nav ───────────────────────────────────── */}
            <nav
              role="navigation"
              aria-label="Main navigation"
              className="hidden lg:flex items-center gap-1"
            >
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
                      className={`relative flex items-center gap-2 py-2 px-3 rounded-md text-sm font-mono transition-all duration-200 ${
                        isActive
                          ? "text-emerald-400"
                          : "text-zinc-400 hover:text-zinc-100"
                      }`}
                      aria-current={isActive ? "page" : undefined}
                    >
                      {link.label}
                      {link.badge && (
                        <span
                          className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full ${
                            link.badge === "LIVE"
                              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                              : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                          }`}
                        >
                          {link.badge}
                        </span>
                      )}
                      {isActive && (
                        <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-emerald-400 rounded-full" />
                      )}
                    </Link>
                  );
                }

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative flex items-center gap-2 py-2 px-3 rounded-md text-sm font-mono transition-all duration-200 ${
                      isActive
                        ? "text-emerald-400"
                        : "text-zinc-400 hover:text-zinc-100"
                    }`}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {link.label}
                    {link.badge && (
                      <span
                        className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full ${
                          link.badge === "LIVE"
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                            : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                        }`}
                      >
                        {link.badge}
                      </span>
                    )}
                    {isActive && (
                      <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-emerald-400 rounded-full" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* ── Right: System Status + Mobile Toggle ─────────── */}
            <div className="flex items-center gap-3">

              {/* System Status Pill */}
              <div className="hidden md:flex items-center gap-3 bg-zinc-900/60 border border-zinc-800/80 rounded-full px-3 py-1.5 text-xs font-mono">
                {/* Health */}
                <div className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${healthDotColor} ${systemHealth >= 80 ? "animate-pulse" : ""}`} />
                  <span className={healthColor}>{Math.round(systemHealth)}%</span>
                </div>

                {/* Separator */}
                <span className="w-px h-3 bg-zinc-700" />

                {/* Pass count */}
                <div className="flex items-center gap-1">
                  <CheckCircle className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-400">{passedCount.toLocaleString("en-US")}</span>
                </div>

                {/* Fail count */}
                <div className="flex items-center gap-1">
                  <XCircle className="w-3 h-3 text-red-400" />
                  <span className="text-red-400">{failedCount}</span>
                </div>

                {/* Chaos badge */}
                {isChaosActive && (
                  <>
                    <span className="w-px h-3 bg-zinc-700" />
                    <span className="flex items-center gap-1 text-amber-400 animate-pulse">
                      <AlertTriangle className="w-3 h-3" />
                      CHAOS
                    </span>
                  </>
                )}
              </div>

              {/* Mobile menu toggle */}
              <button
                onClick={() => setMobileOpen((v) => !v)}
                aria-label="Toggle mobile menu"
                aria-expanded={mobileOpen}
                className="lg:hidden w-9 h-9 rounded-lg bg-zinc-900/80 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-emerald-400 hover:border-emerald-500/40 transition-all duration-200"
              >
                {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* ── Mobile Menu ─────────────────────────────────────────── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileOpen(false)}
            />

            {/* Panel */}
            <motion.div
              key="mobile-panel"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="fixed top-16 left-0 right-0 z-50 lg:hidden bg-[#09090b]/95 backdrop-blur-xl border-b border-zinc-800/80 shadow-2xl"
            >
              <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1">
                {navLinks.map((link) => {
                  const isActive =
                    link.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(link.href);

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={isActive ? "page" : undefined}
                      className={`flex items-center justify-between w-full py-3 px-4 rounded-lg text-sm font-mono transition-all duration-200 ${
                        isActive
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {isActive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        )}
                        {link.label}
                      </span>
                      {link.badge && (
                        <span
                          className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full ${
                            link.badge === "LIVE"
                              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                              : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                          }`}
                        >
                          {link.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}

                {/* System health in mobile menu */}
                <div className="mt-3 pt-3 border-t border-zinc-800/60">
                  <div className="flex items-center justify-between px-4 py-2 rounded-lg bg-zinc-900/60 border border-zinc-800/60">
                    <span className="text-xs font-mono text-zinc-500">System Health</span>
                    <div className="flex items-center gap-3 text-xs font-mono">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${healthDotColor}`} />
                        <span className={healthColor}>{Math.round(systemHealth)}%</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <CheckCircle className="w-3 h-3 text-emerald-400" />
                        <span className="text-emerald-400">{passedCount.toLocaleString("en-US")}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <XCircle className="w-3 h-3 text-red-400" />
                        <span className="text-red-400">{failedCount}</span>
                      </div>
                      {isChaosActive && (
                        <span className="flex items-center gap-1 text-amber-400 animate-pulse">
                          <AlertTriangle className="w-3 h-3" />
                          CHAOS
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
