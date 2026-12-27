// Airdrop radar tests (2026-12-27): airdrop_check + /airdrop-radar page.
// Live free sources (DefiLlama protocols, airdrops.io RSS, public RPCs);
// no payment settled (fake signature must not settle).
import worker from "/home/hatch/workspace/groundmemo-build/worker/worker.js";
const ctx = { waitUntil() {} };
const meta = new Map();
const fakeEnv = { DB: { prepare(sql) {
  return { bind(...args) { return {
    async first() { const v = meta.get(args[0]); return v === undefined ? null : { value: v }; },
    async run() { meta.set(args[0], args[1]); return { success: true }; },
    async all() { return { results: [] }; },
  }; } };
} } };
async function call(path, headers = {}, method = "GET", body) {
  const r = await worker.fetch(new Request("https://x" + path, { headers, method, body }), fakeEnv, ctx);
  const t = await r.text(); let b; try { b = JSON.parse(t); } catch { b = t; }
  return { s: r.status, b, h: r.headers };
}
let fails = 0; const ok = (n, c) => { console.log(c ? "PASS" : "FAIL", n); if (!c) fails++; };

let r = await call("/api/status");
ok("status 0.24.0 shops33 tools38", r.s === 200 && r.b.version === "0.24.0" && r.b.shops === 33 && r.b.mcp_tools === 38);

r = await call("/api/airdrop/check?chain=base&limit=20");
console.log("free base", r.s, r.b.verdict, r.b.total_matching, (r.b.candidates || []).map(c => c.name).join(","));
ok("free 200 candidates", r.s === 200 && r.b.verdict === "candidates_found" && r.b.candidates.length === 5);
ok("free candidates on Base", r.b.candidates.every(c => c.chains.includes("Base")));
ok("free deadline null honest", r.b.candidates.every(c => c.deadline === null && c.eligibility === "unknown_no_public_api"));
ok("free guides present or degraded", Array.isArray(r.b.guides));
ok("free no ledger/wallet activity", !r.b.ledger && r.b.wallet_activity === null);
ok("free paid price 0.01", r.b.paid_price_usd === 0.01 || JSON.stringify(r.b).includes("0.01"));

r = await call("/api/airdrop/check?chain=solana&min_tvl_usd=100000000");
console.log("free solana big", r.s, r.b.total_matching, (r.b.candidates || []).map(c => c.name).join(","));
ok("solana filter", r.s === 200 && r.b.candidates.every(c => c.chains.includes("Solana") && c.tvl_usd >= 1e8));

r = await call("/api/airdrop/check?chain=ethereum");
ok("bad chain 400", r.s === 400);
r = await call("/api/airdrop/check?wallet=notanaddress");
ok("bad wallet 400", r.s === 400);
r = await call("/api/airdrop/check?limit=99");
ok("bad limit 400", r.s === 400);

// unpaid full -> 402 six rails 10000
r = await call("/api/airdrop/check/full?chain=base");
const pr = r.h.get("PAYMENT-REQUIRED");
let accepts = [];
try { accepts = JSON.parse(Buffer.from(pr, "base64").toString()).accepts || []; } catch {}
console.log("402 rails", r.s, accepts.map(a => a.network + ":" + a.amount).join(" "));
ok("402 five EVM rails 10000 (Solana rail needs online feePayer)", r.s === 402 && accepts.length === 5 && accepts.every(a => a.amount === "10000"));

// fake signature must not settle
r = await call("/api/airdrop/check/full?chain=base", { "PAYMENT-SIGNATURE": Buffer.from(JSON.stringify({ x402Version: 2, payload: { signature: "0x" + "11".repeat(65), authorization: {} } })).toString("base64") });
console.log("fake sig", r.s);
ok("fake signature not settled", r.s === 402);

// radar page
r = await call("/airdrop-radar");
ok("radar page 200 bilingual ledger", r.s === 200 && String(r.b).includes("空投雷達") && String(r.b).includes("localStorage"));

// MCP free tool + tools list count
r = await call("/mcp", { "content-type": "application/json" }, "POST",
  JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }));
const tools = r.b?.result?.tools || [];
console.log("mcp tools", tools.length);
ok("mcp 38 tools incl airdrop", tools.length === 38 && tools.some(t => t.name === "groundmemo_airdrop_check"));

r = await call("/mcp", { "content-type": "application/json" }, "POST",
  JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/call",
    params: { name: "groundmemo_airdrop_check", arguments: { chain: "base" } } }));
ok("mcp airdrop free call", JSON.stringify(r.b).includes("candidates_found"));

// regression: workflow + earn_compare free still answer
r = await call("/api/earn/compare/check?asset=USDC&amount_usd=10000&chain=base");
ok("earn_compare regression", r.s === 200);
r = await call("/llms.txt");
ok("llms includes airdrop", String(r.b).includes("airdrop-radar"));

console.log(fails ? fails + " FAILURES" : "ALL PASS");
process.exit(fails ? 1 : 0);
