import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LocaleProvider from "@/components/LocaleProvider";
import LanguageToggle from "@/components/LanguageToggle";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  formatDetection: { telephone: false, date: false, email: false, address: false },
  title: "Rao Muhammad Ali | Quality Engineering Command Center",
  description:
    "SQA Engineer at DaticsAI. Hyper-complex quality engineering portfolio featuring automation suites, chaos engineering, pipeline gates, and deep-tech testing methodology.",
  keywords: [
    "SQA Engineer",
    "Quality Engineering",
    "Test Automation",
    "Playwright",
    "JMeter",
    "Chaos Engineering",
    "DaticsAI",
    "Rao Muhammad Ali",
  ],
  authors: [{ name: "Rao Muhammad Ali" }],
  openGraph: {
    title: "Rao Muhammad Ali | Quality Engineering Command Center",
    description:
      "SQA Engineer at DaticsAI — automation, chaos engineering, and deep-tech testing methodology.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <link
          rel="preconnect"
          href="https://fonts.googleapis.com"
        />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&family=Fira+Code:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className="bg-[#09090b] text-zinc-100 antialiased min-h-screen overflow-x-hidden"
        style={{ fontFamily: "var(--font-inter), sans-serif" }}
      >
        {/* Skip to content link for accessibility */}
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>

        {/* Grid matrix overlay */}
        <div
          className="fixed inset-0 pointer-events-none z-0"
          style={{
            backgroundImage: `
              linear-gradient(rgba(16,185,129,0.03) 1px, transparent 1px),
              linear-gradient(90deg, rgba(16,185,129,0.03) 1px, transparent 1px)
            `,
            backgroundSize: "40px 40px",
          }}
        />
        {/* Ambient glow */}
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-0 w-64 h-64 bg-amber-500/3 rounded-full blur-3xl" />
        </div>
        {/* Scanline overlay */}
        <div className="scanline" aria-hidden="true" />

        <LocaleProvider>
          <div className="relative z-10 flex flex-col min-h-screen">
            <Navbar />
            <main id="main-content" className="flex-1 pt-16">{children}</main>
            <Footer />
          </div>
          <LanguageToggle />
        </LocaleProvider>
      </body>
    </html>
  );
}
