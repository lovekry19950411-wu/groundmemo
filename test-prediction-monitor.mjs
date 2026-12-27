import worker from "/home/hatch/workspace/groundmemo-build/worker/worker.js";
const ctx = { waitUntil() {} };
async function call(path, headers = {}, method = "GET", body) {
  const r = await worker.fetch(new Request("https://x" + path, { headers, method, body }), {}, ctx);
  const t = await r.text(); let b; try { b = JSON.parse(t); } catch { b = t; }
  return { s: r.status, b, h: r.headers };
}
let fails = 0; const ok = (n, c) => { console.log(c ? "PASS" : "FAIL", n); if (!c) fails++; };

let r = await call("/api/status");
ok("status 0.20.0 shops30 tools35", r.s === 200 && r.b.version === "0.20.0" && r.b.shops === 30 && r.b.mcp_tools === 35);

// free preview live market
r = await call("/api/prediction/monitor/check?q=bitcoin&entry_price=0.5&position_usd=100");
console.log("free", r.s, r.b.verdict, r.b.slug, JSON.stringify(r.b.position), JSON.stringify(r.b.exit), "degraded", r.b.degraded_sections);
ok("free 200 verdict enum", r.s === 200 && ["hold", "trim", "exit_thin", "exit_move"].includes(r.b.verdict));
ok("free position unrealized present", r.b.position && r.b.position.entry_price === 0.5 && typeof r.b.position.unrealized_pct === "number");
ok("free next_action routes to workflow or bridge", ["run_workflow_before_new_position", "bridge_exit_proceeds"].includes(r.b.next_action?.action));
ok("free paid info 0.005", r.b.paid_full_check?.price_usd === "0.005" || r.b.paid_price_usd === 0.005);

// no entry price -> unknown not guessed
r = await call("/api/prediction/monitor/check?q=bitcoin&position_usd=100");
ok("no entry -> unrealized null + flag", r.s === 200 && r.b.position.unrealized_pct === null && JSON.stringify(r.b).includes("entry_price_unknown"));

// unpaid 402 six rails 5000
r = await call("/api/prediction/monitor/check/full?q=bitcoin&entry_price=0.5&position_usd=100");
const nets = (r.b.accepts || []).map(a => a.network);
console.log("402 nets", nets.join(","), (r.b.accepts || []).map(a => a.amount).join(","));
ok("402 five EVM rails local (Solana needs live feePayer)", r.s === 402 && nets.length === 5);
ok("402 all 5000", (r.b.accepts || []).every(a => a.amount === "5000"));
ok("402 base first + builder code", nets[0] === "eip155:8453" && r.b.extensions?.["builder-code"]?.info?.a === "bc_avoov9dz");
ok("402 world payTo reserved", r.b.accepts.find(a => a.network === "eip155:480")?.payTo === "0x8bfe4647304e9564c48f4457e5082275f200042f");

// fake signature rejected, no settle (local no CDP creds -> 502 facilitator stage or 402)
const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64");
const pay = { x402Version: 2, accepted: { scheme: "exact", network: "eip155:8453", amount: "5000", asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", payTo: "0xc97785f7eeabaffde32436842ad4824cb4141f8b", maxTimeoutSeconds: 300, extra: { name: "USD Coin", version: "2" } }, payload: { signature: "0x" + "00".repeat(65), authorization: { from: "0x1111111111111111111111111111111111111111", to: "0xc97785f7eeabaffde32436842ad4824cb4141f8b", value: "5000", validAfter: "0", validBefore: "9999999999", nonce: "0x" + "22".repeat(32) } } };
r = await call("/api/prediction/monitor/check/full?q=bitcoin&entry_price=0.5&position_usd=100", { "PAYMENT-SIGNATURE": b64(pay) });
ok("fake sig no settle (402/502, no receipt)", (r.s === 402 || r.s === 502) && !r.b.payment);
const badAmt = structuredClone(pay); badAmt.accepted.amount = "2000"; badAmt.payload.authorization.value = "2000";
r = await call("/api/prediction/monitor/check/full?q=bitcoin&entry_price=0.5&position_usd=100", { "PAYMENT-SIGNATURE": b64(badAmt) });
ok("wrong amount 402", r.s === 402);

// bad input / not found
r = await call("/api/prediction/monitor/check?q=bitcoin&entry_price=2");
ok("entry_price percent ok or 400 sane", r.s === 200 || r.s === 400);
r = await call("/api/prediction/monitor/check?q=bitcoin&entry_price=0");
ok("entry_price 0 -> 400", r.s === 400);
r = await call("/api/prediction/monitor/check?slug=no-such-market-xyz-123&entry_price=0.5");
ok("unknown slug 404", r.s === 404);
r = await call("/api/prediction/monitor/check?q=bitcoin&funds_chain=base");
ok("partial funding 400", r.s === 400);

// existing unchanged
r = await call("/api/prediction/workflow/check/full?q=bitcoin&amount_usd=100&probability=0.6&bankroll_usd=1000");
ok("workflow 402 five EVM rails local 15000", r.s === 402 && r.b.accepts.length === 5 && r.b.accepts.every(a => a.amount === "15000"));
r = await call("/api/prediction/check/full?q=bitcoin");
ok("prediction 402 2000", r.s === 402 && r.b.accepts.every(a => a.amount === "2000"));
r = await call("/api/watchlist/check/full?tokens=0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913");
ok("watchlist legacy still live 402 base only 10000", r.s === 402 && r.b.accepts.length === 1 && r.b.accepts[0].amount === "10000");

// discovery
r = await call("/llms.txt");
ok("llms core monitor + legacy fold", String(r.b).includes("monitor/exit branch") && String(r.b).includes("folded into /api/prediction/monitor/check"));
r = await call("/openapi.json");
ok("openapi monitor paths", JSON.stringify(r.b).includes("/api/prediction/monitor/check/full") && JSON.stringify(r.b).includes("prediction_monitor"));
r = await call("/.well-known/x402");
ok("wellknown monitor resource", JSON.stringify(r.b).includes("prediction/monitor/check/full"));

// MCP tools/list + free call + paid challenge
async function mcp(method, params) {
  const res = await worker.fetch(new Request("https://x/mcp", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) }), {}, ctx);
  return res.json();
}
let m = await mcp("tools/list", {});
const tools = m.result?.tools || [];
ok("mcp 35 tools incl monitor", tools.length === 35 && tools.some(t => t.name === "groundmemo_prediction_monitor_check"));
m = await mcp("tools/call", { name: "groundmemo_prediction_monitor_check", arguments: { q: "bitcoin", entry_price: "0.5", position_usd: "100" } });
console.log("mcp free isError", m.result?.isError);
ok("mcp free monitor ok", !m.result?.isError);
m = await mcp("tools/call", { name: "groundmemo_full_check", arguments: { kind: "prediction_monitor", params: { q: "bitcoin", entry_price: "0.5", position_usd: "100" } } });
console.log("mcp paid isError", m.result?.isError, JSON.stringify(m.result?.structuredContent || {}).slice(0, 200));
ok("mcp paid monitor challenge", m.result?.isError === true && JSON.stringify(m.result).includes("5000"));

console.log(fails ? fails + " FAILS" : "ALL PASS");
process.exit(fails ? 1 : 0);
