// GroundMemo memo API (Cloudflare Worker: groundmemo-muse)
// Solana token due-diligence memo for AI agents.
// Free tier: GET /api/memo/<mint> (score + top 3 red flags).
// Paid full memo: GET /api/memo/full/<mint>, x402 v2, US$0.05 in Base USDC,
// verified/settled via Coinbase CDP facilitator. Failure = no charge, no delivery.
// Data: RugCheck + DexScreener + GoPlus (all free). Single-source failure degrades gracefully.
// CDP credentials come from Worker secrets CDP_API_KEY_ID / CDP_API_KEY_SECRET (never in code).

const DISCLAIMER =
  "Informational risk signals only. Not investment advice. A low score does not mean a token is safe or will not go to zero.";
const PAY_TO = "0xc97785f7eeabaffde32436842ad4824cb4141f8b";
const PRICE_USD = "0.05";

// x402 v2 / Base mainnet USDC
const X402_NETWORK = "eip155:8453";
const X402_ASSET = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"; // Base USDC
const X402_AMOUNT = "50000"; // 0.05 USDC, 6 decimals
const X402_MAX_TIMEOUT = 300;
const FACILITATOR = "https://api.cdp.coinbase.com/platform/v2/x402";
const FACILITATOR_HOST = "api.cdp.coinbase.com";
const BUILDER_CODE = "bc_avoov9dz"; // Base Builder Code (registered via api.base.dev for payTo wallet, 2026-12-22)
const RESOURCE_DESCRIPTION =
  "GroundMemo full Solana token due-diligence memo for AI agents: RugCheck risk score, all red flags with per-item reasons, holder concentration, LP detail, per-pool DexScreener detail, Token-2022 checks, and source trace. Informational only, not investment advice.";

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
      "access-control-expose-headers": "PAYMENT-REQUIRED, PAYMENT-RESPONSE, X-PAYMENT-RESPONSE",
      "cache-control": "public, max-age=300",
      ...extraHeaders,
    },
  });
}
const NO_STORE = { "cache-control": "private, no-store" };

