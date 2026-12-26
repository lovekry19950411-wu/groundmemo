// Prediction one-stop workflow tests (2026-12-26, local only, no payment settles).
import worker from "/home/hatch/workspace/groundmemo-build/worker/worker.js";
const ctx = { waitUntil() {} };
async function call(path, headers = {}, method = "GET", body = null) {
  const r = await worker.fetch(new Request("https://x" + path, { headers, method, body }), {}, ctx);
  const t = await r.text(); let b = null; try { b = JSON.parse(t); } catch {}
  return { s: r.status, b, t, h: r.headers };
}
let fails = 0;
const ok = (name, cond, extra = "") => { console.log(cond ? "PASS" : "FAIL", name, extra); if (!cond) fails++; };

// bad input clarity
let r = await call("/api/prediction/workflow/check");
ok("missing market 400 + usage", r.s === 400 && /slug/.test(r.b.message + r.b.usage), r.s + " " + r.b.error);
r = await call("/api/prediction/workflow/check?q=bitcoin&bankroll_usd=-5");
ok("bad bankroll 400", r.s === 400 && r.b.error === "invalid_bankroll_usd", r.b.error);
r = await call("/api/prediction/workflow/check?slug=Bad_Slug!");
ok("bad slug 400", r.s === 400, r.b.error);

// free preview (live Polymarket sources; degraded still 200 with honest note)
const t0 = Date.now();
r = await call("/api/prediction/workflow/check?q=bitcoin&amount_usd=100&probability=0.6&bankroll_usd=1000&max_loss_pct=2");
const wall = Date.now() - t0;
ok("free workflow 200", r.s === 200, r.s + " verdict=" + r.b?.verdict + " degraded=" + JSON.stringify(r.b?.degraded_sections));
if (r.s === 200) {
  ok("verdict enum", ["proceed_with_caution", "caution", "avoid_thin", "no_edge_after_fees"].includes(r.b.verdict), r.b.verdict);
  ok("next_action present", !!r.b.next_action?.action && !!r.b.next_action?.endpoint, JSON.stringify(r.b.next_action));
  ok("quote per-call sum 0.019", r.b.quote?.per_call_sum_usd === 0.019 && r.b.quote?.workflow_price_usd === 0.015);
  ok("summary sections", !!r.b.summary && "liquidity" in r.b.summary && "size" in r.b.summary);
  ok("paid info price", r.b.paid_full_check?.price_usd === "0.015", r.b.paid_full_check?.price_usd);
  console.log("latency wall_ms", wall, "reported", r.b.latency_ms, "slug", r.b.summary?.slug, "reasons", JSON.stringify(r.b.verdict_reasons));
}
// no probability => needs_probability + cap only
r = await call("/api/prediction/workflow/check?q=bitcoin&bankroll_usd=1000&max_loss_pct=2");
ok("no-probability cap-only", r.s === 200 && r.b.summary?.size?.status === "needs_probability" && r.b.summary?.size?.conservative_cap_usd === 20,
  r.s + " " + JSON.stringify(r.b?.summary?.size));
// not found slug
r = await call("/api/prediction/workflow/check?slug=no-such-market-xyz-123");
ok("unknown slug 404", r.s === 404, r.s + " " + r.b?.error);

// unpaid full = 402, amount 15000, payTo unchanged, bazaar description front-loaded
r = await call("/api/prediction/workflow/check/full?q=bitcoin&amount_usd=100&probability=0.6&bankroll_usd=1000");
ok("unpaid 402 amount 15000", r.s === 402 && r.b.accepts?.[0]?.amount === "15000",
  r.s + " " + r.b?.accepts?.map(a => a.network + ":" + a.amount + ":" + a.payTo).join(","));
ok("402 payTo unchanged", r.b.accepts?.[0]?.payTo === "0xc97785f7eeabaffde32436842ad4824cb4141f8b");
ok("402 description one-call", /one call before you trade/i.test(r.b.resource?.description || ""), (r.b.resource?.description || "").slice(0, 80));
ok("402 bazaar ext", !!r.b.extensions?.bazaar && !!r.b.extensions?.["builder-code"]);
// bare paid path (catalog probe) still 402
r = await call("/api/prediction/workflow/check/full");
ok("bare paid path 402", r.s === 402 && r.b.accepts?.[0]?.amount === "15000", r.s);

