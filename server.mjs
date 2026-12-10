import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 8787);
const API_KEY = process.env.COINGECKO_API_KEY || "";
const CG_BASE = "https://pro-api.coingecko.com/api/v3";

function send(res, status, body, type = "application/json") {
  const data = typeof body === "string" ? body : JSON.stringify(body, null, 2);
  res.writeHead(status, {
    "Content-Type": type,
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(data);
}

async function cg(pathname) {
  if (!API_KEY) {
    const err = new Error("COINGECKO_API_KEY missing in .env");
    err.status = 503;
    throw err;
  }
  const url = `${CG_BASE}${pathname}`;
  const r = await fetch(url, {
    headers: { "x-cg-pro-api-key": API_KEY, Accept: "application/json" },
  });
  const text = await r.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  if (!r.ok) {
    const err = new Error(json?.error || json?.status?.error_message || text || r.statusText);
    err.status = r.status;
    err.payload = json;
    throw err;
  }
  return { url, data: json };
}

function field(source, pathLabel, value) {
  return { value: value ?? null, source, path: pathLabel };
}

function authoritySet(v) {
  if (v === null || v === undefined) return false;
  if (typeof v === "boolean") return v;
  const s = String(v).trim().toLowerCase();
  return !["", "no", "none", "false", "0", "null", "undefined", "n/a"].includes(s);
}

function num(v) {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : v;
}

async function buildMemo(mint, wallet) {
  const address = mint.trim();
  const sources = [];

  const priceCall = await cg(
    `/onchain/simple/networks/solana/token_price/${encodeURIComponent(address)}?include_24hr_price_change=true&include_24hr_vol=true&include_market_cap=true`
  );
  sources.push({ endpoint: priceCall.url, role: "price" });

  const infoCall = await cg(
    `/onchain/networks/solana/tokens/${encodeURIComponent(address)}/info`
  );
  sources.push({ endpoint: infoCall.url, role: "token_info" });

  let pools = null;
  try {
    const poolsCall = await cg(
      `/onchain/networks/solana/tokens/${encodeURIComponent(address)}/pools?page=1`
    );
    pools = poolsCall.data;
    sources.push({ endpoint: poolsCall.url, role: "pools" });
  } catch (e) {
    pools = { error: String(e.message || e) };
  }

  const priceAttrs = priceCall.data?.data?.attributes || priceCall.data?.attributes || {};
  const tokenPrices = priceAttrs.token_prices || {};
  const changes = priceAttrs.h24_price_change_percentage || {};
  const vols = priceAttrs.h24_volume_usd || {};
  const mcaps = priceAttrs.market_cap_usd || {};
  // fallback for older/flat shapes
  const priceVal = tokenPrices[address] ?? priceAttrs.price_usd ?? priceAttrs.usd ?? null;
  const changeVal = changes[address] ?? priceAttrs.h24_price_change_percentage ?? null;
  const volVal = vols[address] ?? priceAttrs.h24_volume_usd ?? null;
  const mcapVal = mcaps[address] ?? priceAttrs.market_cap_usd ?? null;

  const infoAttrs = infoCall.data?.data?.attributes || infoCall.data?.attributes || infoCall.data || {};
  const topPool = pools?.data?.[0]?.attributes || null;

  const memo = {
    product: "GroundMemo",
    title: "GroundMemo - Solana Token Due-Diligence Memo",
    generatedAt: new Date().toISOString(),
    network: "solana",
    mint: address,
    request: {
      wallet: wallet || null,
      note: "Wallet pubkey is a caller label only; no custody, no trading.",
    },
    facts: {
      name: field(infoCall.url, "data.attributes.name", infoAttrs?.name || infoAttrs?.symbol || null),
      symbol: field(infoCall.url, "data.attributes.symbol", infoAttrs?.symbol || null),
      priceUsd: field(priceCall.url, "data.attributes.token_prices[address]", num(priceVal)),
      change24hPct: field(priceCall.url, "data.attributes.h24_price_change_percentage[address]", num(changeVal)),
      volume24hUsd: field(priceCall.url, "data.attributes.h24_volume_usd[address]", num(volVal)),
      marketCapUsd: field(priceCall.url, "data.attributes.market_cap_usd[address]", num(mcapVal)),
      mintAuthority: field(infoCall.url, "data.attributes.mint_authority", infoAttrs?.mint_authority ?? infoAttrs?.mintAuthority ?? null),
      freezeAuthority: field(infoCall.url, "data.attributes.freeze_authority", infoAttrs?.freeze_authority ?? infoAttrs?.freezeAuthority ?? null),
      holders: field(infoCall.url, "data.attributes.holders.count", infoAttrs?.holders?.count ?? infoAttrs?.holder_count ?? null),
      gtScore: field(infoCall.url, "data.attributes.gt_score", num(infoAttrs?.gt_score ?? infoAttrs?.gtScore ?? null)),
      topPoolLiquidityUsd: field(
        pools?.data ? `${CG_BASE}/onchain/networks/solana/tokens/${encodeURIComponent(address)}/pools?page=1` : "n/a",
        "data[0].attributes.reserve_in_usd",
        num(topPool?.reserve_in_usd ?? null)
      ),
      topPoolName: field(
        pools?.data ? `${CG_BASE}/onchain/networks/solana/tokens/${encodeURIComponent(address)}/pools?page=1` : "n/a",
        "data[0].attributes.name",
        topPool?.name ?? null
      ),
    },
    verdictHints: [],
    attribution: "Data provided by CoinGecko (https://www.coingecko.com/en/api/)",
    sources,
  };

  const mintSet = authoritySet(memo.facts.mintAuthority.value);
  const freezeSet = authoritySet(memo.facts.freezeAuthority.value);
  if (mintSet) {
    memo.verdictHints.push("Mint authority is set: token supply can still be minted.");
  } else {
    memo.verdictHints.push("Mint authority not set (or disabled): supply minting risk not flagged by API.");
  }
  if (freezeSet) {
    memo.verdictHints.push("Freeze authority is set: transfers can be frozen.");
  } else {
    memo.verdictHints.push("Freeze authority not set (or disabled): transfer-freeze risk not flagged by API.");
  }
  const gt = Number(memo.facts.gtScore.value);
  if (Number.isFinite(gt) && gt < 50) {
    memo.verdictHints.push(`GT score is low (${gt}): treat with extra caution.`);
  } else if (Number.isFinite(gt)) {
    memo.verdictHints.push(`GT score: ${gt} (context signal, not a safety guarantee).`);
  }
  if (memo.facts.topPoolLiquidityUsd.value != null && Number(memo.facts.topPoolLiquidityUsd.value) < 10000) {
    memo.verdictHints.push("Top pool liquidity is under $10k: slippage/exit risk can be high.");
  }

  return memo;
}

const publicHtml = fs.readFileSync(path.join(__dirname, "public", "index.html"), "utf8");

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    return send(res, 204, "");
  }

  const url = new URL(req.url || "/", `http://localhost:${PORT}`);

  if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
    return send(res, 200, publicHtml, "text/html; charset=utf-8");
  }

  if (req.method === "GET" && url.pathname === "/api/health") {
    return send(res, 200, {
      ok: true,
      hasKey: Boolean(API_KEY),
      product: "GroundMemo",
    });
  }

  if (req.method === "GET" && url.pathname === "/api/memo") {
    const mint = url.searchParams.get("mint") || "";
    const wallet = url.searchParams.get("wallet") || "";
    if (!mint) return send(res, 400, { error: "mint query required" });
    try {
      const memo = await buildMemo(mint, wallet);
      return send(res, 200, memo);
    } catch (e) {
      return send(res, e.status || 500, {
        error: String(e.message || e),
        detail: e.payload || null,
      });
    }
  }

  send(res, 404, { error: "not found" });
});

server.listen(PORT, () => {
  console.log(`GroundMemo on http://localhost:${PORT}`);
  console.log(API_KEY ? "CoinGecko key loaded" : "Waiting for COINGECKO_API_KEY in .env");
});
