// The second signature in the browser: keys are made, launches signed and every signature checked locally,
// with @noble/post-quantum (ML-DSA-65, FIPS 204). Nothing secret ever leaves the page. FEATURES.pq.

import { ml_dsa65 } from "@noble/post-quantum/ml-dsa.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex, hexToBytes, utf8ToBytes } from "@noble/hashes/utils.js";
import { BRAND } from "../../shared/brand";
import { PQ_ALG, SEAL_BYTES, launchMessage, type LaunchPayload, type PqInfo, type PqProof } from "../../shared/pq";

export { PQ_ALG, PQ_STD, PQ_SIG_BYTES, PQ_KEY_BYTES, launchMessage } from "../../shared/pq";
export type { PqProof, PqInfo, LaunchPayload } from "../../shared/pq";

export const keyHash = (publicKeyHex: string) => bytesToHex(sha256(hexToBytes(publicKeyHex)));
export const shortHash = (h: string) => `${h.slice(0, 8)}…${h.slice(-8)}`;
export const fingerprint = (publicKeyHex: string) => shortHash(keyHash(publicKeyHex));

// Checks a proof locally and says how long it took.
export function verifyProof(p: PqProof): { ok: boolean; ms: number } {
  const t = performance.now();
  let ok = false;
  try {
    ok = ml_dsa65.verify(hexToBytes(p.signature), utf8ToBytes(p.message), hexToBytes(p.publicKey));
  } catch {
    ok = false;
  }
  return { ok, ms: performance.now() - t };
}

// A creator key, made at random in the browser and kept in this browser only, per wallet.
export type PqKey = { publicKey: string; secretKey: string };
const KEY = (wallet: string) => `${BRAND.name.toLowerCase()}.pq.${wallet}`;
export function loadKey(wallet: string): PqKey | null {
  try {
    const raw = localStorage.getItem(KEY(wallet));
    return raw ? (JSON.parse(raw) as PqKey) : null;
  } catch {
    return null;
  }
}
export function saveKey(wallet: string, k: PqKey) {
  try {
    localStorage.setItem(KEY(wallet), JSON.stringify(k));
  } catch {
    /* private mode: the key lives for this page only */
  }
}
export function makeKey(): PqKey {
  const k = ml_dsa65.keygen();
  return { publicKey: bytesToHex(k.publicKey), secretKey: bytesToHex(k.secretKey) };
}
export function keyFor(wallet: string): PqKey {
  const have = loadKey(wallet);
  if (have) return have;
  const k = makeKey();
  saveKey(wallet, k);
  return k;
}
// A backup file of the wallet's key, to sign from another browser later.
export function downloadKey(wallet: string) {
  const k = loadKey(wallet);
  if (!k) return;
  const blob = new Blob([JSON.stringify({ wallet, alg: PQ_ALG, ...k }, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${BRAND.name.toLowerCase()}-pq-key-${wallet.slice(0, 6)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export function signLaunch(p: LaunchPayload, key: PqKey): PqProof {
  const message = launchMessage(p);
  const sig = ml_dsa65.sign(utf8ToBytes(message), hexToBytes(key.secretKey));
  return { alg: PQ_ALG, publicKey: key.publicKey, signature: bytesToHex(sig), message };
}
export function downloadProof(mint: string, p: PqProof, launchTx?: string) {
  const blob = new Blob([JSON.stringify({ mint, launchTx, ...p }, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${BRAND.name.toLowerCase()}-proof-${mint.slice(0, 6)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

// Example proofs for sample data and previews: a fixed key per coin, so the seal is the same on every load.
const cache = new Map<string, PqProof>();
export function exampleProof(p: LaunchPayload): PqProof {
  const hit = cache.get(p.mint);
  if (hit) return hit;
  const k = ml_dsa65.keygen(sha256(utf8ToBytes(`example:${p.mint}`)));
  const message = launchMessage(p);
  const sig = ml_dsa65.sign(utf8ToBytes(message), k.secretKey, { extraEntropy: false });
  const proof: PqProof = { alg: PQ_ALG, publicKey: bytesToHex(k.publicKey), signature: bytesToHex(sig), message };
  cache.set(p.mint, proof);
  return proof;
}
export function exampleInfo(p: LaunchPayload): PqInfo {
  const proof = exampleProof(p);
  return { keyHash: keyHash(proof.publicKey), seal: proof.signature.slice(0, SEAL_BYTES * 2), proof, at: 0 };
}
