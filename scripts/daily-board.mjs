#!/usr/bin/env node
// GroundMemo daily board: prediction odds movers + CDP Bazaar index check +
// free-endpoint health check for all 29 shops. Zero dependencies (Node >= 18).
// Writes docs/daily.json, docs/daily/index.html and docs/feed.xml.
// Only free endpoints are called, sequentially with spacing. Paid endpoints
// stay on the main store; this script never pays and never signs.
// Exit code is non-zero (and nothing is written) when the core board cannot
// be built, so the workflow never commits junk on failure.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const BASE = "https://groundmemo-muse.lovekry19950411.workers.dev";
const PAY_TO = "0xc97785f7eeabaffde32436842ad4824cb4141f8b";
const USDC = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
const WETH = "0x4200000000000000000000000000000000000006";
const GMEMO = "0xb200000000000000000000d4ed7f7c4ee59f9b7d";
const UA = "GroundMemo-DailyBoard/1.0 (+https://github.com/lovekry19950411-wu/groundmemo)";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function getJson(url, timeoutMs = 20000) {
  const t0 = Date.now();
  const res = await fetch(url, {
    headers: { "user-agent": UA, accept: "application/json" },
    signal: AbortSignal.timeout(timeoutMs),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* keep null */ }
  return { status: res.status, json, ms: Date.now() - t0 };
}

// ---------- 1. Daily prediction odds movers (free endpoints only) ----------
async function buildBoard() {
  const queries = ["", "bitcoin", "ethereum", "trump"];
  const slugs = new Map(); // slug -> {question, volume_24h_usd}
  for (const q of queries) {
    const url = q ? `${BASE}/api/prediction/check?q=${encodeURIComponent(q)}` : `${BASE}/api/prediction/check`;
    const { status, json } = await getJson(url);
    if (status === 200 && Array.isArray(json?.markets)) {
      for (const m of json.markets) {
        if (m.slug && !slugs.has(m.slug)) slugs.set(m.slug, { question: m.question, volume_24h_usd: m.volume_24h_usd ?? null });
      }
    }
    await sleep(500);
  }
  const picked = [...slugs.entries()].slice(0, 14);
  const board = [];
  for (const [slug] of picked) {
    const { status, json } = await getJson(`${BASE}/api/prediction/move/check?slug=${encodeURIComponent(slug)}`);
    if (status === 200 && json && typeof json.change_24h_pp === "number") {
      board.push({
        slug,
        question: json.question ?? slugs.get(slug)?.question ?? slug,
        outcome: json.outcome ?? null,
        current_price: json.current_price ?? null,
        implied_probability_pct: json.implied_probability_pct ?? null,
        change_24h_pp: json.change_24h_pp,
        direction_24h: json.direction_24h ?? null,
        movement_grade: json.movement_grade ?? null,
        volume_24h_usd: json.volume_24h_usd ?? slugs.get(slug)?.volume_24h_usd ?? null,
        liquidity_usd: json.liquidity_usd ?? null,
        end_date: json.end_date ?? null,
        polymarket_url: json.url ?? `https://polymarket.com/event/${slug}`,
        free_check: `${BASE}/api/prediction/move/check?slug=${slug}`,
        paid_full_check: `${BASE}/api/prediction/move/check/full?slug=${slug}`,
        paid_price_usd: 0.002,
      });
    }
    await sleep(500);
  }
  board.sort((a, b) => Math.abs(b.change_24h_pp) - Math.abs(a.change_24h_pp));
  return board;
}

// ---------- 2. CDP Bazaar merchant index check ----------
async function checkBazaar() {
  try {
    const url = `https://api.cdp.coinbase.com/platform/v2/x402/discovery/merchant?payTo=${PAY_TO}&limit=100`;
    const { status, json } = await getJson(url);
    if (status !== 200 || !json?.pagination) return { ok: false, status, total: null, error: "unexpected response" };
    return {
      ok: true,
      status,
      total: json.pagination.total,
      resources_returned: Array.isArray(json.resources) ? json.resources.length : null,
      pay_to: PAY_TO,
      source: "CDP x402 discovery merchant API",
    };
  } catch (e) {
    return { ok: false, status: null, total: null, error: String(e?.message || e) };
  }
}

// ---------- 3. Free-endpoint health check, all 29 shops ----------
function signPayload() {
  const payload = {
    types: {
      EIP712Domain: [
        { name: "name", type: "string" }, { name: "version", type: "string" },
        { name: "chainId", type: "uint256" }, { name: "verifyingContract", type: "address" },
      ],
      Permit: [
        { name: "owner", type: "address" }, { name: "spender", type: "address" },
        { name: "value", type: "uint256" }, { name: "nonce", type: "uint256" },
        { name: "deadline", type: "uint256" },
      ],
    },
    primaryType: "Permit",
    domain: { name: "USD Coin", version: "2", chainId: 8453, verifyingContract: USDC },
    message: { owner: PAY_TO, spender: USDC, value: "1000000", nonce: "0", deadline: "1893456000" },
  };
  return Buffer.from(JSON.stringify(payload)).toString("base64url");
}

async function latestBaseTxHash() {
  try {
    const res = await fetch("https://mainnet.base.org", {
      method: "POST",
      headers: { "user-agent": UA, "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_getBlockByNumber", params: ["latest", false] }),
      signal: AbortSignal.timeout(15000),
    });
    const j = await res.json();
    return j?.result?.transactions?.[0] ?? null;
  } catch {
    return null;
  }
}

