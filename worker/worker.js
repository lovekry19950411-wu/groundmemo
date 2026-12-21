// GroundMemo free memo API (Cloudflare Worker: groundmemo-muse)
// Solana token due-diligence memo for AI agents. Free tier.
// Data: RugCheck + DexScreener + GoPlus (all free). Single-source failure degrades gracefully.
// Paid full memo via x402 (US$0.05, Base USDC) is stage 2, not yet live.

const DISCLAIMER =
  "Informational risk signals only. Not investment advice. A low score does not mean a token is safe or will not go to zero.";
const PAY_TO = "0xc97785f7eeabaffde32436842ad4824cb4141f8b";
const PRICE_USD = "0.05";

function json(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
      "cache-control": "public, max-age=300",
    },
  });
}

async function fetchJson(url, timeoutMs = 8000, retries = 1) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const r = await fetch(url, {
        signal: ctrl.signal,
        headers: { accept: "application/json", "user-agent": "groundmemo-muse/0.1" },
        cf: { cacheTtl: 300, cacheEverything: true },
      });
      if (r.status === 429 && attempt < retries) {
        await new Promise((res) => setTimeout(res, 1200));
        continue;
      }
      if (!r.ok) return { ok: false, status: r.status };
      return { ok: true, data: await r.json() };
    } catch (e) {
      if (attempt < retries) {
        await new Promise((res) => setTimeout(res, 800));
        continue;
      }
      return { ok: false, error: String(e && e.name ? e.name : e) };
    } finally {
      clearTimeout(t);
    }
  }
}

const MINT_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

