import { HttpError, body, handle, pk } from "./_lib/solana";
import { putFile } from "./_lib/store";
import { loadCoins } from "./_lib/coins";
import { registerPq } from "./_lib/pq";
import { BRAND, FEATURES } from "../shared/brand";

// Adds a launch to the list once it is on chain, on this platform and curve.
// FEATURES.pq: also checks and stores the creator's ML-DSA-65 co-signature.
export default handle(async (req) => {
  const b = body(req);
  const mint = pk(b.mint, "mint").toBase58();
  let row = null;
  for (let i = 0; i < 4 && !row; i++) {
    [row] = await loadCoins([mint]);
    if (!row) await new Promise((r) => setTimeout(r, 1500));
  }
  if (!row) throw new HttpError(404, "The launch is not on chain yet. Try again in a few seconds.");
  if (!row.isOurs) throw new HttpError(400, `This coin was not launched on ${BRAND.name}.`);
  await putFile(`launches/${mint}.json`, JSON.stringify({ mint, at: Date.now() }), "application/json");
  let pq: string | null = null;
  if (FEATURES.pq && b.pq) {
    let err: unknown = null;
    for (let i = 0; i < 4; i++) {
      try {
        await registerPq(row, b);
        err = null;
        break;
      } catch (e: any) {
        err = e;
        if (e?.status !== 409) break; // metadata not indexed yet: wait and retry
        await new Promise((r) => setTimeout(r, 2000));
      }
    }
    if (err) pq = String((err as Error).message || err);
  }
  return { ok: true, mint, pq: pq ? { ok: false, error: pq } : { ok: !!b.pq } };
});
