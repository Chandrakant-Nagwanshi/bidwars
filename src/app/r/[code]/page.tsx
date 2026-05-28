"use client";

import { use, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Gavel, Radio, TrendingUp, Users } from "lucide-react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { getBidderName } from "@/lib/bidder";
import type { Auction, AuctionRoomState, Bid } from "@/lib/types";

interface PageProps {
  params: Promise<{ code: string }>;
}

type AuctionRow = {
  id: string;
  code: string;
  title: string;
  description: string | null;
  starting_price: number | string;
  current_price: number | string;
  bid_increment: number | string;
  ends_at: string;
  created_at: string;
};

type BidRow = {
  id: string;
  auction_id: string;
  bidder_name: string;
  amount: number | string;
  placed_at: string;
};

function rowToAuction(row: AuctionRow): Auction {
  return {
    id: row.id,
    code: row.code,
    title: row.title,
    description: row.description ?? "",
    startingPrice: Number(row.starting_price),
    currentPrice: Number(row.current_price),
    bidIncrement: Number(row.bid_increment),
    endsAt: row.ends_at,
    createdAt: row.created_at,
  };
}

function rowToBid(row: BidRow): Bid {
  return {
    id: row.id,
    auctionId: row.auction_id,
    bidderName: row.bidder_name,
    amount: Number(row.amount),
    placedAt: row.placed_at,
  };
}

