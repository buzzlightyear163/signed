// Every text on the site. The shape and the limits are in src/lib/copy-types.ts.
// No number by hand: the Live components keep the text true when the curve, the fees or the SOL price change.

import type { Copy } from "../lib/copy-types";
import { BundleTimes, CreatorFee, Fee, GradSol, OpenSol, Run, StdOpen, StdRun, TotalFee } from "../components/Live";

export const COPY: Copy = {
  hero: {
    eyebrow: "Post-quantum launchpad · Solana",
    title: [
      "Every launch,",
      <>
        signed <em>twice</em>.
      </>,
    ],
    lead: (
      <>
        Coins launch on Raydium LaunchLab, on Solana. Each one also carries an <span className="hl">ML-DSA-65 signature</span>, the NIST lattice scheme built for
        the day quantum computers break elliptic curves. Check any of them in your browser.
      </>
    ),
    primary: "Launch a coin",
    secondary: "How it works",
    stat: { value: <BundleTimes f={0.25} />, label: "the cost to bundle the first 25%, against a standard LaunchLab launch" },
  },
  token: { label: "Our own coin · fees buy it back" },
  strip: { label: "Signed and launched", empty: "No coins yet. The first seal is yours." },
  ledger: {
    title: (
      <>
        Quantum-proof launches, <em>without leaving Solana</em>.
      </>
    ),
    left: "The usual way",
    right: "On SIGNED",
    rows: [
      {
        bad: "A new chain you have to bridge into.",
        good: "Coins launch on Solana itself and trade on Raydium, Axiom and every terminal from the first block.",
        tag: "No bridge",
      },
      {
        bad: "One key a quantum computer can break.",
        good: "Every launch is also signed in ML-DSA-65 from the creator's browser. Shor's algorithm has nothing to break.",
        tag: "Signed twice",
      },
      {
        bad: "Proofs you have to take on trust.",
        good: "Every co-signature is public with its key and the signed text. Your browser checks it, no server needed.",
        tag: "Check it yourself",
      },
      {
        bad: "Anti-bundle rules on a server.",
        good: (
          <>
            The curve is a LaunchLab rule on chain. The first 25% of supply costs <BundleTimes f={0.25} /> a standard launch.
          </>
        ),
        tag: "Enforced on chain",
      },
      {
        bad: "Bundles hidden in the first block.",
        good: "Every coin's first buyers are traced to their funders. Bundled wallets are flagged on the coin page.",
        tag: "First block, scanned",
      },
      {
        bad: "Fees that vanish into a wallet.",
        good: (
          <>
            The platform's <Fee /> buys back $SIGNED. Creators earn <CreatorFee /> of every trade on their coin.
          </>
        ),
        tag: "Fees buy back",
      },
    ],
  },
  features: {
    title: (
      <>
        Two keys. <em>One launch.</em>
      </>
    ),
    lead: "What happens when you launch here.",
    items: [
      { title: "A key made on your device", text: "Your ML-DSA-65 key is made at random in your browser the first time you launch. It never leaves it." },
      { title: "Signed in the same step", text: "Mint, ticker, creator and platform are signed in ML-DSA-65 next to the Solana transaction." },
      { title: "A seal for every coin", text: "The signature becomes the coin's seal. It covers that mint only, so it can't be moved to a copy." },
      { title: "Checked by anyone", text: "Verify any coin in your browser, or download the proof and check it with any FIPS 204 library." },
    ],
  },
  bundle: {
    title: (
      <>
        What a bundle pays <em>here</em>.
      </>
    ),
    lead: "Same buy, same fee. Only the curve changes.",
  },
  end: {
    title: (
      <>
        Sign your <em>launch</em>.
      </>
    ),
    lead: "Name, ticker, image. Phantom signs the Solana side and your browser signs the post-quantum side.",
    button: "Launch a coin",
  },

  launch: {
    title: (
      <>
        Launch it, <em>signed twice</em>.
      </>
    ),
    lead: (
      <>
        Name, ticker, image. Phantom signs the Solana side, your browser signs the ML-DSA-65 side. The curve opens at <OpenSol /> and graduates at <Run /> its open.
      </>
    ),
    curveNote: "Written into LaunchLab as a rule on SIGNED's platform. A launch with a shallower curve is rejected by the program itself, from this site or any other.",
    done: "Live and signed twice.",
    tickerPlaceholder: "SIGNED",
  },
  explore: {
    title: (
      <>
        Every coin, <em>signed twice</em>.
      </>
    ),
    lead: "Every coin launched on SIGNED, with its seal, its curve and what the scan found in its first block.",
  },
  rewards: {
    title: (
      <>
        Fees that <em>buy back</em>.
      </>
    ),
    lead: "The platform's share of every trade goes to the treasury, and the treasury buys back $SIGNED. Every buyback is listed below with its transaction.",
  },
  coin: {
    ours: "Signed twice",
    tokenNote: (
      <>
        <b>SIGNED's own token.</b> It trades on Raydium LaunchLab, and the platform's fees buy it back.
      </>
    ),
    proofNote: (
      <>
        <b>Proof launch.</b> The first coin launched on SIGNED's platform, kept live to show both signatures, the curve and the scan working. It is not the $SIGNED token.
      </>
    ),
    notOurs: "This coin is on LaunchLab but was not launched on SIGNED, so it carries no post-quantum signature and none of SIGNED's rules.",
  },
  docs: {
    title: (
      <>
        How <em>signed twice</em> works.
      </>
    ),
    lead: "Every rule on one page, with the numbers. The signature checks and the curve math run in your browser from the same code the launch uses.",
    curve: {
      title: "Deep from the first trade. Still graduates.",
      body: (
        <>
          <p>
            Every coin on SIGNED gets the same constant-product curve on Raydium LaunchLab. It opens at a market cap of <OpenSol /> (<OpenSol usd /> at today's SOL)
            and graduates at <GradSol />, <Run /> its open. A standard LaunchLab coin opens at <StdOpen /> and has to climb <StdRun /> to graduate.
          </p>
          <p>
            Opening deeper is what makes the first block expensive. A bundle that wants a quarter of the supply pays for it at real prices. Every trade pays <TotalFee />{" "}
            in total.
          </p>
        </>
      ),
    },
    faq: [
      {
        q: "What does post-quantum mean here?",
        a: "Solana wallets sign with Ed25519, an elliptic curve. A large enough quantum computer running Shor's algorithm could turn a public key back into its private key. ML-DSA-65 is a lattice signature NIST standardised in 2024 as FIPS 204, with no known quantum attack. Every launch here carries both.",
      },
      {
        q: "Does Solana check the second signature?",
        a: "Not yet. Solana checks Ed25519 as always. Before a co-signature is listed, this site checks that its key is the one committed in the coin's metadata. The signature itself is checked in your browser every time the coin is shown, and anyone can check it again. When Solana adds post-quantum accounts, every launch here already has its key on record.",
      },
      {
        q: "Where is my post-quantum key?",
        a: "In your browser, saved for your wallet. It is made at random on your device and never sent anywhere. Download a backup from the launch page to sign from another device.",
      },
      {
        q: "How do I check a coin myself?",
        a: "Open its page and press Verify. Or download its proof: the public key, the signature and the exact text that was signed. Any ML-DSA-65 library checks it.",
      },
      {
        q: "Why open deeper than a standard launch?",
        a: "Because the cheap first block is where bundles make their money. Opening deeper turns that block into a real price for everyone, bundlers included.",
      },
      {
        q: "Can the team change the curve rule?",
        a: "The rule sits on SIGNED's platform account and only the platform wallet can update it. Any change is a public transaction on that account, visible on Solscan.",
      },
    ],
    extra: [
      {
        id: "pq",
        title: "The second signature",
        body: (
          <>
            <p>
              When you launch, your browser makes an ML-DSA-65 key for your wallet (FIPS 204, 1,952-byte public key) and signs one short text: the mint, the ticker,
              your wallet and the platform. The signature is 3,309 bytes. It is stored with the coin and published with its public key and the exact text, so anyone can
              check it without asking us.
            </p>
            <p>
              The Solana transaction that creates the coin is signed with Ed25519 by your wallet, as every Solana transaction is. Before launch, the sha256 of your public key is written into
              the coin's metadata, which that same transaction signs, so nobody else can attach a key to your coin. Every page checks the {"ML-DSA-65"} signature in
              the visitor's browser and says signed twice only when it verifies. A coin launched on this platform from somewhere else carries no post-quantum signature, and its page says so.
            </p>
          </>
        ),
      },
    ],
  },
  og: {
    lead: (
      <>
        Raydium LaunchLab, on Solana.
        <br />
        <b>Every launch also signed in ML-DSA-65.</b>
      </>
    ),
    chips: [
      <>
        <i>Ed25519 + ML-DSA-65</i> every launch
      </>,
      <>
        <i>
          <BundleTimes f={0.25} />
        </i>{" "}
        to bundle
      </>,
    ],
  },
};
