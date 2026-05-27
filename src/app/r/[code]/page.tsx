"use client";

import { use, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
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

      await channel.subscribe(async (status) => {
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
      <div className="absolute top-1/4 -left-32 w-[40rem] h-[40rem] rounded-full bg-violet-600/10 blur-[140px] animate-float pointer-events-none" />

      <header className="relative z-10 max-w-[1200px] mx-auto w-full px-5 md:px-10 py-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-gray-400 hover:text-white text-sm font-bold transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex flex-col items-end leading-tight">
            <span className="text-[9px] font-black tracking-widest uppercase text-gray-500 font-display">You are</span>
            <span className="text-xs font-bold font-mono text-violet-300">{bidderName}</span>
          </div>
          <span className="text-[10px] font-black tracking-widest uppercase text-gray-500 font-display">Room</span>
          <code className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sm font-mono font-bold text-violet-300">{code}</code>
        </div>
      </header>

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
          <div className="glass rounded-3xl p-10 text-center text-gray-400">Loading auction…</div>
        ) : state.status === "error" || !state.auction ? (
          <div className="glass rounded-3xl p-10 text-center">
            <h2 className="text-2xl font-display font-black text-white">No auction at code {code}</h2>
            <p className="text-gray-400 mt-2">
              Double-check the code, or{" "}
              <Link href="/r/DEMO" className="text-violet-300 hover:text-violet-200 underline underline-offset-4">
                open the demo auction
              </Link>{" "}
              instead.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="lg:col-span-2 glass rounded-3xl p-6 md:p-8 flex flex-col gap-6"
            >
              <header>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black tracking-widest uppercase bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-display">
                  <Radio className="w-3 h-3" />
                  Live
                </span>
                <h1 className="text-3xl md:text-4xl font-display font-black text-white tracking-tight mt-3">
                  {state.auction.title}
                </h1>
                <p className="text-gray-400 text-base mt-2 leading-relaxed">{state.auction.description}</p>
              </header>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white/3 border border-white/8 rounded-2xl p-5">
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest font-black font-display block">Current price</span>
                  <span className="text-3xl md:text-4xl font-display font-black text-gradient block mt-1">
                    ₹{(state.auction.currentPrice * 83).toLocaleString("en-IN")}
                  </span>
                  <span className="text-[10px] text-gray-500 mt-1 font-semibold block">
                    ${state.auction.currentPrice.toLocaleString("en-US")} USD
                  </span>
                </div>
                <div className="bg-white/3 border border-white/8 rounded-2xl p-5">
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest font-black font-display block">In room</span>
                  <span className="text-3xl md:text-4xl font-display font-black text-white mt-1 flex items-center gap-2">
                    <Users className="w-6 h-6 text-cyan-400" />
                    {state.connectedBidders}
                  </span>
                  <span className="text-[10px] text-gray-500 mt-1 font-semibold block">Bidders connected</span>
                </div>
              </div>

              <button
                onClick={handlePlaceBid}
                disabled={isPlacing}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 disabled:from-white/10 disabled:to-white/10 disabled:text-gray-500 text-black font-display font-black text-sm transition-all shadow-xl shadow-emerald-500/20 disabled:shadow-none active:scale-95 cursor-pointer disabled:cursor-not-allowed"
              >
                <TrendingUp className="w-4 h-4" />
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

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass rounded-3xl p-6 flex flex-col gap-4"
            >
              <header className="flex items-center justify-between pb-3 border-b border-white/8">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest font-display flex items-center gap-2">
                  <Gavel className="w-3.5 h-3.5 text-violet-400" />
                  Bid feed
                </span>
                <span className="text-[9px] text-emerald-400 font-mono lowercase flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  realtime
                </span>
              </header>

              <ul className="space-y-2">
                {state.bids.length === 0 ? (
                  <li className="text-sm text-gray-500 text-center py-6">No bids yet. Be the first.</li>
                ) : (
                  state.bids.map((bid, idx) => {
                    const isYou = bid.bidderName === bidderName;
                    return (
                      <li
                        key={bid.id}
                        className={`flex justify-between items-center text-sm p-3 rounded-xl border transition-all ${
                          idx === 0
                            ? "bg-violet-500/10 border-violet-500/20 text-violet-200 font-bold shadow-md"
                            : "bg-white/3 border-white/3 text-gray-400"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          {idx === 0 && <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />}
                          {bid.bidderName}
                          {isYou && (
                            <span className="text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300 border border-violet-500/30 font-display">
                              you
                            </span>
                          )}
                        </span>
                        <span className="font-mono">${bid.amount.toLocaleString()}</span>
                      </li>
                    );
                  })
                )}
              </ul>
            </motion.div>
          </div>
        )}
      </section>
    </main>
  );
}