async function checkHealth(board) {
  const slug = board[0]?.slug ?? "will-satoshi-move-any-bitcoin-in-2026";
  const txHash = await latestBaseTxHash();
  const balanceOf = "0x70a08231" + PAY_TO.slice(2).toLowerCase().padStart(64, "0");
  const shops = [
    ["solana_token_memo", `/api/memo/EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`],
    ["base_token_memo", `/api/base/memo/${USDC}`],
    ["x402_seller_check", `/api/seller/check?url=${encodeURIComponent(BASE + "/api/gas/check/full")}`],
    ["npm_package_check", `/api/package/check?ecosystem=npm&name=react`],
    ["base_earn_vault_check", `/api/earn/check?asset=USDC`],
    ["signature_explainer", `/api/sign/check?payload=${signPayload()}`],
    ["tx_simulation", `/api/simulate/check?to=${USDC}&data=${balanceOf}&from=${PAY_TO}`],
    ["allowance_check", `/api/allowance/check?owner=${PAY_TO}&spender=${USDC}`],
    ["portfolio_xray", `/api/portfolio/check?address=${PAY_TO}`],
    ["rebalance_drift", `/api/rebalance/check?holdings=USDC:600,WETH:400&targets=USDC:50,WETH:50`],
    ["spend_guardrail", `/api/guardrail/check?amount_usd=50&single_limit_usd=100&daily_limit_usd=200&daily_spent_usd=0`],
    ["quote_slippage", `/api/quote/check?token_in=${USDC}&token_out=${WETH}&amount_in=100`],
    ["post_trade_verification", txHash ? `/api/tx/check?hash=${txHash}` : null],
    ["momentum_overheating", `/api/momentum/check?token=${WETH}`],
    ["dca_plan", `/api/dca/check?amount_usd=1200&periods=12&interval_days=7`],
    ["morning_briefing", `/api/briefing/check?address=${PAY_TO}`],
    ["watchlist_snapshot", `/api/watchlist/check?tokens=${USDC},${WETH}`],
    ["contract_check", `/api/contract/check?address=${USDC}`],
    ["counterparty_check", `/api/counterparty/check?address=${PAY_TO}`],
    ["rewards_scan", `/api/rewards/check?address=${PAY_TO}`],
    ["bundle_check", `/api/bundle/check?address=${PAY_TO}`],
    ["gas_check", `/api/gas/check?gas_units=150000`],
    ["live_token_price", `/api/price/check?token=ETH`],
    ["weather", `/api/weather/check?city=Taipei`],
    ["prediction_odds", `/api/prediction/check?q=bitcoin`],
    ["prediction_odds_movement", `/api/prediction/move/check?slug=${encodeURIComponent(slug)}`],
    ["prediction_liquidity_slippage", `/api/prediction/liquidity/check?slug=${encodeURIComponent(slug)}&amount_usd=100`],
    ["prediction_size_guardrail", `/api/prediction/size/check?probability=0.6&price=0.5&bankroll_usd=1000&max_loss_pct=2`],
    ["beginner_grant_helper", `/api/grant/check?admin=${PAY_TO}&token=${GMEMO}&agent=${PAY_TO}`],
  ];
  const results = [];
  for (const [shop, path] of shops) {
    if (!path) {
      results.push({ shop, path: null, status: null, ok: false, ms: null, note: "skipped: no sample tx hash from Base RPC" });
      continue;
    }
    try {
      const { status, ms } = await getJson(BASE + path);
      results.push({ shop, path, status, ok: status === 200, ms });
    } catch (e) {
      results.push({ shop, path, status: null, ok: false, ms: null, note: String(e?.message || e) });
    }
    await sleep(500);
  }
  return results;
}

