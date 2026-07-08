"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { navLinks, CANDIDATE_NAME, CANDIDATE_TITLE, CANDIDATE_COMPANY, CANDIDATE_EMAIL, CANDIDATE_LINKEDIN, CANDIDATE_GITHUB, APP_NAME } from "@/lib/data";
import { Code2 as Github, Briefcase as Linkedin, Mail, Zap, Activity, Terminal, Shield } from 'lucide-react';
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand column */}
          <motion.div variants={fadeInUp} className="lg:col-span-2">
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
            <p className="text-sm text-zinc-400 leading-relaxed max-w-sm mb-6">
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
                className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 hover:text-emerald-400 hover:border-emerald-500/40 transition-all duration-200"
                aria-label="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href={CANDIDATE_LINKEDIN}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 hover:text-cyan-400 hover:border-cyan-500/40 transition-all duration-200"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href={`mailto:${CANDIDATE_EMAIL}`}
                className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 hover:text-amber-400 hover:border-amber-500/40 transition-all duration-200"
                aria-label="Email"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </motion.div>

          {/* Navigation */}
          <motion.div variants={fadeInUp}>
            <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-4">
              Navigation
            </div>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`text-sm font-mono transition-colors duration-200 flex items-center gap-2 group ${
                      pathname === link.href
                        ? "text-emerald-400"
                        : "text-zinc-500 hover:text-zinc-200"
                    }`}
                  >
                    <span className="w-1 h-1 rounded-full bg-zinc-700 group-hover:bg-emerald-500 transition-colors duration-200" />
                    {link.label}
                    {link.badge && (
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        {link.badge}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Tech Stack */}
          <motion.div variants={fadeInUp}>
            <div className="text-[10px] font-mono text-zinc-600 tracking-widest uppercase mb-4">
              Tech Stack
            </div>
            <div className="flex flex-wrap gap-2">
              {techStack.map((tech) => (
                <span
                  key={tech}
                  className="text-[10px] font-mono px-2 py-1 rounded bg-zinc-900 border border-zinc-800 text-zinc-500 hover:text-emerald-400 hover:border-emerald-500/30 transition-all duration-200 cursor-default"
                >
                  {tech}
                </span>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Bottom bar */}
        <motion.div
          variants={fadeInUp}
          className="mt-12 pt-8 border-t border-zinc-800/60 flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <div className="text-[11px] font-mono text-zinc-600">
            © {new Date().getFullYear()} {CANDIDATE_NAME} · {APP_NAME}
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-mono text-zinc-600">All systems operational</span>
            </div>
            <div className="text-[10px] font-mono text-zinc-700">v2.4.1-stable</div>
          </div>
        </motion.div>
      </div>
    </motion.footer>
  );
}
