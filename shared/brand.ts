// Who this launchpad is, what a launch pays, which curve it uses and what is switched on.
// Shared by the site and the API. Change a value here and every page, the launch, /setup and /api/selftest follow.
// This is the one file that decides the economics. Everything that looks different per project lives in src/brand/.

export const BRAND = {
  name: "SIGNED", // wordmark and the platform name written on chain, ideally 3–8 characters
  ticker: "SIGNED", // the project's own coin, without $
  tagline: "Every launch, signed twice.", // browser title and og card
  description:
    "A launchpad on Raydium LaunchLab where every launch is signed twice: Ed25519 on Solana and ML-DSA-65, the NIST lattice signature built for the day a quantum computer breaks elliptic curves. Bundle-proof curve, checkable by anyone.",
  domain: "signedtwice.fun", // without https://. SITE_URL in Vercel overrides it
  x: "SignedTwice", // X handle without @. X_URL in Vercel overrides the link
  ca: "7ALQPe9yHndwPUBS8tgJvj1KeZxKKCWsVp4HLkmfSYYJ", // the project's own coin (Raydium LaunchLab). TOKEN_CA in Vercel overrides it. Shown only once it exists on chain
};

// The first coin launched through this platform, kept on the site as proof the launch flow works.
// Leave it "" until the project's first coin has gone through /launch. It is never the project's own coin.
export const PROOF_LAUNCH = "";

// What every trade on the curve pays, on top of LaunchLab's own 0.25%.
export const ECON = {
  platformFee: 0.0075, // to the treasury (the platform wallet), which buys back $SIGNED. 0 to 0.05
  creatorFee: 0.0025, // to the coin's creator, every trade. 0 to 0.05
  lp: { burn: 1, platform: 0, creator: 0 }, // who gets the LP after graduation. Shares, sum 1. Burned LP is the safest story
};

// The curve every coin launches on.
//   { mode: "standard" }                                      LaunchLab's own curve: opens ≈28 SOL, graduates ≈411 SOL after 85 SOL
//   { mode: "custom", openMcSol: 200, run: 2, enforce: true } opens at openMcSol, graduates at run × the open
// enforce: true writes the curve into LaunchLab as a platform rule, so the program itself rejects any other curve on this platform.
// SIGNED: opens deeper than standard so the first block is expensive to bundle, and graduates about where a standard coin does.
export const CURVE: CurveConfig = { mode: "custom", openMcSol: 60, run: 6, enforce: true };

// What is switched on. Each one turns its pages, API checks, launch pills and docs sections on or off.
export const FEATURES = {
  oneTicker: true, // a ticker still trading here can't be launched here again
  scan: true, // the first buyers of every coin are traced to their funders (bundle scan)
  airdrops: false, // the treasury airdrops to holders weighted by hold streak, with an airdrop board per coin
  creatorBoard: false, // top creators ranked on the rewards page, in line for creator airdrops
  maxDevBuyShare: 0.05, // the dev buy can take at most this share of supply
  devBuyChips: [0, 0.5, 1, 2, 5], // quick picks on /launch, in SOL
  pq: true, // SIGNED: every launch carries an ML-DSA-65 co-signature from the creator's browser, checkable by anyone
};

// Hold streak multipliers for airdrops (used when FEATURES.airdrops is on). No lock: the chain knows how long a wallet has held.
export const STREAK_TIERS = [
  { hours: 0, mult: 1, label: "Under 12h" },
  { hours: 12, mult: 1.25, label: "12 hours" },
  { hours: 24, mult: 1.5, label: "1 day" },
  { hours: 72, mult: 2, label: "3 days" },
  { hours: 168, mult: 3, label: "7 days" },
];

export type CurveConfig = { mode: "standard"; enforce?: boolean } | { mode: "custom"; openMcSol: number; run: number; enforce: boolean };