export default function AuctionRoomPage({ params }: PageProps) {
  const { code } = use(params);
  const [bidderName, setBidderName] = useState<string>("Bidder_000");
  const [isPlacing, setIsPlacing] = useState(false);
  const [bidError, setBidError] = useState<string | null>(null);
  const channelRef = useRef<RealtimeChannel | null>(null);

  const [state, setState] = useState<AuctionRoomState>(() => ({
    auction: null,
    bids: [],
    connectedBidders: 1,
    status: isSupabaseConfigured ? "loading" : "error",
  }));

  // Resolve the bidder name on the client (localStorage isn't available during SSR,
  // and the lazy useState initializer can't read it either without a hydration mismatch).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setBidderName(getBidderName());
  }, []);

  // Load auction + bids + subscribe to realtime channel.
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    let cancelled = false;
    let channel: RealtimeChannel | null = null;

    (async () => {
      const { data: auctionData, error: auctionErr } = await supabase
        .from("auctions")
        .select("*")
        .eq("code", code)
        .maybeSingle();

      if (cancelled) return;

      if (auctionErr || !auctionData) {
        setState((s) => ({ ...s, status: "error" }));
        return;
      }

      const auction = rowToAuction(auctionData as AuctionRow);

      const { data: bidsData } = await supabase
        .from("bids")
        .select("*")
        .eq("auction_id", auction.id)
        .order("placed_at", { ascending: false })
        .limit(20);

      if (cancelled) return;

      const bids = ((bidsData as BidRow[] | null) ?? []).map(rowToBid);

      setState({
        auction,
        bids,
        connectedBidders: 1,
        status: "live",
      });

      channel = supabase.channel(`auction:${code}`, {
        config: {
          broadcast: { self: false },
          presence: { key: bidderName || "anonymous" },
        },
      });

      channel.on("broadcast", { event: "bid" }, ({ payload }) => {
        const bid = payload as Bid;
        setState((s) => ({
          ...s,
          bids: [bid, ...s.bids.filter((b) => b.id !== bid.id)].slice(0, 50),
          auction: s.auction ? { ...s.auction, currentPrice: bid.amount } : s.auction,
        }));
      });

      channel.on("presence", { event: "sync" }, () => {
        if (!channel) return;
        const presence = channel.presenceState();
        const count = Object.keys(presence).length;
        setState((s) => ({ ...s, connectedBidders: Math.max(1, count) }));
      });

      channel.subscribe(async (status) => {
        if (status === "SUBSCRIBED" && channel) {
          await channel.track({ name: bidderName, joinedAt: new Date().toISOString() });
        }
      });

      channelRef.current = channel;
    })();

    return () => {
      cancelled = true;
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [code, bidderName]);

  const handlePlaceBid = async () => {
    if (!state.auction || isPlacing) return;
    setBidError(null);
    setIsPlacing(true);

    const newAmount = state.auction.currentPrice + state.auction.bidIncrement;

    const { data, error } = await supabase
      .from("bids")
      .insert({
        auction_id: state.auction.id,
        bidder_name: bidderName,
        amount: newAmount,
      })
      .select()
      .single();

    if (error || !data) {
      setBidError(error?.message ?? "Could not place bid");
      setIsPlacing(false);
      return;
    }

    const newBid = rowToBid(data as BidRow);

    await supabase
      .from("auctions")
      .update({ current_price: newAmount })
      .eq("id", state.auction.id);

    setState((s) => ({
      ...s,
      bids: [newBid, ...s.bids.filter((b) => b.id !== newBid.id)].slice(0, 50),
      auction: s.auction ? { ...s.auction, currentPrice: newAmount } : s.auction,
    }));

    if (channelRef.current) {
      await channelRef.current.send({
        type: "broadcast",
        event: "bid",
        payload: newBid,
      });
    }

    setIsPlacing(false);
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
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="relative z-10 max-w-[1200px] mx-auto w-full px-5 md:px-10 py-5 flex items-center justify-between gap-4"
      >
        <Link
          href="/"
          className="flex items-center gap-2 text-gray-400 hover:text-white text-sm font-bold transition-colors group cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span className="hidden sm:inline">Back to BidWars</span>
        </Link>

        <div className="flex items-center gap-2.5">
          <span className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold bg-white/5 text-gray-200 border border-white/10">
            <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest font-display">You are</span>
            <span className="font-mono text-violet-300">{bidderName}</span>
          </span>
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold bg-violet-500/10 text-violet-200 border border-violet-500/20">
            <span className="text-[9px] font-black text-violet-400 uppercase tracking-widest font-display">Room</span>
            <code className="font-mono text-violet-100">{code}</code>
          </span>
        </div>
      </motion.header>

      {!isSupabaseConfigured && (
        <div className="relative z-10 max-w-[1200px] mx-auto w-full px-5 md:px-10 mb-4">
          <div className="px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-200 text-sm">
            <strong className="font-bold">Supabase not configured.</strong> Add your project URL + anon key to{" "}
            <code className="font-mono text-[12px] bg-amber-500/10 px-1.5 py-0.5 rounded">.env.local</code>.
          </div>
        </div>
      )}

      <section className="relative z-10 flex-1 max-w-[1200px] mx-auto w-full px-5 md:px-10 pb-16">
        {state.status === "loading" ? (
          <div className="glass rounded-3xl p-16 text-center">
            <div className="inline-flex items-center gap-3 text-gray-400 text-sm">
              <span className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
              Loading auction…
            </div>
          </div>
        ) : state.status === "error" || !state.auction ? (
          <div className="glass rounded-3xl p-12 text-center">
            <h2 className="text-3xl md:text-4xl font-display font-black text-white">No auction at code <span className="text-gradient">{code}</span></h2>
            <p className="text-gray-400 mt-3 text-base">
              Double-check the code, or{" "}
              <Link href="/r/DEMO" className="text-violet-300 hover:text-violet-200 underline underline-offset-4 font-bold">
                open the demo auction
              </Link>{" "}
              instead.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* MAIN AUCTION CARD */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-2 glass rounded-3xl p-6 md:p-8 flex flex-col gap-7"
            >
              <header>
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black tracking-widest uppercase bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-display">
                    <span className="relative flex w-1.5 h-1.5">
                      <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-75" />
                      <span className="relative w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    </span>
                    Live
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black tracking-widest uppercase bg-white/5 text-gray-300 border border-white/10 font-display">
                    <Radio className="w-3 h-3 text-cyan-400" />
                    Realtime sync
                  </span>
                </div>
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-display font-black text-white tracking-tight leading-[1.05]">
                  {state.auction.title}
                </h1>
                <p className="text-gray-400 text-base mt-3 leading-relaxed">{state.auction.description}</p>
              </header>

              <div className="grid grid-cols-2 gap-3">
                <div className="panel rounded-2xl p-5">
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest font-black font-display block">
                    Current price
                  </span>
                  <motion.div
                    key={state.auction.currentPrice}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <span className="text-3xl md:text-4xl font-display font-black text-gradient block mt-1">
                      ₹{(state.auction.currentPrice * 83).toLocaleString("en-IN")}
                    </span>
                  </motion.div>
                  <span className="text-[10px] text-gray-500 mt-1 font-semibold block">
                    ${state.auction.currentPrice.toLocaleString("en-US")} USD
                  </span>
                </div>
                <div className="panel rounded-2xl p-5">
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest font-black font-display block">
                    In room
                  </span>
                  <motion.div
                    key={state.connectedBidders}
                    initial={{ scale: 0.9, opacity: 0.6 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 320, damping: 22 }}
                    className="text-3xl md:text-4xl font-display font-black text-white mt-1 flex items-center gap-2"
                  >
                    <Users className="w-6 h-6 text-cyan-400" />
                    {state.connectedBidders}
                  </motion.div>
                  <span className="text-[10px] text-gray-500 mt-1 font-semibold block">Bidders connected</span>
                </div>
              </div>

              <button
                onClick={handlePlaceBid}
                disabled={isPlacing}
                className="group w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 disabled:from-white/10 disabled:to-white/10 disabled:text-gray-500 text-black font-display font-black text-sm transition-all shadow-xl shadow-emerald-500/20 hover:shadow-emerald-500/40 disabled:shadow-none hover:-translate-y-0.5 active:scale-95 cursor-pointer disabled:cursor-not-allowed"
              >
                <TrendingUp className="w-4 h-4 group-hover:translate-y-[-1px] transition-transform" />
                {isPlacing
                  ? "Placing bid…"
                  : `Place bid (+ $${state.auction.bidIncrement})`}
              </button>

              {bidError && (
                <div className="px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-200 text-sm">
                  <strong className="font-bold">Bid failed:</strong> {bidError}
                </div>
              )}
            </motion.div>

            {/* BID FEED */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="glass rounded-3xl p-6 flex flex-col gap-4"
            >
              <header className="flex items-center justify-between pb-3 border-b border-white/8">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest font-display flex items-center gap-2">
                  <Gavel className="w-3.5 h-3.5 text-violet-400" />
                  Bid feed
                </span>
                <span className="text-[9px] text-emerald-400 font-mono lowercase flex items-center gap-1">
                  <span className="relative flex w-1.5 h-1.5">
                    <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-75" />
                    <span className="relative w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  </span>
                  realtime
                </span>
              </header>

              <ul className="space-y-2">
                <AnimatePresence initial={false}>
                  {state.bids.length === 0 ? (
                    <motion.li
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-sm text-gray-500 text-center py-8"
                    >
                      No bids yet. Be the first.
                    </motion.li>
                  ) : (
                    state.bids.map((bid, idx) => {
                      const isYou = bid.bidderName === bidderName;
                      const isTop = idx === 0;
                      return (
                        <motion.li
                          key={bid.id}
                          layout
                          initial={{ opacity: 0, x: 28 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -28 }}
                          transition={{ duration: 0.28, ease: "easeOut" }}
                          className={`flex justify-between items-center text-sm p-3 rounded-xl border transition-colors ${
                            isTop
                              ? "bg-violet-500/10 border-violet-500/30 text-violet-100 font-bold shadow-md shadow-violet-500/10"
                              : "bg-white/3 border-white/5 text-gray-400"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            {isTop && (
                              <span className="relative flex w-1.5 h-1.5">
                                <span className="absolute inset-0 rounded-full bg-violet-400 animate-ping opacity-75" />
                                <span className="relative w-1.5 h-1.5 rounded-full bg-violet-400" />
                              </span>
                            )}
                            <span className="font-mono">{bid.bidderName}</span>
                            {isYou && (
                              <span className="text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300 border border-violet-500/30 font-display">
                                you
                              </span>
                            )}
                          </span>
                          <span className="font-mono tabular-nums">${bid.amount.toLocaleString()}</span>
                        </motion.li>
                      );
                    })
                  )}
                </AnimatePresence>
              </ul>
            </motion.div>
          </div>
        )}
      </section>

      <footer className="relative z-10 w-full border-t border-white/8 py-5 px-5 md:px-10 text-center text-[11px] text-gray-500 font-semibold">
        Open two browsers on this URL — bids broadcast under 100ms across both. Built by{" "}
        <a
          href="https://ai-copilot-portfolio.vercel.app"
          target="_blank"
          rel="noreferrer"
          className="text-violet-300 hover:text-violet-200 transition-colors"
        >
          Chandrakant Nagwanshi
        </a>
        .
      </footer>
    </main>
  );
}