// fake signature must not settle / no full sections
const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64");
const fake = { x402Version: 2, accepted: { scheme: "exact", network: "eip155:8453", amount: "15000", asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", payTo: "0xc97785f7eeabaffde32436842ad4824cb4141f8b", maxTimeoutSeconds: 300, extra: { name: "USD Coin", version: "2" } },
  payload: { signature: "0x" + "00".repeat(65), authorization: { from: "0x1111111111111111111111111111111111111111", to: "0xc97785f7eeabaffde32436842ad4824cb4141f8b", value: "15000", validAfter: "0", validBefore: "9999999999", nonce: "0x" + "11".repeat(32) } } };
r = await call("/api/prediction/workflow/check/full?q=bitcoin&probability=0.6&bankroll_usd=1000", { "PAYMENT-SIGNATURE": b64(fake) });
ok("fake sig no settle/no full", r.s !== 200 && !r.b?.sections && !r.h.get("PAYMENT-RESPONSE"), r.s + " " + (r.b?.error || ""));
// wrong amount terms rejected before facilitator
const wrong = structuredClone(fake); wrong.accepted.amount = "2000";
r = await call("/api/prediction/workflow/check/full?q=bitcoin", { "PAYMENT-SIGNATURE": b64(wrong) });
ok("wrong amount 402", r.s === 402, r.s);

// discovery front-loaded
r = await call("/llms.txt");
ok("llms one-call front", r.t.indexOf("ONE CALL BEFORE YOU TRADE") > -1 && r.t.indexOf("ONE CALL BEFORE YOU TRADE") < 400, "idx=" + r.t.indexOf("ONE CALL BEFORE YOU TRADE"));
r = await call("/openapi.json");
ok("openapi workflow paths", !!r.b.paths?.["/api/prediction/workflow/check"] && !!r.b.paths?.["/api/prediction/workflow/check/full"]);
ok("openapi guidance front", (r.b.info?.["x-guidance"] || "").startsWith("Agents: ONE CALL BEFORE YOU TRADE"));
r = await call("/.well-known/x402");
ok("well-known workflow resource", JSON.stringify(r.b).includes("/api/prediction/workflow/check/full"));

// MCP: tools list + free tool + full_check unpaid challenge
async function mcp(method, params) {
  const res = await call("/mcp", { "content-type": "application/json" }, "POST",
    JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }));
  return res.b;
}
let m = await mcp("tools/list", {});
const names = (m?.result?.tools || []).map(t => t.name);
ok("mcp workflow tool listed", names.includes("groundmemo_prediction_workflow_check"), names.length + " tools");
m = await mcp("tools/call", { name: "groundmemo_prediction_workflow_check", arguments: { q: "bitcoin", probability: "0.6", bankroll_usd: "1000" } });
ok("mcp free workflow", JSON.stringify(m).includes("prediction_workflow"), JSON.stringify(m).slice(0, 160));
m = await mcp("tools/call", { name: "groundmemo_full_check", arguments: { kind: "prediction_workflow", params: { q: "bitcoin", probability: "0.6", bankroll_usd: "1000" } } });
ok("mcp full unpaid challenge", JSON.stringify(m).includes("15000") || JSON.stringify(m).includes("PaymentRequired") || m?.result?.isError === true,
  JSON.stringify(m).slice(0, 200));

// existing shops unbroken (spot checks)
r = await call("/api/prediction/check/full?q=bitcoin");
ok("odds 402 still 2000", r.s === 402 && r.b.accepts?.[0]?.amount === "2000");
r = await call("/api/gas/check/full");
ok("gas 402 still 2000", r.s === 402 && r.b.accepts?.[0]?.amount === "2000");

console.log(fails ? ("FAILURES " + fails) : "ALL PASS");
process.exit(fails ? 1 : 0);
