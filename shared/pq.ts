// The second signature (FEATURES.pq): what a creator's ML-DSA-65 key signs and how a co-signature is stored.
// Shared by the site and the API. The signature math itself runs in the browser (src/lib/pq.ts), so every
// visitor checks every signature themselves.

import { BRAND } from "./brand";

export const PQ_ALG = "ML-DSA-65";
export const PQ_STD = "FIPS 204";
export const PQ_SIG_BYTES = 3309;
export const PQ_KEY_BYTES = 1952;
// How many signature bytes a coin list carries for drawing seals (full proofs come with the newest coins and the coin page).
export const SEAL_BYTES = 800;

export type LaunchPayload = { mint: string; symbol: string; creator: string; platform: string };

// The exact text a creator's key signs at launch.
export function launchMessage(p: LaunchPayload): string {
  return [`${BRAND.name} launch v1`, `mint:${p.mint}`, `symbol:${p.symbol}`, `creator:${p.creator}`, `platform:${p.platform}`].join("\n");
}

export function readMessage(m: string): Partial<LaunchPayload> & { head: string } {
  const lines = String(m || "").split("\n");
  const out: Partial<LaunchPayload> & { head: string } = { head: lines[0] || "" };
  for (const l of lines.slice(1)) {
    const i = l.indexOf(":");
    if (i < 0) continue;
    const k = l.slice(0, i) as keyof LaunchPayload;
    if (k === "mint" || k === "symbol" || k === "creator" || k === "platform") out[k] = l.slice(i + 1);
  }
  return out;
}

// A co-signature as published: public key, signature and the exact text that was signed (hex for bytes).
export type PqProof = { alg: typeof PQ_ALG; publicKey: string; signature: string; message: string };

// What a coin carries in lists and on its page.
export type PqInfo = {
  keyHash: string; // sha256 of the public key, hex; also written into the coin's metadata before launch
  seal: string; // the first SEAL_BYTES of the signature, hex, for drawing the seal
  proof?: PqProof; // the full proof (newest coins in lists, always on the coin page)
  launchTx?: string; // the Solana launch transaction (the Ed25519 side)
  at: number;
};

// The block written into the token metadata at upload, inside what the launch transaction signs.
export const META_KEY = "signed";
export type MetaCommit = { alg: typeof PQ_ALG; key_sha256: string };

export const isHex = (s: unknown, bytes: number) => typeof s === "string" && s.length === bytes * 2 && /^[0-9a-f]+$/.test(s);
