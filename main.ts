// solana-research-formula — main.ts
// Writes the daily Solana research formula to /output/entry.txt.
// Run with: node main.ts
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const OUT_DIR = "/output";
const OUT_FILE = `${OUT_DIR}/entry.txt`;

// The formula is kept as labelled blocks so each part stays readable
// and editable on its own; they are joined with single spaces.
const blocks: string[] = [
  "SOLANA DAILY RESEARCH — 06:00 UTC.",
  "SOURCES: CoinGecko price+vol; Birdeye pairs+liq; Helius whales+new mints; LunarCrush mentions.",
  "LOOP: 1) Fetch all 4, cache 5m. 2) Flag: price ±5%/24h; vol 3x 7d median; new pair >$500k liq + $1M vol; whale move >$1M; mentions +200% vs 7d median. 3) Alert only if 2+ flags agree on one asset.",
  "ALERTS: Telegram #sol-alerts, INFO/WATCH/ACT tiers.",
  "DEDUP: SQLite log; same asset+flag silent 6h unless threshold doubles; 18:00 UTC digest on quiet days.",
  "FAIL: retry 3x/60s; source down twice = STALE, skip it; price feed down = halt + Telegram FEED DOWN.",
  "≤100 calls/day.",
];

const formula = blocks.join(" ");

// Whitespace gate: the entry must be real text, not blank, with no
// stray leading or trailing space and no accidental double spaces.
if (formula.length < 1 || formula.length > 600) {
  throw new Error(`formula is ${formula.length} chars, outside the 1-600 gate`);
}
if (formula !== formula.trim()) {
  throw new Error("formula has leading or trailing whitespace");
}
if (/\s{2,}/.test(formula)) {
  throw new Error("formula contains a run of two or more spaces");
}

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT_FILE, formula, "utf8");

// Read-back check: what landed on disk must be byte-for-byte the
// formula we built, or the run fails loudly instead of shipping
// a truncated or altered entry.
const written = readFileSync(OUT_FILE, "utf8");
if (written !== formula) {
  throw new Error("read-back mismatch: /output/entry.txt differs from the formula");
}
console.log(`wrote ${formula.length} chars to ${OUT_FILE}`);
