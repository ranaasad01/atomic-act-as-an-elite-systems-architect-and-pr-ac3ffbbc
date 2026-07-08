"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  navLinks,
  CANDIDATE_NAME,
  CANDIDATE_TITLE,
  CANDIDATE_COMPANY,
  CANDIDATE_EMAIL,
  CANDIDATE_LINKEDIN,
  CANDIDATE_GITHUB,
  CANDIDATE_PHONE,
  CANDIDATE_LOCATION,
  APP_NAME,
} from "@/lib/data";
import { Code2 as Github, Briefcase as Linkedin, Mail, Zap, Activity, Terminal, Shield, ChevronRight, Phone, MapPin } from 'lucide-react';
import { fadeInUp, staggerContainer } from "@/lib/motion";

export default function Footer() {
  const pathname = usePathname();

  const quickLinks = navLinks.filter((l) => l.type === "route");

  const techStack = [
    "Playwright",
    "Postman",
    "JMeter",
    "Manual Testing",
    "API Testing",
    "Regression Testing",
    "Exploratory Testing",
    "Git",
    "JavaScript",
    "MySQL",
    "MongoDB",
    "Agile/Scrum",
  ];

  return (
    <motion.footer
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
      variants={staggerContainer}
      className="relative border-t border-zinc-800/60 bg-[#09090b]/80 backdrop-blur-sm mt-24"
    >
      {/* Top glow line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* ── Brand column ─────────────────────────────────────────── */}
          <motion.div variants={fadeInUp} className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
                <Zap className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <div className="text-sm font-mono text-emerald-400 tracking-widest uppercase">
                  {APP_NAME}
                </div>
                <div className="text-[10px] font-mono text-zinc-500 tracking-wider">
                  {CANDIDATE_TITLE} · {CANDIDATE_COMPANY}
                </div>
              </div>
            </div>

            <p className="text-sm text-zinc-400 leading-relaxed max-w-xs mb-6">
              Software Quality Assurance Engineer at DaticsAI, Lahore. Experienced in functional,
              regression, usability, compatibility, and exploratory testing across web, mobile, and
              desktop platforms. Every test is a contract with production.
            </p>

            {/* Social links */}
            <div className="flex items-center gap-3">
              <a
                href={CANDIDATE_GITHUB}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 hover:text-emerald-400 hover:border-emerald-500/40 hover:bg-emerald-500/5 transition-all duration-200"
                aria-label="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href={CANDIDATE_LINKEDIN}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 hover:text-cyan-400 hover:border-cyan-500/40 hover:bg-cyan-500/5 transition-all duration-200"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href={`mailto:${CANDIDATE_EMAIL}`}
                className="w-10 h-10 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 hover:text-amber-400 hover:border-amber-500/40 hover:bg-amber-500/5 transition-all duration-200"
                aria-label="Email"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </motion.div>

          {/* ── Navigation column ────────────────────────────────────── */}
          <motion.div variants={fadeInUp}>
            <h3 className="text-xs font-mono text-zinc-500 uppercase tracking-widest mb-4">
              Navigation
            </h3>
            <ul className="space-y-0.5">
              {quickLinks.map((link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={`flex items-center gap-1 py-1.5 text-sm transition-colors duration-200 ${
                        isActive
                          ? "text-emerald-400"
                          : "text-zinc-400 hover:text-emerald-400"
                      }`}
                    >
                      <ChevronRight
                        className={`w-3 h-3 flex-shrink-0 transition-colors duration-200 ${
                          isActive ? "text-emerald-400" : "text-zinc-600"
                        }`}
                      />
                      <span>{link.label}</span>
                      {link.badge && (
                        <span className="ml-1 text-[9px] font-mono px-1 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 leading-none">
                          {link.badge}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </motion.div>

          {/* ── Tech Stack column ────────────────────────────────────── */}
          <motion.div variants={fadeInUp}>
            <h3 className="text-xs font-mono text-zinc-500 uppercase tracking-widest mb-4">
              Tech Stack
            </h3>
            <div className="flex flex-wrap">
              {techStack.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-zinc-900 border border-zinc-800 text-zinc-400 mr-1.5 mb-1.5 hover:border-emerald-500/30 hover:text-emerald-400 transition-colors cursor-default"
                >
                  {tag}
                </span>
              ))}
            </div>
          </motion.div>

          {/* ── Contact column ───────────────────────────────────────── */}
          <motion.div variants={fadeInUp}>
            <h3 className="text-xs font-mono text-zinc-500 uppercase tracking-widest mb-4">
              Contact
            </h3>
            <ul className="space-y-1">
              <li>
                <a
                  href={`mailto:${CANDIDATE_EMAIL}`}
                  className="flex items-center gap-2 text-sm text-zinc-400 py-1 hover:text-zinc-200 transition-colors duration-200"
                >
                  <Mail className="w-4 h-4 flex-shrink-0 text-emerald-500/70" />
                  <span className="break-all">{CANDIDATE_EMAIL}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${CANDIDATE_PHONE}`}
                  className="flex items-center gap-2 text-sm text-zinc-400 py-1 hover:text-zinc-200 transition-colors duration-200"
                >
                  <Phone className="w-4 h-4 flex-shrink-0 text-cyan-500/70" />
                  <span>{CANDIDATE_PHONE}</span>
                </a>
              </li>
              <li>
                <span className="flex items-center gap-2 text-sm text-zinc-400 py-1">
                  <MapPin className="w-4 h-4 flex-shrink-0 text-amber-500/70" />
                  <span>{CANDIDATE_LOCATION}</span>
                </span>
              </li>
            </ul>
          </motion.div>
        </div>

        {/* ── Divider ──────────────────────────────────────────────────── */}
        <div className="mt-12 mb-6 h-px bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />

        {/* ── Bottom bar ───────────────────────────────────────────────── */}
        <motion.div
          variants={fadeInUp}
          className="flex flex-col sm:flex-row items-center justify-between gap-3"
        >
          <p className="text-xs text-zinc-600 font-mono">
            © {new Date().getFullYear()} {CANDIDATE_NAME} · {CANDIDATE_TITLE}
          </p>
          <p className="text-xs text-zinc-600 font-mono">
            Built with Next.js · TypeScript · Tailwind CSS · Framer Motion
          </p>
        </motion.div>
      </div>
    </motion.footer>
  );
}
