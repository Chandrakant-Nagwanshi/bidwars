export interface Auction {
  id: string;
  code: string;
  title: string;
  description: string;
  startingPrice: number;
  currentPrice: number;
  bidIncrement: number;
  endsAt: string;
  createdAt: string;
}

export interface Bid {
  id: string;
  auctionId: string;
  bidderName: string;
  amount: number;
  placedAt: string;
}

export interface AuctionRoomState {
  auction: Auction | null;
  bids: Bid[];
  connectedBidders: number;
  status: "loading" | "live" | "ended" | "error";
}

export type RealtimeBidPayload = {
  type: "bid";
  bid: Bid;
};

export type RealtimeAuctionEndPayload = {
  type: "auction_ended";
  finalPrice: number;
  winner: string | null;
};

export type RealtimePayload = RealtimeBidPayload | RealtimeAuctionEndPayload;
