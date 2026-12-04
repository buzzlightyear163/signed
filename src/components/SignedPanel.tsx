// The coin page's "Signed twice" panel (FEATURES.pq): the coin's seal, both signatures, a live check in the
// visitor's browser and the proof to download.

import { useEffect, useState } from "react";
import { Avatar, Panel } from "./Bits";
import { Seal } from "./Seal";
import { downloadProof, exampleInfo, PQ_ALG, PQ_STD, shortHash, verifyProof, type PqInfo } from "../lib/pq";
import type { Coin } from "../lib/api";
import { BRAND } from "../../shared/brand";
import { short } from "../lib/format";

export function SignedPanel({ coin }: { coin: Coin }) {
  // Sample data in local previews has no proofs, so it gets an example. The live site only ever shows real ones.
  const example = !coin.pq && import.meta.env.DEV;
  const info: PqInfo | null = coin.pq ?? (example ? exampleInfo({ mint: coin.mint, symbol: coin.symbol, creator: coin.creator, platform: coin.platformId }) : null);
  const [check, setCheck] = useState<{ ok: boolean; ms: number } | null>(null);
  const run = () => info?.proof && setCheck(verifyProof(info.proof));
  useEffect(() => {
    setCheck(null);
    const t = setTimeout(run, 250);
    return () => clearTimeout(t);
  }, [info?.proof?.signature]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!info)
    return (
      <Panel title="Signed twice" aside="Ed25519 only">
        <p className="hint">
          This coin was launched on {BRAND.name}'s platform without a {PQ_ALG} signature, from somewhere other than this site. It has the Solana signature only.
        </p>
      </Panel>
    );

  const sig = info.proof?.signature ?? info.seal;
  return (
    <Panel title="Signed twice" aside={check ? (check.ok ? "both valid" : "does not verify") : "checking"}>
      <div className="sp">
        <div className="sp-seal">
          <Seal signature={sig} size={168} grid={28} />
          <span className="sd-ava">
            <Avatar coin={coin} size={44} />
          </span>
        </div>
        <div className="sd-sigs">
          <div className="sd-sig">
            <span className="sd-alg mono">Ed25519</span>
            <span className="sd-what">
              <b>Launch transaction</b>
              {info.launchTx ? (
                <a className="mono" href={`https://solscan.io/tx/${info.launchTx}`} target="_blank" rel="noreferrer">
                  {short(info.launchTx)} ↗
                </a>
              ) : (
                <span className="mono dim">signed by {short(coin.creator)}</span>
              )}
            </span>
            <i className="sd-ok" aria-label="valid" />
          </div>
          <div className="sd-sig pq">
            <span className="sd-alg mono">{PQ_ALG}</span>
            <span className="sd-what">
              <b>{PQ_STD}</b>
              <span className="mono dim">key {shortHash(info.keyHash)}</span>
            </span>
            <i className={`sd-ok ${check ? (check.ok ? "" : "bad") : "wait"}`} aria-label={check?.ok ? "valid" : "checking"} />
          </div>
        </div>
        <p className="sd-check mono">
          {check ? (
            check.ok ? (
              <>
                <span className="hl">Valid.</span> Checked in your browser in {check.ms < 1 ? "<1" : check.ms.toFixed(1)} ms.
              </>
            ) : (
              <span className="down">The {PQ_ALG} signature does not verify.</span>
            )
          ) : (
            <span className="dim">Checking {(sig.length / 2).toLocaleString("en-US")} bytes…</span>
          )}
        </p>
        <div className="sp-act">
          <button className="btn-ghost" onClick={run} disabled={!info.proof}>
            Verify again
          </button>
          <button className="btn-ghost" onClick={() => info.proof && downloadProof(coin.mint, info.proof, info.launchTx)} disabled={!info.proof}>
            Download proof
          </button>
        </div>
        <p className="hint small">
          The key's hash sits in this coin's metadata, which the creator's wallet signed in the launch transaction. Any {PQ_ALG} library can check the proof.
          {example && " Example proof (sample data)."}
        </p>
      </div>
    </Panel>
  );
}
