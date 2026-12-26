import worker from "/home/hatch/workspace/groundmemo-build/worker/worker.js";
const ctx = { waitUntil() {} };
async function call(path, opts = {}) {
  const r = await worker.fetch(new Request("https://x" + path, opts), {}, ctx);
  const t = await r.text(); let b = null; try { b = JSON.parse(t); } catch {}
  return { s: r.status, b, t };
}
let fails = 0; const ok = (n, c, e = "") => { console.log(c ? "PASS" : "FAIL", n, e); if (!c) fails++; };
const PAY = "0xc97785f7eeabaffde32436842ad4824cb4141f8b";
const SOL = "9EsvfmCkDDq3XYbx7D4oxmRDiM7UcH8qkJgnYRUQe2e3";

// live Relay quotes both directions, $10, app fee 10bps = $0.01 expected
let r = await call(`/api/bridge/quote?from=base&to=solana&amount_usd=10&sender=${PAY}&recipient=${SOL}`);
ok("bridge base->sol 200", r.s === 200, r.s + " " + (r.b?.error || ""));
ok("bridge out sane", r.b?.amount_out_usd > 9.9 && r.b.amount_out_usd < 10, r.b?.amount_out_usd);
ok("bridge app fee 0.01", Math.abs((r.b?.fees?.groundmemo_app_fee?.amount_usd || 0) - 0.01) < 0.001, r.b?.fees?.groundmemo_app_fee?.amount_usd);
ok("bridge steps+request", Array.isArray(r.b?.steps) && r.b.steps.length >= 1 && /^0x[0-9a-f]{64}$/.test(r.b.request_id || ""), r.b?.request_id);
const rid = r.b?.request_id;
r = await call(`/api/bridge/quote?from=solana&to=base&amount_usd=10&sender=${SOL}&recipient=${PAY}`);
ok("bridge sol->base 200", r.s === 200 && r.b?.amount_out_usd > 9.9, r.s + " " + r.b?.amount_out_usd);
ok("bridge sol app fee", Math.abs((r.b?.fees?.groundmemo_app_fee?.amount_usd || 0) - 0.01) < 0.001, r.b?.fees?.groundmemo_app_fee?.amount_usd);
// small amount warning
r = await call(`/api/bridge/quote?from=base&to=solana&amount_usd=1&sender=${PAY}&recipient=${SOL}`);
ok("bridge small warns", r.s === 200 && (r.b.warnings || []).some(w => w.includes("below_recommended")), JSON.stringify(r.b?.warnings));
// invalid inputs
ok("bridge same chain 400", (await call(`/api/bridge/quote?from=base&to=base&amount_usd=10&sender=${PAY}&recipient=${PAY}`)).s === 400);
ok("bridge wrong-chain addr 400", (await call(`/api/bridge/quote?from=base&to=solana&amount_usd=10&sender=${SOL}&recipient=${SOL}`)).s === 400);
ok("bridge tiny amount 400", (await call(`/api/bridge/quote?from=base&to=solana&amount_usd=0.002&sender=${PAY}&recipient=${SOL}`)).s === 400);
// status of unexecuted quote = waiting; bad id 400
if (rid) { r = await call(`/api/bridge/status?request_id=${rid}`); ok("bridge status waiting", r.s === 200 && r.b.status === "waiting", r.b?.status); }
ok("bridge status bad id 400", (await call(`/api/bridge/status?request_id=nope`)).s === 400);
// gmemo check solana: honest not issued
r = await call(`/api/gmemo/check?address=${SOL}`);
ok("gmemo sol 200 not issued", r.s === 200 && r.b.chain === "solana" && r.b.mint === null && /not_issued/.test(r.b.status), r.b?.status?.slice(0, 40));
ok("gmemo bad addr 400", (await call(`/api/gmemo/check?address=xyz`)).s === 400);
// MCP tools list = 33 incl bridge; call bridge_status via MCP
r = await call("/mcp", { method: "POST", headers: { "content-type": "application/json" },
  body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }) });
const tools = r.b?.result?.tools || [];
ok("mcp 33 tools", tools.length === 33, tools.length);
ok("mcp bridge tools", tools.some(t => t.name === "groundmemo_bridge_quote") && tools.some(t => t.name === "groundmemo_bridge_status"));
if (rid) {
  r = await call("/mcp", { method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "groundmemo_bridge_status", arguments: { request_id: rid } } }) });
  ok("mcp bridge_status call", JSON.stringify(r.b).includes("waiting"), JSON.stringify(r.b).slice(0, 120));
}
// status + openapi + llms sync
r = await call("/api/status");
ok("status 0.16.2/33/bridge", r.b.version === "0.16.2" && r.b.mcp_tools === 33 && r.b.rails?.bridge?.app_fee_bps === 10, r.b.version);
r = await call("/openapi.json");
ok("openapi bridge paths", !!r.b.paths?.["/api/bridge/quote"] && !!r.b.paths?.["/api/bridge/status"] && r.b.info.version === "0.16.2");
r = await call("/llms.txt");
ok("llms bridge+sol gmemo", r.t.includes("/api/bridge/quote") && r.t.includes("SPL GMEMO is NOT issued yet"));
// regression: prediction unpaid 402, gas single rail, fake sig no settle
r = await call("/api/prediction/check/full?q=bitcoin");
ok("prediction 402", r.s === 402 && r.b.accepts?.[0]?.amount === "2000", r.s);
r = await call("/api/gas/check/full");
ok("gas 402 single", r.s === 402 && r.b.accepts.length === 1);
const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64");
const fake = { x402Version: 2, accepted: { scheme: "exact", network: "eip155:8453", amount: "2000", asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", payTo: PAY, maxTimeoutSeconds: 300, extra: { name: "USD Coin", version: "2" } }, payload: { signature: "0x" + "00".repeat(65), authorization: { from: "0x1111111111111111111111111111111111111111", to: PAY, value: "2000", validAfter: "0", validBefore: "9999999999", nonce: "0x" + "11".repeat(32) } } };
r = await call("/api/prediction/check/full?q=bitcoin", { headers: { "PAYMENT-SIGNATURE": b64(fake) } });
ok("fake sig no settle", r.s !== 200 && !r.b?.markets, r.s);
console.log(fails ? ("FAILURES " + fails) : "ALL PASS");
process.exit(fails ? 1 : 0);