async function memo(mint) {
  const sources = {};
  const redFlags = [];
  const fields = {};

  const [rug, dex, goplus] = await Promise.all([
    fetchJson(`https://api.rugcheck.xyz/v1/tokens/${mint}/report`),
    fetchJson(`https://api.dexscreener.com/tokens/v1/solana/${mint}`),
    fetchJson(`https://api.gopluslabs.io/api/v1/solana/token_security?contract_addresses=${mint}`),
  ]);

  // RugCheck: score (higher = riskier), risks[], lpLockedPct
  let riskScore = null;
  if (rug.ok && rug.data) {
    sources.rugcheck = "ok";
    riskScore =
      typeof rug.data.score_normalised === "number" ? rug.data.score_normalised : rug.data.score ?? null;
    fields.lp_locked_pct = rug.data.lpLockedPct ?? null;
    if (rug.data.tokenMeta) {
      fields.name = rug.data.tokenMeta.name || null;
      fields.symbol = rug.data.tokenMeta.symbol || null;
      fields.metadata_mutable = rug.data.tokenMeta.mutable ?? null;
    }
    if (rug.data.token) {
      fields.mint_authority_active = Boolean(rug.data.token.mintAuthority);
      fields.freeze_authority_active = Boolean(rug.data.token.freezeAuthority);
    }
    if (typeof rug.data.price === "number" && rug.data.price > 0) fields.price_usd = rug.data.price;
    if (typeof rug.data.totalMarketLiquidity === "number" && rug.data.totalMarketLiquidity > 0)
      fields.liquidity_usd = rug.data.totalMarketLiquidity;
    if (rug.data.rugged === true) {
      redFlags.push({ flag: "rugged", level: "danger", detail: "RugCheck marks this token as rugged.", source: "rugcheck" });
    }
    if (rug.data.transferFee && rug.data.transferFee.pct > 0) {
      redFlags.push({
        flag: "transfer_fee",
        level: "danger",
        detail: `Transfer fee of ${rug.data.transferFee.pct}% detected.`,
        source: "rugcheck",
      });
    }
    for (const r of rug.data.risks || []) {
      redFlags.push({
        flag: r.name || "rugcheck_risk",
        level: r.level || null,
        detail: r.description || null,
        source: "rugcheck",
      });
    }
  } else {
    sources.rugcheck = rug.status ? `http_${rug.status}` : "unavailable";
  }

  // DexScreener: pairs, price, liquidity, pool age, txns
  const dexPairs = dex.ok ? (Array.isArray(dex.data) ? dex.data : dex.data?.pairs) : null;
  if (dexPairs && dexPairs.length) {
    sources.dexscreener = "ok";
    const pairs = dexPairs.filter((p) => p.chainId === "solana");
    const best = pairs.sort(
      (a, b) => ((b.liquidity && b.liquidity.usd) || 0) - ((a.liquidity && a.liquidity.usd) || 0)
    )[0];
    if (best) {
      fields.name = best.baseToken?.name ?? null;
      fields.symbol = best.baseToken?.symbol ?? null;
      fields.price_usd = best.priceUsd ? Number(best.priceUsd) : null;
      fields.liquidity_usd = best.liquidity?.usd ?? null;
      fields.volume_h24_usd = best.volume?.h24 ?? null;
      fields.market_cap_usd = best.marketCap ?? best.fdv ?? null;
      fields.pool_count = pairs.length;
      fields.top_pool = {
        dex: best.dexId,
        pair_address: best.pairAddress,
        created_at: best.pairCreatedAt ? new Date(best.pairCreatedAt).toISOString() : null,
        age_days: best.pairCreatedAt
          ? Math.floor((Date.now() - best.pairCreatedAt) / 86400000)
          : null,
      };
      const tx = best.txns?.h24;
      if (tx) fields.txns_h24 = { buys: tx.buys, sells: tx.sells };
      if (fields.liquidity_usd !== null && fields.liquidity_usd < 10000) {
        redFlags.push({
          flag: "low_liquidity",
          level: "warn",
          detail: `Top pool liquidity is about $${Math.round(fields.liquidity_usd)} (< $10k).`,
          source: "dexscreener",
        });
      }
      if (fields.top_pool.age_days !== null && fields.top_pool.age_days < 7) {
        redFlags.push({
          flag: "young_pool",
          level: "warn",
          detail: `Top pool is ${fields.top_pool.age_days} day(s) old.`,
          source: "dexscreener",
        });
      }
    }
  } else {
    sources.dexscreener = dex.ok ? "no_pairs" : dex.status ? `http_${dex.status}` : "unavailable";
    if (sources.dexscreener === "no_pairs") {
      redFlags.push({
        flag: "no_dex_pool",
        level: "warn",
        detail: "No Solana DEX pool found on DexScreener (may be on a bonding curve or illiquid).",
        source: "dexscreener",
      });
    }
  }

  // GoPlus: authorities + Token-2022 traps + holders
  const goplusEntry =
    goplus.ok && goplus.data && goplus.data.result
      ? goplus.data.result[mint] || Object.values(goplus.data.result)[0]
      : null;
  if (goplusEntry) {
    sources.goplus = "ok";
    const g = goplusEntry;
    const on = (x) => (x && x.status === "1" ? true : x && x.status === "0" ? false : null);
    fields.mint_authority_active = on(g.mintable);
    fields.freeze_authority_active = on(g.freezable);
    fields.metadata_mutable = on(g.metadata_mutable);
    fields.holder_count = g.holder_count ? Number(g.holder_count) : null;
    fields.trusted_token = g.trusted_token === 1;
    if (!fields.name && g.metadata) {
      fields.name = g.metadata.name || null;
      fields.symbol = g.metadata.symbol || null;
    }
    const traps = [];
    if (g.transfer_fee && Object.keys(g.transfer_fee).length) traps.push("transfer_fee");
    if (Array.isArray(g.transfer_hook) && g.transfer_hook.length) traps.push("transfer_hook");
    if (on(g.balance_mutable_authority)) traps.push("balance_mutable_authority");
    if (on(g.closable)) traps.push("closable");
    if (g.non_transferable === "1") traps.push("non_transferable");
    fields.token2022_traps = traps;
    if (fields.mint_authority_active) {
      redFlags.push({
        flag: "mint_authority_active",
        level: "warn",
        detail: "Mint authority is still active; supply can be increased.",
        source: "goplus",
      });
    }
    if (fields.freeze_authority_active) {
      redFlags.push({
        flag: "freeze_authority_active",
        level: "warn",
        detail: "Freeze authority is still active; holder accounts can be frozen.",
        source: "goplus",
      });
    }
    for (const t of traps) {
      redFlags.push({
        flag: `token2022_${t}`,
        level: "danger",
        detail: `Token-2022 extension detected: ${t}.`,
        source: "goplus",
      });
    }
  } else {
    sources.goplus = goplus.ok ? "no_data" : goplus.status ? `http_${goplus.status}` : "unavailable";
  }

  const available = Object.values(sources).filter((s) => s === "ok").length;
  if (available === 0) {
    return json(
      {
        error: "all_sources_unavailable",
        mint,
        sources,
        message: "All data sources failed or returned no data. Try again later; no fee was charged.",
        disclaimer: DISCLAIMER,
      },
      502
    );
  }

  const levelRank = { danger: 0, warn: 1 };
  redFlags.sort((a, b) => (levelRank[a.level] ?? 2) - (levelRank[b.level] ?? 2));

  return json({
    service: "groundmemo",
    tier: "free",
    mint,
    generated_at: new Date().toISOString(),
    risk_score: riskScore,
    risk_score_note: "0-100 from RugCheck normalised score. Higher means riskier. Null means RugCheck had no score.",
    top_red_flags: redFlags.slice(0, 3),
    red_flag_count: redFlags.length,
    fields,
    sources,
    paid_full_memo: {
      status: "coming_soon_stage2",
      price_usd: PRICE_USD,
      protocol: "x402",
      network: "base",
      asset: "USDC",
      pay_to: PAY_TO,
      includes: "holder concentration, LP detail, full Token-2022 checks, per-pool detail, per-item scoring reasons, source trace",
    },
    disclaimer: DISCLAIMER,
  });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";

    if (path === "/" || path === "/api" || path === "/api/health") {
      return json({
        service: "groundmemo",
        description:
          "Solana token due-diligence memo API for AI agents. Free tier: risk score, top red flags, basic fields, source trace.",
        usage: {
          free_memo: "GET /api/memo/<solana_mint>",
          also: "GET /memo?mint=<solana_mint>",
          example_mint_usdc: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
        },
        paid_full_memo: {
          status: "coming_soon_stage2",
          price_usd: PRICE_USD,
          protocol: "x402",
          network: "base",
          asset: "USDC",
          pay_to: PAY_TO,
        },
        data_sources: ["rugcheck", "dexscreener", "goplus"],
        disclaimer: DISCLAIMER,
      });
    }

    let mint = null;
    const m = path.match(/^\/(?:api\/)?memo\/([1-9A-HJ-NP-Za-km-z]{32,44})$/);
    if (m) mint = m[1];
    else if (path === "/memo" || path === "/api/memo") mint = url.searchParams.get("mint");

    if (mint !== null) {
      if (!MINT_RE.test(mint)) {
        return json({ error: "invalid_mint", message: "Expected a Solana mint address (base58, 32-44 chars)." }, 400);
      }
      return memo(mint);
    }

    return json({ error: "not_found", usage: "GET /api/memo/<solana_mint>" }, 404);
  },
};
