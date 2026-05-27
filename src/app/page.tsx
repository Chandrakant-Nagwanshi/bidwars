"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Gavel, Zap, Radio, ArrowRight } from "lucide-react";

export default function Home() {
  const router = useRouter();
  const [roomCode, setRoomCode] = useState("");

  const handleJoin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const code = roomCode.trim().toUpperCase();
    if (!code) return;
    router.push(`/r/${code}`);
  };

  return (
    <main className="relative min-h-screen flex flex-col">
      <div className="mesh-gradient animate-pulse-slow" />
      <div className="absolute top-1/4 -left-32 w-[40rem] h-[40rem] rounded-full bg-violet-600/10 blur-[140px] animate-float pointer-events-none" />
      <div
        className="absolute bottom-1/4 -right-32 w-[40rem] h-[40rem] rounded-full bg-cyan-500/10 blur-[140px] animate-float pointer-events-none"
        style={{ animationDelay: "4s" }}
      />

      <header className="relative z-10 max-w-[1200px] mx-auto w-full px-5 md:px-10 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-violet-600 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-violet-500/20">
            <Gavel className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-black text-xl text-white tracking-tight">BidWars</span>
        </div>
        <a
          href="https://github.com/Chandrakant-Nagwanshi/bidwars"
          target="_blank"
          rel="noreferrer"
          className="text-xs font-bold text-gray-400 hover:text-white transition-colors"
        >
          GitHub →
        </a>
      </header>

      <section className="relative z-10 flex-1 flex items-center justify-center px-5">
        <div className="max-w-3xl mx-auto text-center flex flex-col items-center gap-8 py-16">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            Open beta · join any room with a code
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-display font-black tracking-tight leading-[1] text-5xl md:text-7xl"
          >
            Live auctions, <span className="text-gradient">multiplayer.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-gray-400 text-base md:text-lg max-w-xl leading-relaxed"
          >
            Open a room. Share the code. Watch strangers fight over a price in real time. Built on Supabase Realtime — every bid syncs in under 100ms.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="w-full max-w-md flex flex-col gap-3"
          >
            <button
              onClick={() => router.push("/r/DEMO")}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-display font-black text-sm transition-all shadow-xl shadow-violet-500/30 active:scale-95 cursor-pointer"
            >
              Open the demo auction
              <ArrowRight className="w-4 h-4" />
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
                className="px-5 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed border border-white/10 text-white text-sm font-display font-black transition-all active:scale-95 cursor-pointer"
              >
                Join
              </button>
            </form>
          </motion.div>
        </div>
      </section>

      <section className="relative z-10 max-w-[1200px] mx-auto w-full px-5 md:px-10 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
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
          ].map((card, i) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.4 }}
              viewport={{ once: true }}
              className="glass rounded-2xl p-5"
            >
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mb-3">
                <card.icon className="w-4 h-4 text-violet-400" />
              </div>
              <h3 className="font-display font-black text-white text-base">{card.title}</h3>
              <p className="text-gray-400 text-sm mt-1.5 leading-relaxed">{card.body}</p>
            </motion.div>
          ))}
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
        as a public version of the WebSocket auction systems shipped at Lincpay.
      </footer>
    </main>
  );
}
