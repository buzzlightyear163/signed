// The second signature on the server (FEATURES.pq): checks that a posted co-signature belongs to the coin and to the key
// its creator committed to, then stores it. The ML-DSA-65 math is checked in every visitor's browser, from the stored proof.

import { createHash } from "crypto";
import { PublicKey } from "@solana/web3.js";
import { connection, HttpError } from "./solana";
import { readJson, putJson } from "./store";
import type { CoinRow } from "./coins";
import { META_KEY, PQ_ALG, PQ_KEY_BYTES, PQ_SIG_BYTES, SEAL_BYTES, isHex, launchMessage, readMessage, type PqInfo, type PqProof } from "../../shared/pq";
import { BRAND } from "../../shared/brand";

const METADATA_PROGRAM = new PublicKey("metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s");

// The metadata URI written on chain for a mint (Metaplex token metadata: key, authority, mint, name, symbol, uri).
export async function metadataUri(mint: string): Promise<string | null> {
  const [pda] = PublicKey.findProgramAddressSync([Buffer.from("metadata"), METADATA_PROGRAM.toBuffer(), new PublicKey(mint).toBuffer()], METADATA_PROGRAM);
  const acc = await connection().getAccountInfo(pda);
  if (!acc) return null;
  const d = acc.data;
  let o = 1 + 32 + 32;
  const str = () => {
    const len = d.readUInt32LE(o);
    o += 4;
    const s = d.subarray(o, o + len).toString("utf8").replace(/\0+$/, "");
    o += len;
    return s;
  };
  str(); // name
  str(); // symbol
  return str() || null;
}

const sha256hex = (hex: string) => createHash("sha256").update(Buffer.from(hex, "hex")).digest("hex");

// Checks and stores a co-signature for a coin launched here. Returns the stored info.
export async function registerPq(row: CoinRow, body: Record<string, any>): Promise<PqInfo> {
  const p = body.pq as PqProof | undefined;
  if (!p || p.alg !== PQ_ALG) throw new HttpError(400, "No post-quantum signature with this launch.");
  if (!isHex(p.publicKey, PQ_KEY_BYTES) || !isHex(p.signature, PQ_SIG_BYTES)) throw new HttpError(400, "The post-quantum signature has the wrong size.");
  const m = readMessage(p.message);
  if (m.head !== `${BRAND.name} launch v1` || m.mint !== row.mint || m.creator !== row.creator || m.platform !== row.platformId)
    throw new HttpError(400, "The signed text does not match this coin on chain.");
  if (p.message !== launchMessage({ mint: row.mint, symbol: m.symbol || "", creator: row.creator, platform: row.platformId }))
    throw new HttpError(400, "The signed text is not in the launch format.");

  // The key has to be the one committed in the coin's metadata, which the creator's wallet signed in the launch transaction.
  const keyHash = sha256hex(p.publicKey);
  const uri = await metadataUri(row.mint);
  if (!uri) throw new HttpError(409, "The coin's metadata is not on chain yet. Try again in a few seconds.");
  const meta = await fetch(uri, { cache: "no-store" })
    .then((r) => r.json())
    .catch(() => null);
  if (meta?.[META_KEY]?.key_sha256 !== keyHash) throw new HttpError(400, "This key is not the one the creator committed to at launch.");

  const existing = await readJson<PqInfo>(`pq/${row.mint}.json`);
  if (existing?.proof) return existing; // first valid proof stays
  const launchTx = typeof body.launchTx === "string" && /^[1-9A-HJ-NP-Za-km-z]{64,90}$/.test(body.launchTx) ? body.launchTx : undefined;
  const info: PqInfo = { keyHash, seal: p.signature.slice(0, SEAL_BYTES * 2), proof: { alg: PQ_ALG, publicKey: p.publicKey, signature: p.signature, message: p.message }, launchTx, at: Date.now() };
  await putJson(`pq/${row.mint}.json`, info);
  return info;
}

// Co-signatures for a list of coins: the full proof for the first `full`, the seal and key for the rest.
export async function attachPq<T extends { mint: string }>(rows: T[], full = 0): Promise<(T & { pq?: PqInfo })[]> {
  return Promise.all(
    rows.map(async (r, i) => {
      const s = await readJson<PqInfo>(`pq/${r.mint}.json`);
      if (!s) return r;
      const pq: PqInfo = i < full ? s : { keyHash: s.keyHash, seal: s.seal, launchTx: s.launchTx, at: s.at };
      return { ...r, pq };
    }),
  );
}
