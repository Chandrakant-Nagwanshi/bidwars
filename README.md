# BidWars

Multiplayer live auctions in real time. Open a room, share the code, and bid against other people in under 100ms.

Built as a public, NDA-free version of the real-time auction systems I shipped at [Lincpay](https://ai-copilot-portfolio.vercel.app/#experience). Same patterns (WebSocket sync, optimistic UI, presence tracking, soft-close timers) — open code this time.

## Stack

- **Next.js 16** (App Router) + **TypeScript** + **Tailwind 4**
- **Supabase Realtime** for broadcast channels + presence (no custom backend needed)
- **Supabase Postgres** for auction + bid persistence
- **Framer Motion** for animations
- **lucide-react** for icons

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Spin up a Supabase project (free, ~2 min)

1. Go to [supabase.com](https://supabase.com), sign in with GitHub, create a new project.
2. Once it's ready, open **Settings → API** and copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Copy the env file template and paste your values in:
   ```bash
   cp .env.local.example .env.local
   # then edit .env.local
   ```

### 3. Create the database tables

In the Supabase **SQL Editor**, run:

```sql
-- auctions table
create table public.auctions (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  title text not null,
  description text,
  starting_price numeric not null,
  current_price numeric not null,
  bid_increment numeric not null default 100,
  ends_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- bids table
create table public.bids (
  id uuid primary key default gen_random_uuid(),
  auction_id uuid references public.auctions(id) on delete cascade,
  bidder_name text not null,
  amount numeric not null,
  placed_at timestamptz not null default now()
);

create index bids_auction_id_idx on public.bids(auction_id, placed_at desc);

-- Row-Level Security: anyone can read; only authenticated can write
-- (For an MVP demo you can also just enable anon writes — tune later.)
alter table public.auctions enable row level security;
alter table public.bids enable row level security;

create policy "anyone can read auctions" on public.auctions for select using (true);
create policy "anyone can read bids"     on public.bids     for select using (true);
create policy "anyone can place bids"    on public.bids     for insert with check (true);

-- Enable Realtime on the bids table (Database → Replication in the dashboard)
```

### 4. Run it

```bash
npm run dev
```

Open `http://localhost:3000`. Click **Open the demo auction** to land in a room with mock data.

## What's already wired

- ✅ Landing page with **create / join** flow
- ✅ Auction room route at `/r/[code]`
- ✅ Supabase client (`src/lib/supabase.ts`)
- ✅ Shared types (`src/lib/types.ts`)
- ✅ Mock data showing in the auction room so you can iterate on UI before backend is hooked up
- ✅ Dark glassmorphic theme matching the parent portfolio

## What still needs building (your TODO list for Saturday)

In `src/app/r/[code]/page.tsx` look for the `// TODO` block. The fill-in plan:

1. **Load auction by code** — `supabase.from('auctions').select(...).eq('code', code).single()`
2. **Subscribe to bids** — `supabase.channel(`auction:${code}`).on('broadcast', { event: 'bid' }, handler)`
3. **Track presence** — `.on('presence', { event: 'sync' }, handler).track({ name })` to power the "connected bidders" counter
4. **Implement `placeBid`** — insert into `bids` table + broadcast a `bid` event on the channel
5. **Soft-close timer** — if a bid lands in the last 10s of an auction, extend `ends_at` by 10s server-side (Postgres function + trigger)
6. **Bid validation** — server-side check that new bid > current price + increment (Postgres function recommended)
7. **Bid history chart** — line chart of bid amounts over time (reuse the SVG approach from the portfolio's Playground, or use recharts)

## What to ship next (stretch)

- **Create-auction page** (`/new`) — set title, description, starting price, increment, duration, get a shareable room code
- **Persistent demo auction** — a cron/Edge Function that recreates the demo room when it ends, so the landing page always has live activity
- **Outbid notifications** — subtle sound + visual pulse when someone tops you
- **Auth (optional)** — Supabase Auth with magic link to claim a stable bidder identity
- **Rate limiting** — RLS policies or Edge Functions to prevent bot bidding

## Deployment

1. Push to GitHub: `git remote add origin git@github.com:Chandrakant-Nagwanshi/bidwars.git && git push -u origin main`
2. Import the repo on [vercel.com/new](https://vercel.com/new) (you already have a Vercel account from your portfolio)
3. **Add the two env vars** in the Vercel project settings (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
4. Deploy. Vercel will give you `bidwars.vercel.app` (or whatever name you pick)
5. Update the **Personal Work** card in your portfolio to flip `status` from `"in-progress"` → `"live"` and add the demo + GitHub URLs

## Why this exists

Lincpay's auction engine code is under NDA. This repo proves the exact same skills — multi-user WebSocket sync, real-time price updates, presence tracking, complex state — with 100% public code you can read, fork, and run. When a recruiter asks "tell me about your real-time work," I send them this.

— Chandrakant Nagwanshi · [portfolio](https://ai-copilot-portfolio.vercel.app)