// ---------- Render ----------
function renderHtml(data) {
  const rows = data.board.map((b, i) => {
    const sign = b.change_24h_pp > 0 ? "+" : "";
    return `<tr><td>${i + 1}</td><td><a href="${esc(b.polymarket_url)}">${esc(b.question)}</a><br><small>${esc(b.outcome ?? "")} · ends ${esc((b.end_date ?? "").slice(0, 10))}</small></td><td>${b.implied_probability_pct ?? "—"}%</td><td>${sign}${b.change_24h_pp} pp</td><td>${esc(b.movement_grade ?? "")}</td><td>$${Math.round(b.volume_24h_usd ?? 0).toLocaleString("en-US")}</td><td><a href="${esc(b.free_check)}">free check</a> · <a href="${esc(b.paid_full_check)}">full US$0.002</a></td></tr>`;
  }).join("\n");
  const healthOk = data.health.filter((h) => h.ok).length;
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>GroundMemo Daily Prediction Odds Movers</title>
<meta name="description" content="Daily Polymarket odds-movement board generated from GroundMemo free checks. Market prices, not advice.">
<style>body{font-family:system-ui,sans-serif;max-width:960px;margin:2rem auto;padding:0 1rem;line-height:1.5}table{border-collapse:collapse;width:100%}th,td{border-bottom:1px solid #ccc;padding:.5rem;text-align:left;vertical-align:top}small{color:#666}</style>
</head><body>
<h1>Daily Prediction Odds Movers</h1>
<p>Generated ${esc(data.generated_at)} from GroundMemo free odds-movement checks
(<a href="${BASE}/api/prediction/move/check">/api/prediction/move/check</a>).
Odds are Polymarket market prices (implied probabilities) — they move and can be wrong.
This is not investment advice and not a recommendation to bet.</p>
<p>CDP Bazaar indexed resources for GroundMemo payTo: <strong>${data.bazaar.total ?? "check failed"}</strong> ·
Free-endpoint health: <strong>${healthOk}/${data.health.length} shops OK</strong> ·
Machine-readable: <a href="../daily.json">daily.json</a> · <a href="../feed.xml">RSS</a> ·
<a href="../">GroundMemo storefront</a></p>
<table><thead><tr><th>#</th><th>Market</th><th>Implied prob.</th><th>24h move</th><th>Grade</th><th>24h volume</th><th>Check it</th></tr></thead>
<tbody>${rows}</tbody></table>
<p>Full movement detail (1h/6h/24h/7d, largest step, series summary) is US$0.002 per call
via x402 on the <a href="${BASE}/llms.txt">main store</a>; free previews need no API key.
Failed paid calls are not charged.</p>
</body></html>
`;
}

function renderRss(data) {
  const items = data.board.map((b) => {
    const sign = b.change_24h_pp > 0 ? "+" : "";
    return `<item><title>${esc(b.question)} — ${sign}${b.change_24h_pp} pp in 24h</title><link>${esc(b.free_check)}</link><guid isPermaLink="false">${esc(b.slug)}-${data.date}</guid><pubDate>${new Date(data.generated_at).toUTCString()}</pubDate><description>Implied probability ${b.implied_probability_pct}% (${esc(b.outcome ?? "")}), 24h move ${sign}${b.change_24h_pp} percentage points, grade ${esc(b.movement_grade ?? "")}, 24h volume $${Math.round(b.volume_24h_usd ?? 0)}. Market prices, not advice. Free check: ${esc(b.free_check)} · Full check US$0.002 via x402: ${esc(b.paid_full_check)}</description></item>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>GroundMemo Daily Prediction Odds Movers</title>
<link>https://lovekry19950411-wu.github.io/groundmemo/daily/</link>
<description>Daily Polymarket odds-movement board from GroundMemo free checks. Market prices, not advice.</description>
<lastBuildDate>${new Date(data.generated_at).toUTCString()}</lastBuildDate>
${items}
</channel></rss>
`;
}

async function main() {
  const board = await buildBoard();
  if (board.length < 3) {
    console.error(`board too small (${board.length}); refusing to write outputs`);
    process.exit(1);
  }
  const bazaar = await checkBazaar();
  const health = await checkHealth(board);
  const now = new Date();
  const data = {
    service: "groundmemo",
    board_name: "daily_prediction_odds_movers",
    generated_at: now.toISOString(),
    date: now.toISOString().slice(0, 10),
    source: "GroundMemo free prediction odds-movement checks (Polymarket data)",
    disclaimer: "Odds are market prices (implied probabilities); they move and can be wrong. Not investment advice or a recommendation to bet.",
    main_store: BASE,
    board,
    bazaar,
    health,
    health_ok: health.filter((h) => h.ok).length,
    health_total: health.length,
  };
  await mkdir(join(ROOT, "docs", "daily"), { recursive: true });
  await writeFile(join(ROOT, "docs", "daily.json"), JSON.stringify(data, null, 2) + "\n");
  await writeFile(join(ROOT, "docs", "daily", "index.html"), renderHtml(data));
  await writeFile(join(ROOT, "docs", "feed.xml"), renderRss(data));
  console.log(JSON.stringify({
    board_entries: board.length,
    top: board.slice(0, 5).map((b) => ({ slug: b.slug, change_24h_pp: b.change_24h_pp, implied_probability_pct: b.implied_probability_pct })),
    bazaar_total: bazaar.total,
    health_ok: data.health_ok,
    health_total: data.health_total,
    health_failures: health.filter((h) => !h.ok),
  }, null, 2));
}

main().catch((e) => { console.error(e); process.exit(1); });