async function fetchJson(url, timeoutMs = 8000, retries = 1) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const r = await fetch(url, {
        signal: ctrl.signal,
        headers: { accept: "application/json", "user-agent": "groundmemo-muse/0.2" },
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
const num = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);

// ---------- memo data (free + full computed together) ----------
async function memoData(mint) {
  const sources = {};
  const redFlags = [];
  const fields = {};
  const full = {
    holder_concentration: null,
    lp_detail: null,
    pools: null,
    token2022_checks: null,
    scoring_reasons: [],
    source_trace: [],
  };
  const trace = (source, endpoint, status, contributed) =>
    full.source_trace.push({ source, endpoint, status, contributed });

  const [rug, dex, goplus] = await Promise.all([
    fetchJson(`https://api.rugcheck.xyz/v1/tokens/${mint}/report`),
    fetchJson(`https://api.dexscreener.com/tokens/v1/solana/${mint}`),
    fetchJson(`https://api.gopluslabs.io/api/v1/solana/token_security?contract_addresses=${mint}`),
  ]);

  // RugCheck
  let riskScore = null;
  if (rug.ok && rug.data) {
    sources.rugcheck = "ok";
    const d = rug.data;
    riskScore = typeof d.score_normalised === "number" ? d.score_normalised : d.score ?? null;
    fields.lp_locked_pct = d.lpLockedPct ?? null;
    if (d.tokenMeta) {
      fields.name = d.tokenMeta.name || null;
      fields.symbol = d.tokenMeta.symbol || null;
      fields.metadata_mutable = d.tokenMeta.mutable ?? null;
    }
    if (d.token) {
      fields.mint_authority_active = Boolean(d.token.mintAuthority);
      fields.freeze_authority_active = Boolean(d.token.freezeAuthority);
      fields.supply = d.token.supply ?? null;
      fields.decimals = d.token.decimals ?? null;
    }
    if (num(d.price) > 0) fields.price_usd = d.price;
    if (num(d.totalMarketLiquidity) > 0) fields.liquidity_usd = d.totalMarketLiquidity;
    if (d.rugged === true)
      redFlags.push({ flag: "rugged", level: "danger", detail: "RugCheck marks this token as rugged.", source: "rugcheck" });
    if (d.transferFee && d.transferFee.pct > 0)
      redFlags.push({ flag: "transfer_fee", level: "danger", detail: `Transfer fee of ${d.transferFee.pct}% detected.`, source: "rugcheck" });
    for (const r of d.risks || [])
      redFlags.push({ flag: r.name || "rugcheck_risk", level: r.level || null, detail: r.description || null, value: r.value ?? null, score_contribution: r.score ?? null, source: "rugcheck" });

    // full: holders
    const holders = Array.isArray(d.topHolders) ? d.topHolders : null;
    if (holders && holders.length) {
      const pcts = holders.map((h) => num(h.pct)).filter((x) => x !== null);
      const sumTop = (n) => (pcts.length ? Math.round(pcts.slice(0, n).reduce((a, b) => a + b, 0) * 100) / 100 : null);
      full.holder_concentration = {
        total_holders: d.totalHolders ?? null,
        top1_pct: sumTop(1),
        top5_pct: sumTop(5),
        top10_pct: sumTop(10),
        top_holders: holders.slice(0, 20).map((h) => ({
          address: h.address ?? null,
          pct: num(h.pct),
          amount: h.amount ?? h.uiAmount ?? null,
          insider: h.insider ?? null,
        })),
        note: "pct is percent of supply per RugCheck. LP/pool accounts may be included; interpret with lp_detail.",
      };
      if (full.holder_concentration.top10_pct !== null && full.holder_concentration.top10_pct > 50)
        redFlags.push({ flag: "holder_concentration", level: "warn", detail: `Top 10 holders hold about ${full.holder_concentration.top10_pct}% of supply (may include LP accounts).`, source: "rugcheck" });
    } else {
      full.holder_concentration = { total_holders: d.totalHolders ?? null, note: "RugCheck returned no topHolders for this mint." };
    }
    // full: LP / markets
    const markets = Array.isArray(d.markets) ? d.markets : null;
    full.lp_detail = {
      lp_locked_pct: d.lpLockedPct ?? null,
      total_market_liquidity_usd: num(d.totalMarketLiquidity),
      markets: markets
        ? markets.slice(0, 20).map((m) => ({
            market_type: m.marketType ?? null,
            pubkey: m.pubkey ?? null,
            liquidity_a: m.liquidityA ?? null,
            liquidity_b: m.liquidityB ?? null,
            lp_locked_pct: m.lp?.lpLockedPct ?? null,
            lp_locked_usd: m.lp?.lpLockedUSD ?? null,
            lp_unlocked: m.lp?.lpUnlocked ?? null,
            lp_current_supply: m.lp?.lpCurrentSupply ?? null,
          }))
        : null,
      note: markets ? undefined : "RugCheck returned no markets detail for this mint.",
    };
    if (fields.lp_locked_pct !== null && fields.lp_locked_pct < 50 && num(d.totalMarketLiquidity) > 0)
      redFlags.push({ flag: "lp_mostly_unlocked", level: "warn", detail: `Only about ${Math.round(fields.lp_locked_pct)}% of LP is locked per RugCheck.`, source: "rugcheck" });
    trace("rugcheck", "GET https://api.rugcheck.xyz/v1/tokens/{mint}/report", "ok",
      ["risk_score", "red_flags", "lp_locked_pct", "holder_concentration", "lp_detail", "authorities"]);
  } else {
    sources.rugcheck = rug.status ? `http_${rug.status}` : "unavailable";
    trace("rugcheck", "GET https://api.rugcheck.xyz/v1/tokens/{mint}/report", sources.rugcheck, []);
  }

  // DexScreener
  const dexPairs = dex.ok ? (Array.isArray(dex.data) ? dex.data : dex.data?.pairs) : null;
  if (dexPairs && dexPairs.length) {
    sources.dexscreener = "ok";
    const pairs = dexPairs.filter((p) => p.chainId === "solana");
    const sorted = [...pairs].sort((a, b) => ((b.liquidity && b.liquidity.usd) || 0) - ((a.liquidity && a.liquidity.usd) || 0));
    const best = sorted[0];
    if (best) {
      fields.name = best.baseToken?.name ?? fields.name ?? null;
      fields.symbol = best.baseToken?.symbol ?? fields.symbol ?? null;
      fields.price_usd = best.priceUsd ? Number(best.priceUsd) : fields.price_usd ?? null;
      fields.liquidity_usd = best.liquidity?.usd ?? fields.liquidity_usd ?? null;
      fields.volume_h24_usd = best.volume?.h24 ?? null;
      fields.market_cap_usd = best.marketCap ?? best.fdv ?? null;
      fields.pool_count = pairs.length;
      fields.top_pool = {
        dex: best.dexId,
        pair_address: best.pairAddress,
        created_at: best.pairCreatedAt ? new Date(best.pairCreatedAt).toISOString() : null,
        age_days: best.pairCreatedAt ? Math.floor((Date.now() - best.pairCreatedAt) / 86400000) : null,
      };
      const tx = best.txns?.h24;
      if (tx) fields.txns_h24 = { buys: tx.buys, sells: tx.sells };
      if (fields.liquidity_usd !== null && fields.liquidity_usd < 10000)
        redFlags.push({ flag: "low_liquidity", level: "warn", detail: `Top pool liquidity is about $${Math.round(fields.liquidity_usd)} (< $10k).`, source: "dexscreener" });
      if (fields.top_pool.age_days !== null && fields.top_pool.age_days < 7)
        redFlags.push({ flag: "young_pool", level: "warn", detail: `Top pool is ${fields.top_pool.age_days} day(s) old.`, source: "dexscreener" });
    }
    full.pools = sorted.slice(0, 30).map((p) => ({
      dex: p.dexId ?? null,
      pair_address: p.pairAddress ?? null,
      base_symbol: p.baseToken?.symbol ?? null,
      quote_symbol: p.quoteToken?.symbol ?? null,
      price_usd: p.priceUsd ? Number(p.priceUsd) : null,
      liquidity_usd: p.liquidity?.usd ?? null,
      volume_h24_usd: p.volume?.h24 ?? null,
      txns_h24: p.txns?.h24 ? { buys: p.txns.h24.buys, sells: p.txns.h24.sells } : null,
      price_change_h24_pct: p.priceChange?.h24 ?? null,
      market_cap_usd: p.marketCap ?? p.fdv ?? null,
      created_at: p.pairCreatedAt ? new Date(p.pairCreatedAt).toISOString() : null,
      age_days: p.pairCreatedAt ? Math.floor((Date.now() - p.pairCreatedAt) / 86400000) : null,
      url: p.url ?? null,
    }));
    trace("dexscreener", "GET https://api.dexscreener.com/tokens/v1/solana/{mint}", "ok",
      ["price_usd", "liquidity_usd", "volume_h24_usd", "pools", "top_pool"]);
  } else {
    sources.dexscreener = dex.ok ? "no_pairs" : dex.status ? `http_${dex.status}` : "unavailable";
    if (sources.dexscreener === "no_pairs")
      redFlags.push({ flag: "no_dex_pool", level: "warn", detail: "No Solana DEX pool found on DexScreener (may be on a bonding curve or illiquid).", source: "dexscreener" });
    full.pools = [];
    trace("dexscreener", "GET https://api.dexscreener.com/tokens/v1/solana/{mint}", sources.dexscreener, []);
  }

  // GoPlus
  const goplusEntry =
    goplus.ok && goplus.data && goplus.data.result
      ? goplus.data.result[mint] || Object.values(goplus.data.result)[0]
      : null;
  if (goplusEntry) {
    sources.goplus = "ok";
    const g = goplusEntry;
    const on = (x) => (x && x.status === "1" ? true : x && x.status === "0" ? false : null);
    fields.mint_authority_active = on(g.mintable) ?? fields.mint_authority_active ?? null;
    fields.freeze_authority_active = on(g.freezable) ?? fields.freeze_authority_active ?? null;
    fields.metadata_mutable = on(g.metadata_mutable) ?? fields.metadata_mutable ?? null;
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
    full.token2022_checks = {
      mintable: on(g.mintable),
      freezable: on(g.freezable),
      metadata_mutable: on(g.metadata_mutable),
      balance_mutable_authority: on(g.balance_mutable_authority),
      closable: on(g.closable),
      non_transferable: g.non_transferable === "1" ? true : g.non_transferable === "0" ? false : null,
      transfer_fee: g.transfer_fee && Object.keys(g.transfer_fee).length ? g.transfer_fee : null,
      transfer_hook: Array.isArray(g.transfer_hook) && g.transfer_hook.length ? g.transfer_hook : null,
      default_account_state: g.default_account_state ?? null,
      trusted_token: fields.trusted_token,
      holder_count: fields.holder_count,
      traps_detected: traps,
    };
    if (fields.mint_authority_active)
      redFlags.push({ flag: "mint_authority_active", level: "warn", detail: "Mint authority is still active; supply can be increased.", source: "goplus" });
    if (fields.freeze_authority_active)
      redFlags.push({ flag: "freeze_authority_active", level: "warn", detail: "Freeze authority is still active; holder accounts can be frozen.", source: "goplus" });
    for (const t of traps)
      redFlags.push({ flag: `token2022_${t}`, level: "danger", detail: `Token-2022 extension detected: ${t}.`, source: "goplus" });
    trace("goplus", "GET https://api.gopluslabs.io/api/v1/solana/token_security?contract_addresses={mint}", "ok",
      ["authorities", "token2022_checks", "holder_count"]);
  } else {
    sources.goplus = goplus.ok ? "no_data" : goplus.status ? `http_${goplus.status}` : "unavailable";
    full.token2022_checks = {
      status: sources.goplus,
      note: "GoPlus returned no data from this egress; Token-2022 checks are incomplete. RugCheck transfer-fee signal still applies.",
      traps_detected: fields.token2022_traps ?? null,
    };
    trace("goplus", "GET https://api.gopluslabs.io/api/v1/solana/token_security?contract_addresses={mint}", sources.goplus, []);
  }

  const available = Object.values(sources).filter((s) => s === "ok").length;
  if (available === 0) return { error: true, sources };

  const levelRank = { danger: 0, warn: 1 };
  redFlags.sort((a, b) => (levelRank[a.level] ?? 2) - (levelRank[b.level] ?? 2));

  full.scoring_reasons = [
    {
      item: "risk_score",
      value: riskScore,
      reason:
        riskScore === null
          ? "RugCheck had no normalised score for this mint; score is null, not zero."
          : `RugCheck normalised score ${riskScore}/100 (higher = riskier). It aggregates the risks listed below.`,
      source: "rugcheck",
    },
    ...redFlags.map((f) => ({
      item: f.flag,
      level: f.level,
      reason: f.detail,
      score_contribution: f.score_contribution ?? null,
      source: f.source,
    })),
    {
      item: "authorities",
      value: { mint: fields.mint_authority_active ?? null, freeze: fields.freeze_authority_active ?? null, metadata_mutable: fields.metadata_mutable ?? null },
      reason: "Active mint/freeze authority or mutable metadata means the issuer can still change supply, freeze accounts, or alter metadata.",
      source: sources.goplus === "ok" ? "goplus" : "rugcheck",
    },
    {
      item: "liquidity",
      value: fields.liquidity_usd ?? null,
      reason: "Top-pool liquidity in USD (DexScreener). Thin liquidity means exits move price a lot.",
      source: "dexscreener",
    },
  ];

  const base = {
    service: "groundmemo",
    mint,
    generated_at: new Date().toISOString(),
    risk_score: riskScore,
    risk_score_note: "0-100 from RugCheck normalised score. Higher means riskier. Null means RugCheck had no score.",
    fields,
    sources,
    disclaimer: DISCLAIMER,
  };
  return {
    error: false,
    free: {
      ...base,
      tier: "free",
      top_red_flags: redFlags.slice(0, 3).map(({ flag, level, detail, source }) => ({ flag, level, detail, source })),
      red_flag_count: redFlags.length,
      paid_full_memo: paidInfo(),
    },
    full: {
      ...base,
      tier: "full",
      red_flags: redFlags,
      red_flag_count: redFlags.length,
      holder_concentration: full.holder_concentration,
      lp_detail: full.lp_detail,
      pools: full.pools,
      token2022_checks: full.token2022_checks,
      scoring_reasons: full.scoring_reasons,
      source_trace: full.source_trace,
      degraded_sources: Object.entries(sources).filter(([, v]) => v !== "ok").map(([k, v]) => ({ source: k, status: v })),
    },
  };
}

function paidInfo() {
  return {
    status: "live",
    endpoint: "GET /api/memo/full/<solana_mint>",
    also: "GET /api/memo/full?mint=<solana_mint>",
    price_usd: PRICE_USD,
    protocol: "x402",
    x402_version: 2,
    network: X402_NETWORK,
    asset: X402_ASSET,
    asset_symbol: "USDC (Base)",
    amount_atomic: X402_AMOUNT,
    pay_to: PAY_TO,
    how: "Call the endpoint unpaid to get HTTP 402 with a PAYMENT-REQUIRED header, sign the exact-scheme payment, retry with PAYMENT-SIGNATURE. Failed verification/settlement is not charged and returns no full memo.",
    includes:
      "all red flags, holder concentration, LP detail, per-pool detail, full Token-2022 checks, per-item scoring reasons, source trace",
  };
}

// ---------- x402 v2 ----------
const b64encode = (obj) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(obj))));
function b64decodeJson(s) {
  const bin = atob(s.trim());
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

function paymentRequirements() {
  return {
    scheme: "exact",
    network: X402_NETWORK,
    amount: X402_AMOUNT,
    asset: X402_ASSET,
    payTo: PAY_TO,
    maxTimeoutSeconds: X402_MAX_TIMEOUT,
    extra: { name: "USD Coin", version: "2" },
  };
}

function bazaarExtension() {
  return {
    info: {
      input: { type: "http", method: "GET", queryParams: { mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v" } },
      output: {
        type: "json",
        example: {
          service: "groundmemo",
          tier: "full",
          mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
          risk_score: 1,
          red_flags: [],
          disclaimer: DISCLAIMER,
        },
      },
    },
    schema: {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      type: "object",
      properties: {
        input: {
          type: "object",
          additionalProperties: false,
          required: ["type", "method", "queryParams"],
          properties: {
            type: { const: "http", type: "string" },
            method: { enum: ["GET"], type: "string" },
            queryParams: {
              type: "object",
              additionalProperties: false,
              required: ["mint"],
              properties: {
                mint: {
                  type: "string",
                  pattern: "^[1-9A-HJ-NP-Za-km-z]{32,44}$",
                  description: "Solana token mint address. Also accepted as the last path segment: /api/memo/full/<mint>.",
                },
              },
            },
          },
        },
        output: {
          type: "object",
          required: ["type"],
          properties: {
            type: { type: "string" },
            example: { type: "object" },
          },
        },
      },
      required: ["input"],
    },
  };
}

function builderCodeExtension() {
  return {
    info: { a: BUILDER_CODE },
    schema: {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      type: "object",
      properties: {
        a: { type: "string", pattern: "^[a-z0-9_]{1,32}$", description: "App builder code (ERC-8021) of the service exposing this endpoint." },
        s: { type: "array", items: { type: "string", pattern: "^[a-z0-9_]{1,32}$" }, description: "Optional client service code(s)." },
      },
      required: ["a"],
    },
  };
}

function paymentRequired(resourceUrl, error, kind) {
  return {
    x402Version: 2,
    error: error || "Payment required",
    resource: {
      url: resourceUrl,
      description: kind === "base" ? BASE_RESOURCE_DESCRIPTION : RESOURCE_DESCRIPTION,
      mimeType: "application/json",
      serviceName: "GroundMemo",
    },
    accepts: [paymentRequirements()],
    extensions: { bazaar: kind === "base" ? baseBazaarExtension() : bazaarExtension(), "builder-code": builderCodeExtension() },
  };
}

function paymentRequiredResponse(resourceUrl, error, kind) {
  const pr = paymentRequired(resourceUrl, error, kind);
  return json(
    { ...pr, paid_full_memo: kind === "base" ? basePaidInfo() : paidInfo(), disclaimer: DISCLAIMER },
    402,
    { ...NO_STORE, "PAYMENT-REQUIRED": b64encode(pr) }
  );
}

// CDP JWT (Ed25519 / EdDSA), per-request, scoped to method+host+path.
function b64url(bytes) {
  let s = "";
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
const b64urlJson = (o) => b64url(new TextEncoder().encode(JSON.stringify(o)));

async function importCdpKey(secret) {
  const clean = String(secret).replace(/-----BEGIN [^-]+-----/g, "").replace(/-----END [^-]+-----/g, "").replace(/\s+/g, "");
  const raw = Uint8Array.from(atob(clean), (c) => c.charCodeAt(0));
  // CDP Ed25519 secret: base64(32-byte seed || 32-byte public key), or 32-byte seed, or PKCS#8 DER.
  let pkcs8 = null;
  if (raw.length === 64 || raw.length === 32) {
    const seed = raw.slice(0, 32);
    pkcs8 = new Uint8Array([0x30, 0x2e, 0x02, 0x01, 0x00, 0x30, 0x05, 0x06, 0x03, 0x2b, 0x65, 0x70, 0x04, 0x22, 0x04, 0x20, ...seed]);
  } else {
    pkcs8 = raw; // assume PKCS#8 DER
  }
  return crypto.subtle.importKey("pkcs8", pkcs8, { name: "Ed25519" }, false, ["sign"]);
}

async function cdpJwt(env, method, path) {
  const keyId = env.CDP_API_KEY_ID;
  const secret = env.CDP_API_KEY_SECRET;
  if (!keyId || !secret) throw new Error("cdp_credentials_missing");
  const now = Math.floor(Date.now() / 1000);
  const nonce = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const header = { alg: "EdDSA", typ: "JWT", kid: keyId, nonce };
  const uri = `${method} ${FACILITATOR_HOST}${path}`;
  const claims = { sub: keyId, iss: "cdp", aud: ["cdp_service"], nbf: now, exp: now + 120, uri, uris: [uri] };
  const signingInput = `${b64urlJson(header)}.${b64urlJson(claims)}`;
  const key = await importCdpKey(secret);
  const sig = await crypto.subtle.sign({ name: "Ed25519" }, key, new TextEncoder().encode(signingInput));
  return `${signingInput}.${b64url(sig)}`;
}

async function facilitatorCall(env, action, paymentPayload, requirements) {
  const path = `/platform/v2/x402/${action}`;
  const jwt = await cdpJwt(env, "POST", path);
  const r = await fetch(`${FACILITATOR}/${action}`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${jwt}` },
    body: JSON.stringify({ x402Version: 2, paymentPayload, paymentRequirements: requirements }),
  });
  const text = await r.text();
  let data = null;
  try { data = JSON.parse(text); } catch { /* keep null */ }
  return { status: r.status, data, extensionResponses: r.headers.get("EXTENSION-RESPONSES") };
}

// Accept v2 PAYMENT-SIGNATURE; also legacy v1 X-PAYMENT (transformed to v2 for the facilitator).
function parsePaymentHeader(request) {
  const v2 = request.headers.get("PAYMENT-SIGNATURE");
  if (v2) return { payload: b64decodeJson(v2), version: 2 };
  const v1 = request.headers.get("X-PAYMENT");
  if (v1) {
    const p = b64decodeJson(v1);
    return {
      version: 1,
      payload: {
        x402Version: 2,
        accepted: paymentRequirements(),
        payload: p.payload || p,
      },
    };
  }
  return null;
}

async function paidMemo(request, env, mint, kind = "solana") {
  const resourceUrl = new URL(request.url).toString();
  let parsed = null;
  try {
    parsed = parsePaymentHeader(request);
  } catch {
    return paymentRequiredResponse(resourceUrl, "Invalid payment header encoding", kind);
  }
  if (!parsed) return paymentRequiredResponse(resourceUrl, undefined, kind);

  const requirements = paymentRequirements();
  const payload = parsed.payload;
  // Server-side sanity: the accepted option must match what we charge. The facilitator
  // re-checks signature/funds, but never settle a payload aimed at someone else.
  const acc = payload.accepted || {};
  if (
    acc.scheme !== requirements.scheme ||
    acc.network !== requirements.network ||
    String(acc.amount) !== requirements.amount ||
    String(acc.asset || "").toLowerCase() !== requirements.asset.toLowerCase() ||
    String(acc.payTo || "").toLowerCase() !== requirements.payTo.toLowerCase()
  ) {
    return paymentRequiredResponse(resourceUrl, "Payment does not match the required amount, asset, network, or payTo", kind);
  }
  // Ensure Bazaar discovery metadata rides along to the facilitator.
  if (!payload.resource) payload.resource = paymentRequired(resourceUrl, undefined, kind).resource;
  payload.extensions = { ...(payload.extensions || {}) };
  if (!payload.extensions.bazaar) payload.extensions.bazaar = kind === "base" ? baseBazaarExtension() : bazaarExtension();
  // Server-owned app code: always declare ours so settlement calldata carries attribution.
  const clientS = payload.extensions["builder-code"]?.info?.s;
  payload.extensions["builder-code"] = {
    info: { a: BUILDER_CODE, ...(Array.isArray(clientS) && clientS.length ? { s: clientS.slice(0, 5) } : {}) },
    schema: builderCodeExtension().schema,
  };

  let verify;
  try {
    verify = await facilitatorCall(env, "verify", payload, requirements);
  } catch (e) {
    return json({ error: "facilitator_unavailable", stage: "verify", message: "Payment could not be verified; no charge was made.", disclaimer: DISCLAIMER }, 502, NO_STORE);
  }
  const v = verify.data || {};
  if (verify.status !== 200 || v.isValid !== true) {
    return paymentRequiredResponse(
      resourceUrl,
      `Payment verification failed${v.invalidReason ? `: ${v.invalidReason}` : ""}. No charge was made.`, kind
    );
  }

  // Verified: build the memo before settling, so a data failure never charges.
  const data = kind === "base" ? await baseMemoData(mint) : await memoData(mint);
  if (data.error) {
    return json(
      { error: "all_sources_unavailable", mint, sources: data.sources, message: "All data sources failed. Payment was verified but NOT settled; no fee was charged.", disclaimer: DISCLAIMER },
      502,
      NO_STORE
    );
  }

  let settle;
  try {
    settle = await facilitatorCall(env, "settle", payload, requirements);
  } catch (e) {
    return json({ error: "facilitator_unavailable", stage: "settle", message: "Settlement could not be completed; full memo not delivered. Do not retry with the same authorization if it may have settled; sign a fresh payment.", disclaimer: DISCLAIMER }, 502, NO_STORE);
  }
  const s = settle.data || {};
  if (settle.status !== 200 || s.success !== true) {
    return paymentRequiredResponse(
      resourceUrl,
      `Payment settlement failed${s.errorReason ? `: ${s.errorReason}` : ""}. Full memo not delivered.`, kind
    );
  }

  const receipt = {
    success: true,
    transaction: s.transaction || null,
    network: s.network || X402_NETWORK,
    payer: s.payer || v.payer || null,
  };
  return json(
    { ...data.full, payment: { ...receipt, amount_atomic: X402_AMOUNT, asset: X402_ASSET, pay_to: PAY_TO, price_usd: PRICE_USD } },
    200,
    { ...NO_STORE, "PAYMENT-RESPONSE": b64encode(receipt), "X-PAYMENT-RESPONSE": b64encode(receipt) }
  );
}



// ---------- Base token memo (分店 1: Base 代幣盡調) ----------
const EVM_RE = /^0x[0-9a-fA-F]{40}$/;
const BASE_RPC = "https://mainnet.base.org";

async function rpcCall(method, params) {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 8000);
    const r = await fetch(BASE_RPC, {
      method: "POST", signal: ctrl.signal,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    });
    clearTimeout(t);
    if (!r.ok) return { ok: false, status: r.status };
    const j = await r.json();
    if (j.error) return { ok: false, error: j.error.message || "rpc_error" };
    return { ok: true, result: j.result };
  } catch (e) { return { ok: false, error: String(e && e.name ? e.name : e) }; }
}
const ethCall = (to, data) => rpcCall("eth_call", [{ to, data }, "latest"]);
function decodeString(hex) {
  if (!hex || hex === "0x") return null;
  try {
    const bytes = Uint8Array.from(hex.slice(2).match(/../g).map((h) => parseInt(h, 16)));
    // ABI string: offset(32) length(32) data; or bytes32 symbol fallback
    if (bytes.length >= 64) {
      const len = Number(BigInt("0x" + hex.slice(2 + 64, 2 + 128)));
      if (len > 0 && len < 200) return new TextDecoder().decode(bytes.slice(64, 64 + len));
    }
    return new TextDecoder().decode(bytes).replace(/\0+$/g, "") || null;
  } catch { return null; }
}
const decodeUint = (hex) => { try { return hex && hex !== "0x" ? BigInt(hex).toString() : null; } catch { return null; } };
const decodeAddr = (hex) => (hex && hex.length >= 42 ? "0x" + hex.slice(-40) : null);

function basePaidInfo() {
  return {
    status: "live",
    endpoint: "GET /api/base/memo/full/<base_token_contract>",
    also: "GET /api/base/memo/full?address=<base_token_contract>",
    price_usd: PRICE_USD, protocol: "x402", x402_version: 2,
    network: X402_NETWORK, asset: X402_ASSET, asset_symbol: "USDC (Base)",
    amount_atomic: X402_AMOUNT, pay_to: PAY_TO,
    how: "Call unpaid to get HTTP 402 + PAYMENT-REQUIRED, sign exact-scheme payment, retry with PAYMENT-SIGNATURE. Failed verification/settlement is not charged.",
    includes: "all red flags, holder concentration, LP holders/lock detail, per-pool detail, contract checks (owner, proxy, mintable, taxes, honeypot signals), scoring reasons, source trace",
  };
}

async function baseMemoData(address) {
  const addr = address.toLowerCase();
  const sources = {};
  const redFlags = [];
  const fields = { chain: "base", chain_id: 8453, contract: address };
  const full = { holder_concentration: null, lp_detail: null, pools: null, contract_checks: null, scoring_reasons: [], source_trace: [] };
  const trace = (source, endpoint, status, contributed) => full.source_trace.push({ source, endpoint, status, contributed });
  let score = 0;
  const addFlag = (flag, level, detail, source, points) => { redFlags.push({ flag, level, detail, source, score_contribution: points }); score += points; };

  const [dex, goplus, code, nameR, symbolR, decimalsR, supplyR, ownerR] = await Promise.all([
    fetchJson(`https://api.dexscreener.com/tokens/v1/base/${addr}`),
    fetchJson(`https://api.gopluslabs.io/api/v1/token_security/8453?contract_addresses=${addr}`),
    rpcCall("eth_getCode", [addr, "latest"]),
    ethCall(addr, "0x06fdde03"), // name()
    ethCall(addr, "0x95d89b41"), // symbol()
    ethCall(addr, "0x313ce567"), // decimals()
    ethCall(addr, "0x18160ddd"), // totalSupply()
    ethCall(addr, "0x8da5cb5b"), // owner()
  ]);

  // Base RPC (on-chain truth)
  if (code.ok) {
    sources.base_rpc = "ok";
    fields.is_contract = Boolean(code.result && code.result !== "0x");
    fields.bytecode_bytes = fields.is_contract ? (code.result.length - 2) / 2 : 0;
    fields.name = decodeString(nameR.result);
    fields.symbol = decodeString(symbolR.result);
    fields.decimals = decimalsR.ok ? Number(decodeUint(decimalsR.result)) : null;
    fields.total_supply_raw = decodeUint(supplyR.result);
    const owner = ownerR.ok ? decodeAddr(ownerR.result) : null;
    fields.owner = owner && !/^0x0+$/.test(owner) ? owner : null;
    fields.ownership_renounced = owner ? /^0x0+$/.test(owner) : null;
    if (!fields.is_contract) addFlag("not_a_contract", "danger", "Address has no contract bytecode on Base; it is not a token contract.", "base_rpc", 60);
    trace("base_rpc", "POST https://mainnet.base.org eth_getCode/eth_call(name,symbol,decimals,totalSupply,owner)", "ok",
      ["is_contract", "name", "symbol", "decimals", "total_supply_raw", "owner"]);
  } else {
    sources.base_rpc = code.status ? `http_${code.status}` : "unavailable";
    trace("base_rpc", "POST https://mainnet.base.org", sources.base_rpc, []);
  }

  // DexScreener Base pools
  const dexPairs = dex.ok ? (Array.isArray(dex.data) ? dex.data : dex.data?.pairs) : null;
  if (dexPairs && dexPairs.length) {
    sources.dexscreener = "ok";
    const pairs = dexPairs.filter((p) => p.chainId === "base" && (p.baseToken?.address || "").toLowerCase() === addr);
    const sorted = [...(pairs.length ? pairs : dexPairs)].sort((a, b) => ((b.liquidity && b.liquidity.usd) || 0) - ((a.liquidity && a.liquidity.usd) || 0));
    const best = sorted[0];
    if (best) {
      fields.name = fields.name || best.baseToken?.name || null;
      fields.symbol = fields.symbol || best.baseToken?.symbol || null;
      fields.price_usd = best.priceUsd ? Number(best.priceUsd) : null;
      fields.liquidity_usd = best.liquidity?.usd ?? null;
      fields.volume_h24_usd = best.volume?.h24 ?? null;
      fields.market_cap_usd = best.marketCap ?? best.fdv ?? null;
      fields.pool_count = sorted.length;
      fields.top_pool = { dex: best.dexId, pair_address: best.pairAddress,
        created_at: best.pairCreatedAt ? new Date(best.pairCreatedAt).toISOString() : null,
        age_days: best.pairCreatedAt ? Math.floor((Date.now() - best.pairCreatedAt) / 86400000) : null };
      const tx = best.txns?.h24;
      if (tx) fields.txns_h24 = { buys: tx.buys, sells: tx.sells };
      if (fields.liquidity_usd !== null && fields.liquidity_usd < 10000)
        addFlag("low_liquidity", "warn", `Top pool liquidity is about $${Math.round(fields.liquidity_usd)} (< $10k).`, "dexscreener", 15);
      if (fields.top_pool.age_days !== null && fields.top_pool.age_days < 7)
        addFlag("young_pool", "warn", `Top pool is ${fields.top_pool.age_days} day(s) old.`, "dexscreener", 10);
    }
    full.pools = sorted.slice(0, 30).map((p) => ({
      dex: p.dexId ?? null, pair_address: p.pairAddress ?? null,
      base_symbol: p.baseToken?.symbol ?? null, quote_symbol: p.quoteToken?.symbol ?? null,
      price_usd: p.priceUsd ? Number(p.priceUsd) : null, liquidity_usd: p.liquidity?.usd ?? null,
      volume_h24_usd: p.volume?.h24 ?? null,
      txns_h24: p.txns?.h24 ? { buys: p.txns.h24.buys, sells: p.txns.h24.sells } : null,
      price_change_h24_pct: p.priceChange?.h24 ?? null, market_cap_usd: p.marketCap ?? p.fdv ?? null,
      created_at: p.pairCreatedAt ? new Date(p.pairCreatedAt).toISOString() : null,
      age_days: p.pairCreatedAt ? Math.floor((Date.now() - p.pairCreatedAt) / 86400000) : null, url: p.url ?? null,
    }));
    trace("dexscreener", "GET https://api.dexscreener.com/tokens/v1/base/{address}", "ok",
      ["price_usd", "liquidity_usd", "volume_h24_usd", "pools", "top_pool"]);
  } else {
    sources.dexscreener = dex.ok ? "no_pairs" : dex.status ? `http_${dex.status}` : "unavailable";
    if (sources.dexscreener === "no_pairs")
      addFlag("no_dex_pool", "warn", "No Base DEX pool found on DexScreener; token may be illiquid or pre-launch.", "dexscreener", 15);
    full.pools = [];
    trace("dexscreener", "GET https://api.dexscreener.com/tokens/v1/base/{address}", sources.dexscreener, []);
  }

  // GoPlus EVM token security (chain 8453 = Base)
  const g = goplus.ok && goplus.data?.result ? goplus.data.result[addr] || Object.values(goplus.data.result)[0] : null;
  if (g) {
    sources.goplus = "ok";
    const yn = (x) => (x === "1" ? true : x === "0" ? false : null);
    fields.holder_count = g.holder_count ? Number(g.holder_count) : null;
    fields.buy_tax = g.buy_tax !== undefined ? Number(g.buy_tax) : null;
    fields.sell_tax = g.sell_tax !== undefined ? Number(g.sell_tax) : null;
    fields.is_open_source = yn(g.is_open_source);
    fields.is_proxy = yn(g.is_proxy);
    fields.is_mintable = yn(g.is_mintable);
    fields.is_honeypot = yn(g.is_honeypot);
    fields.cannot_sell_all = yn(g.cannot_sell_all);
    fields.transfer_pausable = yn(g.transfer_pausable);
    fields.is_blacklisted = yn(g.is_blacklisted);
    fields.owner_address = g.owner_address || fields.owner || null;
    fields.creator_address = g.creator_address || null;
    if (fields.is_honeypot) addFlag("honeypot", "danger", "GoPlus flags this token as a honeypot (buyable but not sellable).", "goplus", 50);
    if (fields.cannot_sell_all) addFlag("cannot_sell_all", "danger", "Holders may not be able to sell their full balance.", "goplus", 30);
    if (fields.is_open_source === false) addFlag("not_open_source", "warn", "Contract source is not verified/open on the explorer.", "goplus", 15);
    if (fields.is_proxy) addFlag("proxy_contract", "warn", "Proxy contract: logic can be upgraded by the admin.", "goplus", 10);
    if (fields.is_mintable) addFlag("mintable", "warn", "Owner can mint new supply.", "goplus", 10);
    if (fields.transfer_pausable) addFlag("transfer_pausable", "warn", "Transfers can be paused by the owner.", "goplus", 10);
    if (fields.is_blacklisted) addFlag("blacklist_function", "warn", "Contract has a blacklist function.", "goplus", 10);
    if ((fields.sell_tax ?? 0) > 0.1) addFlag("high_sell_tax", "warn", `Sell tax is about ${Math.round(fields.sell_tax * 100)}%.`, "goplus", 15);
    else if ((fields.sell_tax ?? 0) > 0) addFlag("sell_tax", "warn", `Sell tax is about ${(fields.sell_tax * 100).toFixed(1)}%.`, "goplus", 5);
    if ((fields.buy_tax ?? 0) > 0.1) addFlag("high_buy_tax", "warn", `Buy tax is about ${Math.round(fields.buy_tax * 100)}%.`, "goplus", 10);

    const holders = Array.isArray(g.holders) ? g.holders : [];
    if (holders.length) {
      const pcts = holders.map((h) => Number(h.percent) * 100).filter(Number.isFinite);
      const sumTop = (n) => Math.round(pcts.slice(0, n).reduce((a, b) => a + b, 0) * 100) / 100;
      full.holder_concentration = {
        total_holders: fields.holder_count, top1_pct: sumTop(1), top5_pct: sumTop(5), top10_pct: sumTop(10),
        top_holders: holders.slice(0, 20).map((h) => ({ address: h.address ?? null, pct: Math.round(Number(h.percent) * 10000) / 100, is_contract: h.is_contract === 1, is_locked: h.is_locked === 1, tag: h.tag || null })),
        note: "pct is percent of supply per GoPlus. DEX pool / bridge / burn addresses may be included; interpret with lp_detail.",
      };
      if (full.holder_concentration.top10_pct > 50)
        addFlag("holder_concentration", "warn", `Top 10 holders hold about ${full.holder_concentration.top10_pct}% of supply (may include pools/bridges).`, "goplus", 10);
    }
    const lpHolders = Array.isArray(g.lp_holders) ? g.lp_holders : [];
    full.lp_detail = {
      lp_holder_count: g.lp_holder_count ? Number(g.lp_holder_count) : null,
      lp_total_supply: g.lp_total_supply ?? null,
      lp_holders: lpHolders.slice(0, 20).map((h) => ({ address: h.address ?? null, pct: Math.round(Number(h.percent) * 10000) / 100, is_locked: h.is_locked === 1, tag: h.tag || null })),
      note: lpHolders.length ? undefined : "GoPlus returned no LP holder detail.",
    };
    full.contract_checks = {
      is_open_source: fields.is_open_source, is_proxy: fields.is_proxy, is_mintable: fields.is_mintable,
      is_honeypot: fields.is_honeypot, cannot_sell_all: fields.cannot_sell_all,
      transfer_pausable: fields.transfer_pausable, is_blacklisted: fields.is_blacklisted,
      buy_tax: fields.buy_tax, sell_tax: fields.sell_tax,
      owner_address: fields.owner_address, creator_address: fields.creator_address,
      owner_percent: g.owner_percent !== undefined ? Number(g.owner_percent) * 100 : null,
      creator_percent: g.creator_percent !== undefined ? Number(g.creator_percent) * 100 : null,
      is_anti_whale: yn(g.is_anti_whale), anti_whale_modifiable: yn(g.anti_whale_modifiable),
      trading_cooldown: yn(g.trading_cooldown), personal_slippage_modifiable: yn(g.personal_slippage_modifiable),
      hidden_owner: yn(g.hidden_owner), selfdestruct: yn(g.selfdestruct), external_call: yn(g.external_call),
      is_true_token: yn(g.is_true_token), is_airdrop_scam: yn(g.is_airdrop_scam),
      trust_list: yn(g.trust_list), dex_count: Array.isArray(g.dex) ? g.dex.length : null,
    };
    if (full.contract_checks.hidden_owner) addFlag("hidden_owner", "danger", "GoPlus detects a hidden owner.", "goplus", 25);
    if (full.contract_checks.selfdestruct) addFlag("selfdestruct", "warn", "Contract contains selfdestruct.", "goplus", 10);
    if (full.contract_checks.is_airdrop_scam) addFlag("airdrop_scam", "danger", "GoPlus flags this as an airdrop scam token.", "goplus", 40);
    trace("goplus", "GET https://api.gopluslabs.io/api/v1/token_security/8453?contract_addresses={address}", "ok",
      ["contract_checks", "holder_concentration", "lp_detail", "taxes", "holder_count"]);
  } else {
    sources.goplus = goplus.ok ? "no_data" : goplus.status ? `http_${goplus.status}` : "unavailable";
    full.contract_checks = { status: sources.goplus, note: "GoPlus returned no data; contract checks incomplete. Base RPC + DexScreener signals still apply." };
    trace("goplus", "GET https://api.gopluslabs.io/api/v1/token_security/8453?contract_addresses={address}", sources.goplus, []);
  }

  const available = Object.values(sources).filter((v) => v === "ok").length;
  if (available === 0) return { error: true, sources };
  const riskScore = Math.min(100, score);
  const levelRank = { danger: 0, warn: 1 };
  redFlags.sort((a, b) => (levelRank[a.level] ?? 2) - (levelRank[b.level] ?? 2));
  full.scoring_reasons = [
    { item: "risk_score", value: riskScore, reason: "Transparent additive score: sum of per-flag points below, capped at 100. Higher = riskier. No flags detected = 0, which does not mean safe.", source: "groundmemo" },
    ...redFlags.map((f) => ({ item: f.flag, level: f.level, reason: f.detail, score_contribution: f.score_contribution, source: f.source })),
    { item: "liquidity", value: fields.liquidity_usd ?? null, reason: "Top-pool liquidity in USD (DexScreener). Thin liquidity means exits move price a lot.", source: "dexscreener" },
    { item: "ownership", value: { owner: fields.owner ?? null, renounced: fields.ownership_renounced ?? null }, reason: "A live owner can often change taxes, pause transfers, or mint, depending on contract functions.", source: "base_rpc" },
  ];
  const base = {
    service: "groundmemo", chain: "base", contract: address,
    generated_at: new Date().toISOString(), risk_score: riskScore,
    risk_score_note: "0-100 transparent additive score from detected flags (see scoring_reasons in full memo). Higher means riskier.",
    fields, sources, disclaimer: DISCLAIMER,
  };
  return {
    error: false,
    free: { ...base, tier: "free",
      top_red_flags: redFlags.slice(0, 3).map(({ flag, level, detail, source }) => ({ flag, level, detail, source })),
      red_flag_count: redFlags.length, paid_full_memo: basePaidInfo() },
    full: { ...base, tier: "full", red_flags: redFlags, red_flag_count: redFlags.length,
      holder_concentration: full.holder_concentration, lp_detail: full.lp_detail, pools: full.pools,
      contract_checks: full.contract_checks, scoring_reasons: full.scoring_reasons,
      source_trace: full.source_trace,
      degraded_sources: Object.entries(sources).filter(([, v]) => v !== "ok").map(([k, v]) => ({ source: k, status: v })) },
  };
}

const BASE_RESOURCE_DESCRIPTION =
  "GroundMemo full Base token due-diligence memo for AI agents: transparent risk score, all red flags with per-item reasons, holder concentration, LP holder/lock detail, per-pool DexScreener detail, contract checks (owner, proxy, mintable, taxes, honeypot signals) from GoPlus + Base RPC, and source trace. Informational only, not investment advice.";

function baseBazaarExtension() {
  const ex = bazaarExtension();
  ex.info.input.queryParams = { address: X402_ASSET };
  ex.info.output.example = { service: "groundmemo", chain: "base", tier: "full", contract: X402_ASSET, risk_score: 0, red_flags: [], disclaimer: DISCLAIMER };
  ex.schema.properties.input.properties.queryParams = {
    type: "object", additionalProperties: false, required: ["address"],
    properties: { address: { type: "string", pattern: "^0x[0-9a-fA-F]{40}$",
      description: "Base token contract address. Also accepted as last path segment: /api/base/memo/full/<address>." } },
  };
  return ex;
}

// ---------- discovery (openapi.json / .well-known/x402) ----------
const ORIGIN = "https://groundmemo-muse.lovekry19950411.workers.dev";
function openApiDoc() {
  const mintParam = { name: "mint", in: "path", required: true, description: "Solana token mint address (base58).", schema: { type: "string", pattern: "^[1-9A-HJ-NP-Za-km-z]{32,44}$" }, example: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v" };
  const memoSchema = { type: "object", properties: { service: { type: "string" }, tier: { type: "string" }, mint: { type: "string" }, risk_score: { type: ["number", "null"] }, disclaimer: { type: "string" } } };
  return {
    openapi: "3.1.0",
    info: {
      title: "GroundMemo",
      version: "0.3.1",
      description: "Token due-diligence memo API for AI agents covering Solana and Base tokens. Free tier: risk score and top 3 red flags. Paid full memo: US$0.05 via x402 (Base USDC) with all red flags and reasons, holder concentration, LP detail, per-pool detail, contract/Token-2022 checks, and source trace. MCP endpoint: POST /mcp. Builder Code: " + BUILDER_CODE + ". Informational only, not investment advice.",
      contact: { name: "GroundMemo", url: "https://github.com/lovekry19950411-wu/groundmemo" },
      "x-guidance": "Start with the free memo for a quick risk score and top red flags: GET /api/memo/{mint} for Solana, GET /api/base/memo/{address} for Base. Before buying, listing, or accepting a token, buy the full memo (US$0.05 via x402 v2, exact scheme, Base USDC on eip155:8453): GET /api/memo/full/{mint} or GET /api/base/memo/full/{address}. Call unpaid first to receive HTTP 402 with a PAYMENT-REQUIRED header, sign, then retry with PAYMENT-SIGNATURE. MCP clients can POST /mcp (initialize, tools/list, tools/call). See /llms.txt for a plain-text summary. Informational only, not investment advice; a low score does not mean a token is safe.",
    },
    servers: [{ url: ORIGIN }],
    // ownershipProofs must be an EIP-191 personal_sign of ORIGIN by the payTo wallet;
    // it is added only after the wallet owner signs (never forged server-side).
    "x-discovery": { ownershipProofs: [], payTo: PAY_TO, builderCode: BUILDER_CODE, llmsTxt: ORIGIN + "/llms.txt", mcp: ORIGIN + "/mcp" },
    externalDocs: { description: "GroundMemo source and handoff docs", url: "https://github.com/lovekry19950411-wu/groundmemo" },
    tags: [
      { name: "Solana", description: "Solana token due-diligence memos" },
      { name: "Base", description: "Base token due-diligence memos" },
    ],
    paths: {
      "/api/memo/{mint}": { get: {
        operationId: "freeMemo", summary: "Free Solana token risk memo (score + top 3 red flags)", tags: ["Solana"],
        description: "Free quick check: RugCheck-based risk score (0-100, higher=riskier), top 3 red flags, price/liquidity and authorities. No payment or API key.",
        parameters: [mintParam], security: [],
        responses: { "200": { description: "Free memo JSON", content: { "application/json": { schema: memoSchema } } } },
      } },
      "/api/base/memo/{address}": { get: {
        operationId: "freeBaseMemo", summary: "Free Base token risk memo (score + top 3 red flags)", tags: ["Base"],
        description: "Free quick check: transparent additive risk score (0-100, higher=riskier), top 3 red flags, price/liquidity and contract basics from DexScreener, GoPlus and Base RPC. No payment or API key.",
        parameters: [{ name: "address", in: "path", required: true, description: "Base token contract address.", schema: { type: "string", pattern: "^0x[0-9a-fA-F]{40}$" }, example: X402_ASSET }],
        security: [],
        responses: { "200": { description: "Free Base memo JSON", content: { "application/json": { schema: memoSchema } } } },
      } },
      "/api/base/memo/full/{address}": { get: {
        operationId: "fullBaseMemo", summary: "Paid full Base token due-diligence memo (x402, US$0.05)", tags: ["Base"],
        description: BASE_RESOURCE_DESCRIPTION,
        parameters: [{ name: "address", in: "path", required: true, description: "Base token contract address.", schema: { type: "string", pattern: "^0x[0-9a-fA-F]{40}$" }, example: X402_ASSET }],
        security: [{ x402: [] }],
        "x-payment-info": { price: { mode: "fixed", currency: "USD", amount: "0.05" }, protocols: [{ x402: {} }] },
        responses: {
          "200": { description: "Full Base memo JSON after x402 settlement", content: { "application/json": { schema: memoSchema } } },
          "402": { description: "Payment required: PAYMENT-REQUIRED header carries x402 v2 terms (exact, eip155:8453, Base USDC, amount 50000 atomic, payTo " + PAY_TO + ")." },
        },
      } },
      "/api/memo/full/{mint}": { get: {
        operationId: "fullMemo", summary: "Paid full Solana token due-diligence memo (x402, US$0.05)", tags: ["Solana"],
        description: RESOURCE_DESCRIPTION,
        parameters: [mintParam],
        security: [{ x402: [] }],
        "x-payment-info": {
          price: { mode: "fixed", currency: "USD", amount: "0.05" },
          protocols: [{ x402: {} }],
        },
        responses: {
          "200": { description: "Full memo JSON after x402 settlement", content: { "application/json": { schema: memoSchema } } },
          "402": { description: "Payment required: PAYMENT-REQUIRED header carries x402 v2 terms (exact, eip155:8453, Base USDC, amount 50000 atomic, payTo " + PAY_TO + "). Sign and retry with PAYMENT-SIGNATURE." },
        },
      } },
    },
    components: { securitySchemes: { x402: { type: "http", scheme: "x402", description: "x402 v2 payment: call unpaid for 402 + PAYMENT-REQUIRED, sign exact-scheme Base USDC payment, retry with PAYMENT-SIGNATURE." } } },
  };
}
function wellKnownX402() {
  return {
    version: 1,
    service: "GroundMemo",
    description: RESOURCE_DESCRIPTION,
    builderCode: BUILDER_CODE,
    openapi: ORIGIN + "/openapi.json",
    llmsTxt: ORIGIN + "/llms.txt",
    mcp: ORIGIN + "/mcp",
    agentRegistration: ORIGIN + "/.well-known/agent-registration.json",
    ownershipProofs: [],
    resources: [ORIGIN + "/api/memo/full/EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", ORIGIN + "/api/base/memo/full/" + X402_ASSET],
    endpoints: [
      { method: "GET", path: "/api/memo/{mint}", price: "free", description: "Risk score + top 3 red flags" },
      { method: "GET", path: "/api/memo/full/{mint}", price: "0.05", currency: "USD", protocol: "x402", network: X402_NETWORK, asset: X402_ASSET, payTo: PAY_TO, description: "Full Solana due-diligence memo" },
      { method: "GET", path: "/api/base/memo/{address}", price: "free", description: "Base token risk score + top 3 red flags" },
      { method: "GET", path: "/api/base/memo/full/{address}", price: "0.05", currency: "USD", protocol: "x402", network: X402_NETWORK, asset: X402_ASSET, payTo: PAY_TO, description: "Full Base due-diligence memo" },
    ],
    contact: { github: "https://github.com/lovekry19950411-wu/groundmemo", x: "https://x.com/OpenBotHQ" },
  };
}


// ---------- discovery extras (llms.txt / favicon / ERC-8004 registration file) ----------
const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0052ff"/><text x="32" y="43" font-family="Arial,sans-serif" font-size="32" font-weight="700" fill="#fff" text-anchor="middle">G</text></svg>`;
function llmsTxt() {
  return [
    "# GroundMemo",
    "",
    "> Token due-diligence memo API for AI agents: Solana and Base token risk memos. Free quick check, paid full memo via x402 (US$0.05, Base USDC). Informational only, not investment advice; a low score does not mean a token is safe.",
    "",
    "## Free endpoints (no API key)",
    `- GET ${ORIGIN}/api/memo/<solana_mint> - Solana risk score (0-100, higher=riskier) + top 3 red flags`,
    `- GET ${ORIGIN}/api/base/memo/<base_contract> - Base risk score + top 3 red flags`,
    "",
    "## Paid full memo (x402 v2, exact scheme, eip155:8453, Base USDC, US$0.05)",
    `- GET ${ORIGIN}/api/memo/full/<solana_mint>`,
    `- GET ${ORIGIN}/api/base/memo/full/<base_contract>`,
    "How to pay: call unpaid to get HTTP 402 with a PAYMENT-REQUIRED header, sign the exact-scheme payment, retry with the PAYMENT-SIGNATURE header. Failed verification/settlement is not charged and returns no full memo.",
    `payTo: ${PAY_TO}`,
    `Builder Code: ${BUILDER_CODE}`,
    "Full memo includes: all red flags with per-item reasons, holder concentration, LP detail, per-pool detail, contract / Token-2022 checks, scoring reasons, source trace, degraded-source notes.",
    "",
    "## Machine-readable discovery",
    `- OpenAPI: ${ORIGIN}/openapi.json`,
    `- x402 well-known: ${ORIGIN}/.well-known/x402`,
    `- MCP (POST, JSON-RPC initialize/tools/list/tools/call): ${ORIGIN}/mcp`,
    `- ERC-8004 agent registration file: ${ORIGIN}/.well-known/agent-registration.json`,
    "",
    "## Source",
    "- GitHub: https://github.com/lovekry19950411-wu/groundmemo",
    "",
  ].join("\n");
}
function agentRegistration() {
  // ERC-8004 registration-v1 file. `registrations` stays empty until the owner
  // registers on Base and we record the assigned agentId here.
  return {
    type: "https://eips.ethereum.org/EIPS/eip-8004#registration-v1",
    name: "GroundMemo",
    description:
      "Token due-diligence memo API for AI agents: Solana and Base token risk memos (free quick check; full memo US$0.05 via x402 in Base USDC). Informational only, not investment advice.",
    image: ORIGIN + "/favicon.svg",
    services: [
      { name: "web", endpoint: ORIGIN + "/" },
      { name: "MCP", endpoint: ORIGIN + "/mcp", version: "2025-03-26" },
      { name: "x402", endpoint: ORIGIN + "/.well-known/x402" },
    ],
    x402Support: true,
    active: true,
    registrations: [],
    supportedTrust: ["reputation"],
  };
}

// ---------- MCP (遠端 endpoint: POST /mcp, JSON-RPC 2.0 / Streamable HTTP 簡化版) ----------
const MCP_TOOLS = [
  {
    name: "groundmemo_solana_free_memo",
    description: "Free Solana token risk memo: risk score (0-100, higher=riskier), top 3 red flags, price/liquidity, authorities, source trace. Use before buying/listing/accepting a Solana token for a quick check. Full memo (holders, LP, all flags, reasons) costs US$0.05 via x402 at GET /api/memo/full/<mint>. Informational only, not investment advice.",
    inputSchema: { type: "object", properties: { mint: { type: "string", description: "Solana token mint address (base58)" } }, required: ["mint"] },
  },
  {
    name: "groundmemo_base_free_memo",
    description: "Free Base token risk memo: transparent risk score (0-100, higher=riskier), top 3 red flags, price/liquidity, contract basics, source trace. Use before buying/listing/accepting a Base token. Full memo (holders, LP, contract checks, all flags, reasons) costs US$0.05 via x402 at GET /api/base/memo/full/<contract>. Informational only, not investment advice.",
    inputSchema: { type: "object", properties: { address: { type: "string", description: "Base token contract address (0x + 40 hex)" } }, required: ["address"] },
  },
  {
    name: "groundmemo_paid_memo_info",
    description: "How to buy a GroundMemo full memo via x402 (US$0.05, Base USDC): endpoints, payment terms, what the full memo includes. Call this when the free memo is not enough and you have an x402-capable wallet.",
    inputSchema: { type: "object", properties: { chain: { type: "string", enum: ["solana", "base"], description: "Which chain's full memo" } }, required: ["chain"] },
  },
];
async function mcpCallTool(name, args) {
  if (name === "groundmemo_solana_free_memo") {
    if (!MINT_RE.test(args?.mint || "")) throw new Error("invalid mint");
    const d = await memoData(args.mint);
    if (d.error) throw new Error("all_sources_unavailable");
    return d.free;
  }
  if (name === "groundmemo_base_free_memo") {
    if (!EVM_RE.test(args?.address || "")) throw new Error("invalid address");
    const d = await baseMemoData(args.address);
    if (d.error) throw new Error("all_sources_unavailable");
    return d.free;
  }
  if (name === "groundmemo_paid_memo_info") {
    return args?.chain === "base" ? basePaidInfo() : paidInfo();
  }
  throw new Error("unknown tool: " + name);
}
async function handleMcp(request) {
  let rpc;
  try { rpc = await request.json(); } catch { return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400, NO_STORE); }
  const reply = (result) => json({ jsonrpc: "2.0", id: rpc.id ?? null, result }, 200, NO_STORE);
  const fail = (code, message) => json({ jsonrpc: "2.0", id: rpc.id ?? null, error: { code, message } }, 200, NO_STORE);
  if (rpc.method === "initialize") {
    return reply({
      protocolVersion: rpc.params?.protocolVersion || "2025-03-26",
      capabilities: { tools: {} },
      serverInfo: { name: "groundmemo", version: "0.3.1" },
      instructions: "GroundMemo token due-diligence for AI agents. Free Solana/Base risk memos via tools; full memos US$0.05 via x402 (see groundmemo_paid_memo_info). Informational only, not investment advice.",
    });
  }
  if (rpc.method === "notifications/initialized" || rpc.method === "notifications/cancelled") {
    return new Response(null, { status: 202, headers: { "access-control-allow-origin": "*" } });
  }
  if (rpc.method === "ping") return reply({});
  if (rpc.method === "tools/list") return reply({ tools: MCP_TOOLS });
  if (rpc.method === "tools/call") {
    try {
      const out = await mcpCallTool(rpc.params?.name, rpc.params?.arguments || {});
      return reply({ content: [{ type: "text", text: JSON.stringify(out, null, 2) }], structuredContent: out, isError: false });
    } catch (e) {
      return reply({ content: [{ type: "text", text: String(e && e.message ? e.message : e) }], isError: true });
    }
  }
  return fail(-32601, "Method not found: " + rpc.method);
}

// ---------- routing ----------

const TEST_PAY_HTML = `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GroundMemo 付費測試 v2</title><style>body{font-family:system-ui,sans-serif;margin:24px;line-height:1.6}button{font-size:18px;padding:14px 22px;border-radius:12px;border:0;background:#0052ff;color:#fff}button:disabled{background:#999}#st{font-size:17px;font-weight:600;background:#fff7e0;border:1px solid #e5c15c;border-radius:12px;padding:12px}pre{white-space:pre-wrap;word-break:break-all;background:#f4f4f5;padding:12px;border-radius:12px;font-size:12px}</style></head><body><h2>GroundMemo 付費完整版測試 v2</h2><p>用 Base 錢包簽名付 US$0.05，拿到完整盡調報告。錢進收款地址，手續費由結算方負擔。</p><button id="b">連接錢包並付 US$0.05</button><p id="st">檢查錢包中…</p><pre id="out"></pre><script>
const MINT="EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const st=document.getElementById("st"),out=document.getElementById("out"),btn=document.getElementById("b");
const b64=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o))));
let provider=null,providerName="";
function setProvider(p,name){if(p&&!provider){provider=p;providerName=name||"錢包";st.textContent="錢包已偵測到（"+providerName+"），可以按按鈕。";}}
window.addEventListener("eip6963:announceProvider",e=>{try{setProvider(e.detail.provider,e.detail.info&&e.detail.info.name);}catch(err){}});
window.dispatchEvent(new Event("eip6963:requestProvider"));
window.addEventListener("ethereum#initialized",()=>setProvider(window.ethereum,"錢包"),{once:true});
let tries=0;const poll=setInterval(()=>{tries++;if(window.ethereum){setProvider(window.ethereum,window.ethereum.isMetaMask?"MetaMask":(window.ethereum.isCoinbaseWallet?"Coinbase/Base 錢包":"錢包"));clearInterval(poll);}else if(tries>=20){clearInterval(poll);if(!provider)st.textContent="沒偵測到錢包。電腦：先到 chrome://extensions 把 MetaMask 重新啟用（跟開這頁同一個設定檔），再重新整理。手機：要在錢包 App 的內建瀏覽器打開，不要用 Gmail 或一般瀏覽器。";}},250);
window.onerror=m=>{st.textContent="頁面出錯："+m+"（截圖給 Muse）";};
function withTimeout(p,ms,msg){return Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error(msg)),ms))]);}
btn.onclick=async()=>{
 btn.disabled=true;st.textContent="按鈕已按下，處理中…";
 try{
  if(!provider&&window.ethereum)setProvider(window.ethereum,"錢包");
  if(!provider){st.textContent="找不到錢包。電腦請先啟用 MetaMask 擴充功能再重新整理；手機請在錢包 App 內建瀏覽器打開。";btn.disabled=false;return;}
  st.textContent="連接錢包中…如果沒跳出視窗，點瀏覽器工具列的錢包圖示，看有沒有待確認的視窗。";
  const accts=await withTimeout(provider.request({method:"eth_requestAccounts"}),45000,"錢包 45 秒沒回應。請點工具列錢包圖示確認，或換一個錢包再試。");
  const from=accts[0];
  try{await provider.request({method:"wallet_switchEthereumChain",params:[{chainId:"0x2105"}]});}catch(e){}
  st.textContent="已連接 "+from+"，取得報價中…";
  const url="/api/memo/full/"+MINT;
  const r1=await fetch(url); const j1=await r1.json();
  const acc=j1.accepts[0];
  const nonce="0x"+[...crypto.getRandomValues(new Uint8Array(32))].map(x=>x.toString(16).padStart(2,"0")).join("");
  const now=Math.floor(Date.now()/1000);
  const auth={from,to:acc.payTo,value:acc.amount,validAfter:String(now-60),validBefore:String(now+300),nonce};
  const typed={types:{EIP712Domain:[{name:"name",type:"string"},{name:"version",type:"string"},{name:"chainId",type:"uint256"},{name:"verifyingContract",type:"address"}],TransferWithAuthorization:[{name:"from",type:"address"},{name:"to",type:"address"},{name:"value",type:"uint256"},{name:"validAfter",type:"uint256"},{name:"validBefore",type:"uint256"},{name:"nonce",type:"bytes32"}]},primaryType:"TransferWithAuthorization",domain:{name:acc.extra.name,version:acc.extra.version,chainId:8453,verifyingContract:acc.asset},message:auth};
  st.textContent="請在錢包確認簽名（US$0.05）…沒跳視窗就點工具列錢包圖示。";
  const sig=await withTimeout(provider.request({method:"eth_signTypedData_v4",params:[from,JSON.stringify(typed)]}),120000,"簽名等太久已逾時，沒有付款。再按一次按鈕重試。");
  const payload={x402Version:2,resource:j1.resource,accepted:acc,payload:{signature:sig,authorization:auth},extensions:j1.extensions};
  st.textContent="付款結算中，請稍等…";
  const r2=await fetch(url,{headers:{"PAYMENT-SIGNATURE":b64(payload)}});
  const txt=await r2.text();
  let pr=r2.headers.get("PAYMENT-RESPONSE"); let prd="";
  if(pr){try{prd=JSON.stringify(JSON.parse(atob(pr)),null,2);}catch(e){}}
  st.textContent=r2.status===200?"成功！完整報告如下，結算紀錄在最上面。":"失敗（HTTP "+r2.status+"），沒有拿到報告，截圖給 Muse 看。";
  out.textContent=(prd?("結算紀錄:\n"+prd+"\n\n"):"")+txt.slice(0,6000);
 }catch(e){st.textContent="出錯："+(e&&e.message?e.message:e)+"（截圖給 Muse）";}
 btn.disabled=false;
};
</script></body></html>`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "access-control-allow-origin": "*",
          "access-control-allow-methods": "GET, POST, OPTIONS",
          "access-control-allow-headers": "PAYMENT-SIGNATURE, X-PAYMENT, content-type",
          "access-control-expose-headers": "PAYMENT-REQUIRED, PAYMENT-RESPONSE, X-PAYMENT-RESPONSE",
        },
      });
    }

    if (path === "/mcp") {
      if (request.method === "POST") return handleMcp(request);
      return json({ service: "groundmemo-mcp", transport: "streamable-http (JSON-RPC 2.0)", usage: "POST /mcp with initialize, tools/list, tools/call", tools: MCP_TOOLS.map((t) => t.name), disclaimer: DISCLAIMER });
    }
    if (path === "/openapi.json") return json(openApiDoc());
    if (path === "/.well-known/x402") return json(wellKnownX402());
    if (path === "/.well-known/agent-registration.json") return json(agentRegistration());
    if (path === "/llms.txt") {
      return new Response(llmsTxt(), { headers: { "content-type": "text/plain; charset=utf-8", "access-control-allow-origin": "*", "cache-control": "public, max-age=300" } });
    }
    if (path === "/favicon.svg" || path === "/favicon.ico") {
      return new Response(FAVICON_SVG, { headers: { "content-type": "image/svg+xml", "access-control-allow-origin": "*", "cache-control": "public, max-age=86400" } });
    }
    if (path === "/test-pay") {
      return new Response(TEST_PAY_HTML, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
    }

    if (path === "/" || path === "/api" || path === "/api/health") {
      return json({
        service: "groundmemo",
        description:
          "Token due-diligence memo API for AI agents: Solana tokens and Base tokens. Free tier: risk score, top red flags, basic fields, source trace. Paid full memo via x402 (US$0.05, Base USDC).",
        usage: {
          free_memo: "GET /api/memo/<solana_mint>",
          also: "GET /memo?mint=<solana_mint>",
          paid_full_memo: "GET /api/memo/full/<solana_mint> (x402 v2; unpaid call returns 402 + PAYMENT-REQUIRED)",
          discovery: "GET /openapi.json, GET /.well-known/x402, GET /llms.txt, GET /.well-known/agent-registration.json", builder_code: BUILDER_CODE,
          mcp: "POST /mcp (JSON-RPC: initialize, tools/list, tools/call; free Solana/Base memo tools)",
          example_mint_usdc: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
          base_free_memo: "GET /api/base/memo/<base_token_contract>",
          base_paid_full_memo: "GET /api/base/memo/full/<base_token_contract> (x402 v2; unpaid returns 402)",
          example_base_usdc: X402_ASSET,
        },
        paid_full_memo: paidInfo(),
        data_sources: ["rugcheck (solana)", "dexscreener", "goplus", "base_rpc (base)"],
        base_paid_full_memo: basePaidInfo(),
        disclaimer: DISCLAIMER,
      });
    }


    // Base token memo (分店 1)
    const bf = path.match(/^\/api\/base\/memo\/full\/(0x[0-9a-fA-F]{40})$/);
    const bq = (path === "/api/base/memo/full") ? url.searchParams.get("address") : null;
    if (bf || bq !== null) {
      const a = bf ? bf[1] : bq;
      if (!EVM_RE.test(a || ""))
        return json({ error: "invalid_address", message: "Expected a Base token contract address (0x + 40 hex chars)." }, 400, NO_STORE);
      return paidMemo(request, env || {}, a, "base");
    }
    const bm = path.match(/^\/api\/base\/memo\/(0x[0-9a-fA-F]{40})$/);
    const bmq = (path === "/api/base/memo") ? url.searchParams.get("address") : null;
    if (bm || bmq !== null) {
      const a = bm ? bm[1] : bmq;
      if (!EVM_RE.test(a || ""))
        return json({ error: "invalid_address", message: "Expected a Base token contract address (0x + 40 hex chars)." }, 400);
      const data = await baseMemoData(a);
      if (data.error)
        return json({ error: "all_sources_unavailable", contract: a, sources: data.sources, message: "All data sources failed. Try again later; no fee was charged.", disclaimer: DISCLAIMER }, 502);
      return json(data.free);
    }

    // Paid full memo (Solana)
    let mint = null;
    const mf = path.match(/^\/(?:api\/)?memo\/full\/([1-9A-HJ-NP-Za-km-z]{32,44})$/);
    if (mf) mint = mf[1];
    else if (path === "/api/memo/full" || path === "/memo/full") mint = url.searchParams.get("mint");
    if (mint !== null) {
      if (!MINT_RE.test(mint || ""))
        return json({ error: "invalid_mint", message: "Expected a Solana mint address (base58, 32-44 chars)." }, 400, NO_STORE);
      return paidMemo(request, env || {}, mint);
    }

    // Free memo
    const m = path.match(/^\/(?:api\/)?memo\/([1-9A-HJ-NP-Za-km-z]{32,44})$/);
    if (m) mint = m[1];
    else if (path === "/memo" || path === "/api/memo") mint = url.searchParams.get("mint");
    if (mint !== null) {
      if (!MINT_RE.test(mint))
        return json({ error: "invalid_mint", message: "Expected a Solana mint address (base58, 32-44 chars)." }, 400);
      const data = await memoData(mint);
      if (data.error)
        return json(
          { error: "all_sources_unavailable", mint, sources: data.sources, message: "All data sources failed or returned no data. Try again later; no fee was charged.", disclaimer: DISCLAIMER },
          502
        );
      return json(data.free);
    }

    return json({ error: "not_found", usage: "GET /api/memo/<solana_mint> or /api/base/memo/<contract> (free); /api/memo/full/<mint> or /api/base/memo/full/<contract> (x402 paid)" }, 404);
  },
};
