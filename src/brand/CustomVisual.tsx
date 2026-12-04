// SIGNED's hero: the signing desk. The latest launches, each with its seal (its ML-DSA-65 signature drawn as a lattice),
// both signatures listed, and the post-quantum one checked live in the visitor's browser.
// Pauses when off screen or the tab is hidden, and holds still for prefers-reduced-motion and screenshots.

import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Avatar } from "../components/Bits";
import { Seal } from "../components/Seal";
import { useReducedMotion, useShared, useVisible } from "../lib/hooks";
import { SHOT } from "../lib/preview";
import { exampleProof, keyHash, PQ_ALG, PQ_STD, shortHash, verifyProof, type PqProof } from "../lib/pq";
import { BRAND } from "../../shared/brand";
import type { Board, Coin } from "../lib/api";
import "./signed.css";

type Signed = { coin: Coin; proof: PqProof; ed: string; example: boolean };

const ALPH = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const short = (s: string, a = 4, b = 4) => (s.length > a + b + 1 ? `${s.slice(0, a)}…${s.slice(-b)}` : s);
// An example launch signature shape for coins shown before the first co-signed launch.
const exampleTx = (seed: string) => {
  let h = 2166136261,
    out = "";
  for (let i = 0; i < 88; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i % seed.length) ^ i, 16777619) >>> 0;
    out += ALPH[h % 58];
  }
  return out;
};
const ago = (t: number | null) => {
  if (!t) return "";
  const m = Math.max(1, Math.round((Date.now() - t) / 60000));
  return m < 60 ? `${m}m` : m < 1440 ? `${Math.round(m / 60)}h` : `${Math.round(m / 1440)}d`;
};

// Shown before the first launch: an example seal, labeled as one, in the spot the first signed launch takes.
const FIRST: Coin = {
  mint: "S1gnedTw1ceExamp1eSea1111111111111111111111",
  poolId: "",
  name: "The first seal is yours",
  symbol: "FIRST",
  image: null,
  creator: "",
  createdAt: null,
  platformId: "",
  status: "curve",
  mcSol: null,
  mcUsd: null,
  fill: 0,
  raiseSol: 0,
  raisedSol: 0,
  startMcSol: 0,
  gradMcSol: 0,
  isOurs: true,
  scan: null,
};

export default function CustomVisual({ className = "" }: { className?: string }) {
  const { data } = useShared<Board>("/api/coins", 15_000);
  const reduce = useReducedMotion();
  const { ref, visible } = useVisible<HTMLDivElement>();
  const still = SHOT || reduce;

  // Real co-signed launches with their full proofs. Before the first one, an example labeled as such.
  const list: Signed[] = useMemo(() => {
    const coins = (data?.coins ?? []).filter((c) => c.symbol && c.isOurs);
    const real = coins.filter((c) => c.pq?.proof);
    const use = real.length ? real : coins.length ? coins : data ? [FIRST] : [];
    return [...use]
      .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0))
      .slice(0, 5)
      .map((coin) => {
        const proof = coin.pq?.proof ?? exampleProof({ mint: coin.mint, symbol: coin.symbol, creator: coin.creator, platform: coin.platformId });
        return { coin, proof, ed: coin.pq?.launchTx ?? exampleTx(coin.mint), example: !coin.pq?.proof };
      });
  }, [data]);

  const [i, setI] = useState(0);
  useEffect(() => {
    if (still || !visible || list.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % list.length), 4200);
    return () => clearInterval(t);
  }, [still, visible, list.length]);

  const cur = list[i % Math.max(1, list.length)];
  const [check, setCheck] = useState<{ ok: boolean; ms: number } | null>(null);
  useEffect(() => {
    if (!cur) return;
    setCheck(null);
    const t = setTimeout(() => setCheck(verifyProof(cur.proof)), still ? 0 : 420);
    return () => clearTimeout(t);
  }, [cur?.coin.mint]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={ref} className={`sigdesk ${className}`}>
      <div className="pwin">
        <div className="pwin-bar">
          <span className="pwin-who">
            <i className="live-dot" /> Signed twice
            {cur?.example && !SHOT && !import.meta.env.DEV && <span className="sd-tag mono">example</span>}
          </span>
          <span className="mono dim">{BRAND.name} · Raydium LaunchLab</span>
        </div>

        {!cur ? (
          <div className="sd-empty dim">Reading the chain…</div>
        ) : (
          <>
            <div className="sd-main">
              <div className="sd-seal">
                <Seal key={cur.coin.mint} signature={cur.proof.signature} size={208} grid={32} animate={!still} />
                <span className="sd-ava">
                  <Avatar coin={cur.coin} size={52} />
                </span>
                <i className="sd-corner tl" />
                <i className="sd-corner tr" />
                <i className="sd-corner bl" />
                <i className="sd-corner br" />
              </div>

              <div className="sd-info">
                <span className="sd-k mono dim">{cur.coin === FIRST ? "Example launch" : `Launch · ${ago(cur.coin.createdAt)} ago`}</span>
                <Link to={cur.coin === FIRST ? "/launch" : `/c/${cur.coin.mint}`} className="sd-name">
                  ${cur.coin.symbol}
                </Link>
                <span className="sd-sub muted">{cur.coin.name}</span>

                <div className="sd-sigs">
                  <div className="sd-sig">
                    <span className="sd-alg mono">Ed25519</span>
                    <span className="sd-what">
                      <b>Solana</b>
                      <span className="mono dim">tx {short(cur.ed, 5, 5)}</span>
                    </span>
                    <i className="sd-ok" aria-label="valid" />
                  </div>
                  <div className="sd-sig pq">
                    <span className="sd-alg mono">{PQ_ALG}</span>
                    <span className="sd-what">
                      <b>{PQ_STD}</b>
                      <span className="mono dim">key {shortHash(keyHash(cur.proof.publicKey))}</span>
                    </span>
                    <i className={`sd-ok ${check ? (check.ok ? "" : "bad") : "wait"}`} aria-label={check?.ok ? "valid" : "checking"} />
                  </div>
                </div>

                <div className="sd-check mono">
                  {check ? (
                    check.ok ? (
                      <>
                        <span className="hl">Both valid.</span> Checked in your browser, {check.ms < 1 ? "<1" : check.ms.toFixed(1)} ms
                      </>
                    ) : (
                      <span className="down">Post-quantum signature does not verify.</span>
                    )
                  ) : (
                    <span className="dim">Checking {(cur.proof.signature.length / 2).toLocaleString("en-US")} bytes…</span>
                  )}
                </div>
              </div>
            </div>

            <div className="sd-row">
              {list.map((s, n) => (
                <button key={s.coin.mint} className={`sd-thumb ${n === i % list.length ? "on" : ""}`} onClick={() => setI(n)} aria-label={`$${s.coin.symbol}`}>
                  <Seal signature={s.proof.signature} size={40} grid={17} hole={0} />
                  <span className="mono">${s.coin.symbol}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
