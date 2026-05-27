const STORAGE_KEY = "bidwars:bidder_name";

export function getBidderName(): string {
  if (typeof window === "undefined") return "Bidder_000";

  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored) return stored;

  const id = Math.floor(Math.random() * 900) + 100;
  const name = `Bidder_${id}`;
  window.localStorage.setItem(STORAGE_KEY, name);
  return name;
}
