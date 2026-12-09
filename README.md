Kategori: Launchpad
Tagline: Every launch, signed twice.
Plattform: Raydium LaunchLab (egen platform config)
CA: 7ALQPe9yHndwPUBS8tgJvj1KeZxKKCWsVp4HLkmfSYYJ ($SIGNED på Raydium LaunchLab)   Domän: signedtwice.fun   X: @SignedTwice

# SIGNED

A launchpad on Raydium LaunchLab where every launch is signed twice: Ed25519 by the creator's wallet on Solana, and ML-DSA-65 (NIST FIPS 204, the post-quantum lattice signature) by the creator's browser. Every coin gets a seal drawn from its signature, and every visitor's browser checks it live. Built from `launchpad-mall` (MOAT's engine) with a PQ module on top.

## Vad som är riktigt / larp

Riktigt:
- `/setup` creates SIGNED's own LaunchLab platform; `/launch` creates coin, pool and dev buy in one Phantom signature.
- The curve is a LaunchLab platform rule (opens 60 SOL, graduates 6×), so the program itself rejects shallower curves. Bundling the first 25% costs about 2.1× a standard launch.
- ML-DSA-65: the creator's key is made in the browser (`src/lib/pq.ts`, @noble/post-quantum), its sha256 goes into the token metadata at upload (which the launch transaction signs), and the browser signs `mint / symbol / creator / platform`. `/api/register` checks the text against the chain and the key against the metadata, then stores the proof (`pq/<mint>.json` in Blob).
- Every seal, the hero desk and the coin page verify the ML-DSA-65 signature live in the visitor's browser. Proofs can be downloaded and checked with any FIPS 204 library.
- First-block bundle scan on every coin. LP burned at graduation.

Ärligt sagt på sajten:
- Solana itself does not check the ML-DSA-65 signature yet; the site and every visitor do.
- LaunchLab on Solana can't cap buys per wallet, so the anti-bundle part is the deeper curve plus the scan.
- Treasury buybacks of $SIGNED are sent from the platform wallet and listed on /rewards.

## Filer per projekt

- `shared/brand.ts` name, fees (0.75% treasury, 0.25% creator), curve, `FEATURES.pq`
- `shared/pq.ts` what is signed, proof shape, metadata commit
- `src/lib/pq.ts` keys, signing, checking, examples (browser)
- `api/_lib/pq.ts` metadata read, proof check and storage (server)
- `src/components/Seal.tsx` the seal · `src/components/SignedPanel.tsx` coin page panel
- `src/brand/CustomVisual.tsx` the signing desk in the hero · `src/brand/signed.css`
- `src/brand/theme.ts` paper + grotesk + dots + split/custom · `src/brand/copy.tsx` all text · `src/brand/Mark.tsx` logo
- `scripts/pq_samples.ts` writes `scripts/_samples.json` (real example proofs for sample data in QA)

## Fyll i vid launch

1. Vercel: import the repo (framework Vite), connect a Blob store, set `RPC_URL` (Helius).
2. Open `/api/selftest`: `results[].err` null, `curveProblems` empty.
3. New Phantom wallet as treasury with ~0.05 SOL → `/setup` → approve once → set `PLATFORM_ADMIN` in Vercel → redeploy.
4. Launch the first coin from `/launch` (proof launch) and put its mint in `PROOF_LAUNCH` in `shared/brand.ts`.
5. $SIGNED (Raydium LaunchLab) is set in `BRAND.ca`. The site shows the CA once the mint exists on chain; the $SIGNED links open its coin page here.

## Kolla efter deploy

- Fonts load, og image shows when the link is pasted in X, live dot says live.
- A test launch shows "Signed twice · both valid" on its coin page, and its seal on Explore and in the hero.
