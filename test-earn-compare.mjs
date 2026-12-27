import worker from "/home/hatch/workspace/groundmemo-build/worker/worker.js";
const ctx = { waitUntil() {} };
async function call(path, headers = {}, method = "GET", body) {
  const r = await worker.fetch(new Request("https://x" + path, { headers, method, body }), {}, ctx);
  const t = await r.text(); let b; try { b = JSON.parse(t); } catch { b = t; }
  return { s: r.status, b, h: r.headers };
}
let fails = 0; const ok = (n, c) => { console.log(c ? "PASS" : "FAIL", n); if (!c) fails++; };

let r = await call("/api/status");
ok("status 0.22.2 shops31 tools36", r.s === 200 && r.b.version === "0.22.2" && r.b.shops === 31 && r.b.mcp_tools === 36);
ok("status pilot includes earn_compare", JSON.stringify(r.b.rails).includes("earn_compare"));

r = await call("/api/earn/compare/check?asset=USDC&amount_usd=10000&chain=base");
console.log("free base", r.s, r.b.verdict, r.b.compared_pools, JSON.stringify(r.b.top_platform), JSON.stringify((r.b.ranking||[]).slice(0,3).map(x=>[x.platform,x.apy_pct,x.apy_mean_30d_pct,x.tvl_usd,x.score])));
ok("free 200 verdict", r.s === 200 && ["compare_ok","caution_thin","no_clear_winner","no_pools_found"].includes(r.b.verdict));
ok("free ranking nonempty multi-platform", (r.b.ranking||[]).length >= 3 && new Set(r.b.ranking.map(x=>x.platform)).size >= 3);
ok("ranking sorted by score desc", r.b.ranking.every((x,i,a)=>i===0 || (a[i-1].score??-1) >= (x.score??-1)));
ok("next_action lifi route, no fee on comparison", ["route_unavailable_no_key","route_available_in_full","route_unavailable_no_vault","route_unavailable_lifi_error"].includes(r.b.next_action?.status) && r.b.next_action?.referral_fee?.charged_now === false && r.b.deposit_route?.integrator_fee_bps === 10);
ok("utilization unknown not guessed", r.b.ranking.every(x=>x.utilization===null));
ok("paid info 0.01", r.b.paid_full_check?.price_usd === "0.01" || r.b.paid_price_usd === 0.01);

r = await call("/api/earn/compare/check?asset=USDC&amount_usd=10000&chain=solana");
console.log("free solana", r.s, r.b.verdict, JSON.stringify(r.b.top_platform));
ok("solana ranking", r.s === 200 && (r.b.ranking||[]).length >= 2);

r = await call("/api/earn/compare/check?chain=nope");
ok("bad chain 400", r.s === 400);
r = await call("/api/earn/compare/check?amount_usd=-5");
ok("bad amount 400", r.s === 400);

// unpaid 402: five EVM rails locally (Solana needs live feePayer), all 10000
r = await call("/api/earn/compare/check/full?asset=USDC&amount_usd=10000&chain=base");
const nets = (r.b.accepts || []).map(a => a.network);
console.log("402 nets", nets.join(","), (r.b.accepts || []).map(a => a.amount).join(","));
ok("402 five EVM rails local", r.s === 402 && nets.length === 5);
ok("402 all 10000", (r.b.accepts || []).every(a => a.amount === "10000"));
ok("402 builder code", r.b.extensions?.["builder-code"]?.info?.a === "bc_avoov9dz");
ok("402 world payTo reserved", r.b.accepts.find(a => a.network === "eip155:480")?.payTo === "0x8bfe4647304e9564c48f4457e5082275f200042f");
r = await call("/api/earn/compare/check/full");
ok("bare paid path 402", r.s === 402);

// fake signature no settle
const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64");
const pay = { x402Version: 2, accepted: { scheme: "exact", network: "eip155:8453", amount: "10000", asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", payTo: "0xc97785f7eeabaffde32436842ad4824cb4141f8b", maxTimeoutSeconds: 300, extra: { name: "USD Coin", version: "2" } }, payload: { signature: "0x" + "00".repeat(65), authorization: { from: "0x1111111111111111111111111111111111111111", to: "0xc97785f7eeabaffde32436842ad4824cb4141f8b", value: "10000", validAfter: "0", validBefore: "9999999999", nonce: "0x" + "33".repeat(32) } } };
r = await call("/api/earn/compare/check/full?asset=USDC&amount_usd=10000&chain=base", { "PAYMENT-SIGNATURE": b64(pay) });
ok("fake sig no settle", (r.s === 402 || r.s === 502) && !r.b.payment);

// existing unchanged
r = await call("/api/prediction/workflow/check/full?q=bitcoin&amount_usd=100");
ok("workflow 402 15000", r.s === 402 && (r.b.accepts||[]).every(a=>a.amount==="15000"));
r = await call("/api/prediction/monitor/check/full?q=bitcoin&entry_price=0.5&position_usd=100");
ok("monitor 402 5000", r.s === 402 && (r.b.accepts||[]).every(a=>a.amount==="5000"));
r = await call("/api/earn/check/full?asset=USDC");
ok("legacy earn 402 10000 base only", r.s === 402 && (r.b.accepts||[]).length === 1 && r.b.accepts[0].amount === "10000");
ok("legacy earn description folded", JSON.stringify(r.b).includes("Legacy"));

// discovery
r = await call("/llms.txt");
ok("llms core earn compare", typeof r.b === "string" && r.b.includes("/api/earn/compare/check") && r.b.includes("never by referral fee"));
r = await call("/openapi.json");
ok("openapi earn compare paths", !!r.b.paths?.["/api/earn/compare/check"] && !!r.b.paths?.["/api/earn/compare/check/full"]);

// MCP
async function mcp(method, params) {
  return call("/mcp", { "content-type": "application/json" }, "POST", JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }));
}
r = await mcp("tools/list", {});
const tools = r.b.result?.tools || [];
console.log("mcp tools", tools.length);
ok("mcp 36 tools incl earn compare", tools.length === 36 && tools.some(t=>t.name==="groundmemo_earn_compare_check"));
r = await mcp("tools/call", { name: "groundmemo_earn_compare_check", arguments: { asset: "USDC", amount_usd: "10000", chain: "base" } });
ok("mcp free earn compare", !r.b.result?.isError && JSON.stringify(r.b.result).includes("earn_compare"));
r = await mcp("tools/call", { name: "groundmemo_full_check", arguments: { kind: "earn_compare", params: { asset: "USDC", amount_usd: "10000", chain: "base" } } });
console.log("mcp paid", r.b.result?.isError, JSON.stringify(r.b.result?.structuredContent || {}).slice(0,160));
ok("mcp paid earn_compare challenge 10000", r.b.result?.isError === true && JSON.stringify(r.b.result).includes("10000"));

console.log(fails ? fails + " FAILS" : "ALL PASS");
process.exit(fails ? 1 : 0);
