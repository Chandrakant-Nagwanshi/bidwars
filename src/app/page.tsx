"use client";

import React, { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Code as CodeIcon,
  Gavel,
  Radio,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

const headlineWords = ["Live", "auctions,"];
const headlineAccent = ["multiplayer."];

const statusPills = [
  { icon: Radio, label: "Sub-100ms sync", accent: "violet" },
  { icon: ShieldCheck, label: "No signup", accent: "cyan" },
  { icon: CodeIcon, label: "Open source", accent: "emerald" },
];

const featureCards = [
  {
    icon: Zap,
    title: "Sub-100ms sync",
    body: "Bids broadcast over Supabase Realtime. The other phone in the room sees your bid before you can blink.",
  },
  {
    icon: Radio,
    title: "No accounts",
    body: "Type a name, you're in. Recruiters can test the system end-to-end without signing up for anything.",
  },
  {
    icon: Gavel,
    title: "Real auction logic",
    body: "Bid validation, increment rules, soft-close timers, outbid notifications — the same primitives used in production.",
  },
];

const accentDot = {
  violet: "bg-violet-400",
  cyan: "bg-cyan-400",
  emerald: "bg-emerald-400",
} as const;

const accentText = {
  violet: "text-violet-400",
  cyan: "text-cyan-400",
  emerald: "text-emerald-400",
} as const;

export default function Home() {
  const router = useRouter();
  const [roomCode, setRoomCode] = useState("");

  const handleJoin = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const code = roomCode.trim().toUpperCase();
    if (!code) return;
    router.push(`/r/${code}`);
  };

  return (
    <main className="relative min-h-screen flex flex-col">
      <div className="mesh-gradient animate-pulse-slow" />
      <div className="noise-overlay" />
      <div className="absolute top-1/4 -left-32 w-[40rem] h-[40rem] rounded-full bg-violet-600/10 blur-[140px] animate-float pointer-events-none" />
      <div
        className="absolute bottom-1/4 -right-32 w-[40rem] h-[40rem] rounded-full bg-cyan-500/10 blur-[140px] animate-float pointer-events-none"
        style={{ animationDelay: "4s" }}
      />

      {/* HEADER */}
      <motion.header
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative z-10 max-w-[1200px] mx-auto w-full px-5 md:px-10 py-5 flex items-center justify-between"
      >
        <Link href="/" className="flex items-center gap-3 group cursor-pointer">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-violet-600 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-violet-500/20 group-hover:scale-105 transition-transform">
            <Gavel className="w-4 h-4 text-white" />
          </div>
          <div className="hidden sm:flex flex-col leading-tight">
            <span className="font-display font-black text-lg text-white tracking-tight">BidWars</span>
            <span className="text-[9px] text-violet-400 font-black tracking-widest uppercase flex items-center gap-1 font-display">
              <Sparkles className="w-3 h-3" /> Multiplayer · realtime
            </span>
          </div>
        </Link>
        <div className="flex items-center gap-3">
          <a
            href="https://github.com/Chandrakant-Nagwanshi/bidwars"
            target="_blank"
            rel="noreferrer"
            className="text-xs font-bold text-gray-400 hover:text-white transition-colors hidden sm:inline-flex items-center gap-1"
          >
            View source on GitHub →
          </a>
          <a
            href="https://ai-copilot-portfolio.vercel.app"
            target="_blank"
            rel="noreferrer"
            className="px-3.5 py-2 rounded-full text-xs font-bold bg-white/5 hover:bg-white/10 border border-white/10 text-white transition-all"
          >
            ← Portfolio
          </a>
        </div>
      </motion.header>

      {/* HERO */}
      <section className="relative z-10 flex-1 flex items-center justify-center px-5 pb-24 pt-8">
        <div className="max-w-3xl mx-auto text-center flex flex-col items-center gap-7 py-12">
          {/* status pills */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-wrap items-center justify-center gap-2.5"
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 shadow-inner">
              <span className="relative flex w-2 h-2">
                <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-75" />
                <span className="relative w-2 h-2 rounded-full bg-emerald-400" />
              </span>
              Live · open beta
            </span>
            {statusPills.map((p) => (
              <span
                key={p.label}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-white/5 text-gray-200 border border-white/10"
              >
                <p.icon className={`w-3.5 h-3.5 ${accentText[p.accent as keyof typeof accentText]}`} />
                {p.label}
              </span>
            ))}
          </motion.div>

          {/* headline */}
          <h1 className="font-display font-black tracking-tight leading-[0.95] text-5xl sm:text-6xl md:text-7xl lg:text-8xl">
            <span className="block">
              {headlineWords.map((w, i) => (
                <motion.span
                  key={w + i}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.07, duration: 0.5, ease: "easeOut" }}
                  className="inline-block mr-3 lg:mr-4 text-white"
                >
                  {w}
                </motion.span>
              ))}
            </span>
            <span className="block mt-1">
              {headlineAccent.map((w, i) => (
                <motion.span
                  key={w + i}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.07, duration: 0.5, ease: "easeOut" }}
                  className="inline-block mr-3 lg:mr-4 text-gradient"
                >
                  {w}
                </motion.span>
              ))}
            </span>
          </h1>

          {/* subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="text-gray-300 text-base md:text-lg max-w-xl leading-relaxed"
          >
            Open a room. Share the code. Watch strangers fight over a price in real time. Built on{" "}
            <span className="text-violet-300 font-semibold">Supabase Realtime</span> — every bid syncs in under 100ms.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.75, duration: 0.5 }}
            className="w-full max-w-md flex flex-col gap-3 mt-2"
          >
            <button
              onClick={() => router.push("/r/DEMO")}
              className="group w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-display font-black text-sm transition-all shadow-xl shadow-violet-500/30 hover:shadow-violet-500/50 hover:-translate-y-0.5 active:scale-95 cursor-pointer"
            >
              Open the demo auction
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>

            <form onSubmit={handleJoin} className="flex gap-2">
              <input
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                placeholder="Room code (e.g. AUCT-123)"
                maxLength={20}
                className="flex-1 bg-[#1A1A22] border border-white/10 rounded-2xl px-4 py-3.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-violet-500/50 transition-all uppercase tracking-wider font-mono"
              />
              <button
                type="submit"
                disabled={!roomCode.trim()}
                className="px-5 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed border border-white/10 text-white text-sm font-display font-black transition-all hover:-translate-y-0.5 active:scale-95 cursor-pointer"
              >
                Join
              </button>
            </form>
          </motion.div>

          {/* scroll indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.6 }}
            className="flex flex-col items-center gap-1.5 text-gray-500 mt-6"
          >
            <span className="text-[10px] uppercase tracking-widest font-bold font-display">How it works</span>
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            >
              <ArrowDown className="w-4 h-4" />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="relative z-10 max-w-[1200px] mx-auto w-full px-5 md:px-10 pb-24">
        <div className="mb-12 max-w-2xl">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-block px-3 py-1.5 rounded-lg text-[10px] font-black tracking-widest uppercase bg-violet-500/10 text-violet-400 border border-violet-500/20 mb-4 font-display"
          >
            01 · How it works
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl lg:text-5xl font-display font-black tracking-tight text-white leading-tight"
          >
            Three things that make this <span className="text-gradient">feel real.</span>
          </motion.h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {featureCards.map((card, i) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.4 }}
              viewport={{ once: true }}
              className="glass rounded-2xl p-6 hover:border-violet-500/30 transition-colors group"
            >
              <div className="w-11 h-11 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mb-4 group-hover:bg-violet-500/20 transition-colors">
                <card.icon className="w-4.5 h-4.5 text-violet-400" />
              </div>
              <h3 className="font-display font-black text-white text-lg">{card.title}</h3>
              <p className="text-gray-400 text-sm mt-2 leading-relaxed">{card.body}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA — back to portfolio */}
      <section className="relative z-10 max-w-[1100px] mx-auto w-full px-5 md:px-10 pb-24">
        <div className="relative panel rounded-3xl p-8 md:p-12 overflow-hidden text-center">
          <div className="absolute -top-32 -left-32 w-[28rem] h-[28rem] rounded-full bg-violet-600/10 blur-[120px] pointer-events-none" />
          <div className="absolute -bottom-32 -right-32 w-[28rem] h-[28rem] rounded-full bg-cyan-500/10 blur-[120px] pointer-events-none" />
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <span className="inline-block px-3 py-1.5 rounded-lg text-[10px] font-black tracking-widest uppercase bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 mb-4 font-display">
              Why this exists
            </span>
            <h2 className="text-2xl md:text-4xl font-display font-black tracking-tight text-white leading-tight">
              Public proof of the WebSocket auction work I shipped at{" "}
              <span className="text-gradient">Lincpay.</span>
            </h2>
            <p className="text-gray-300 text-sm md:text-base mt-4 leading-relaxed max-w-2xl mx-auto">
              The production code is under NDA. This open repo proves the same skills — multi-user state sync, presence tracking, complex bid logic — with zero confidentiality risk.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 mt-7">
              <a
                href="https://ai-copilot-portfolio.vercel.app"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-display font-black transition-all shadow-md shadow-violet-500/20 hover:-translate-y-0.5 active:scale-95 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Visit portfolio
              </a>
              <a
                href="https://github.com/Chandrakant-Nagwanshi/bidwars"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-sm font-display font-black transition-all hover:-translate-y-0.5 active:scale-95 cursor-pointer"
              >
                Read the source
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      <footer className="relative z-10 w-full border-t border-white/8 py-5 px-5 md:px-10 text-center text-[11px] text-gray-500 font-semibold">
        Built by{" "}
        <a
          href="https://ai-copilot-portfolio.vercel.app"
          target="_blank"
          rel="noreferrer"
          className="text-violet-300 hover:text-violet-200 transition-colors"
        >
          Chandrakant Nagwanshi
        </a>{" "}
        · Next.js 16 · Supabase Realtime · React 19 · Tailwind 4 · Framer Motion 12
        <span className="hidden sm:inline">
          {" "}
          · <span className={accentDot.emerald + " inline-block w-1.5 h-1.5 rounded-full mr-1 align-middle animate-pulse"} />
          built as a public version of the WebSocket auction systems shipped at Lincpay
        </span>
      </footer>
    </main>
  );
}
