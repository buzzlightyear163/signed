// SIGNED: writes scripts/_samples.json, real ML-DSA-65 example proofs for the sample coins in scripts/_lp.py,
// so local previews and QA screenshots show seals and live checks. Run: python3 -c '...' > coins, then npx tsx scripts/pq_samples.ts <coins.json>
import { readFileSync, writeFileSync } from "fs";
import { exampleInfo } from "../src/lib/pq";

const coins: { mint: string; symbol: string; creator: string; platform: string }[] = JSON.parse(readFileSync(process.argv[2], "utf8"));
const ALPH = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const out: Record<string, unknown> = {};
for (const c of coins) {
  const info = exampleInfo(c);
  let tx = "";
  for (let i = 0; i < 88; i++) tx += ALPH[(c.mint.charCodeAt(i % c.mint.length) * 7 + i * 13) % 58];
  out[c.mint] = { pq: { ...info, launchTx: tx, at: Date.now() } };
}
writeFileSync(new URL("./_samples.json", import.meta.url), JSON.stringify(out));
console.log(`${coins.length} sample proofs written`);
