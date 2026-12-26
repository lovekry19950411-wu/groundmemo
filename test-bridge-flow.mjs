// Bridge/flow monetization tests (2026-12-26): quote-only, no signing/sending.
// Local handler has no RELAY_API_KEY, so Relay v2 unauthenticated is used;
// a 429 here is reported as degraded evidence, not a code failure. Production
// (key set, quote/v3) is verified separately by curl in the build report.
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

// 1) Live quote Base->Solana 100 USDC: app fee must parse to 0.10 (10bps),
//    request_id extracted, no false not-collected warning, unsigned steps only.
let r = await call(`/api/bridge/quote?from=base&to=solana&amount_usd=100&sender=${PAY}&recipient=${SOL}`);
if (r.s === 502 && r.b?.relay_status === 429) {
  console.log("SKIP live quote: Relay v2 unauthenticated 429 locally (production uses RELAY_API_KEY v3)");
} else {
  ok("bridge 100 quote 200", r.s === 200, r.s + " " + (r.b?.error || ""));
  ok("bridge 100 app fee 0.10", Math.abs((r.b?.fees?.groundmemo_app_fee?.amount_usd ?? -1) - 0.10) < 0.001,
     JSON.stringify(r.b?.fees?.groundmemo_app_fee));
  ok("bridge 100 bps+recipient disclosed", r.b?.fees?.groundmemo_app_fee?.bps === 10 && r.b?.fees?.groundmemo_app_fee?.recipient === PAY);
  ok("bridge 100 net out sane", r.b?.amount_out_usd > 99 && r.b.amount_out_usd < 100, r.b?.amount_out_usd);
  ok("bridge 100 no false warning", !(r.b?.warnings || []).some(w => w.includes("not_collected")), JSON.stringify(r.b?.warnings));
  ok("bridge 100 request_id+status", /^0x[0-9a-fA-F]{64}$/.test(r.b?.request_id || "") && !!r.b?.status_check, r.b?.request_id);
  ok("bridge 100 unsigned steps", Array.isArray(r.b?.steps) && r.b.steps.length >= 1);
}

// 2) Bad bridge inputs -> 400 with clear error, nothing quoted.
ok("bridge same chain 400", (await call(`/api/bridge/quote?from=base&to=base&amount_usd=100&sender=${PAY}&recipient=${PAY}`)).s === 400);
ok("bridge wrong-chain sender 400", (await call(`/api/bridge/quote?from=base&to=solana&amount_usd=100&sender=${SOL}&recipient=${SOL}`)).s === 400);
ok("bridge bad amount 400", (await call(`/api/bridge/quote?from=base&to=solana&amount_usd=abc&sender=${PAY}&recipient=${SOL}`)).s === 400);
ok("bridge missing recipient 400", (await call(`/api/bridge/quote?from=base&to=solana&amount_usd=100&sender=${PAY}`)).s === 400);

// 3) Workflow funding leg: funds on Base, need Solana -> next_action is the
//    free bridge quote (unless verdict rejected the trade, then not pushed).
r = await call(`/api/prediction/workflow/check?q=bitcoin&amount_usd=100&probability=0.6&bankroll_usd=1000&funds_chain=base&trade_chain=solana&sender=${PAY}&recipient=${SOL}`);
ok("workflow funding 200", r.s === 200, r.s + " " + (r.b?.error || ""));
ok("workflow funding echoed", r.b?.funding?.bridge_needed === true && r.b?.funding?.bridge_quote_url?.includes("/api/bridge/quote"), r.b?.funding?.bridge_quote_url);
const rejected = ["avoid_thin", "no_edge_after_fees"].includes(r.b?.verdict);
ok("workflow next_action wiring", rejected
  ? r.b?.next_action?.action !== "bridge_usdc_to_trade_chain" && !!r.b?.funding?.bridge_note
  : r.b?.next_action?.action === "bridge_usdc_to_trade_chain" && r.b?.next_action?.app_fee_bps === 10 && !!r.b?.next_action?.after_bridge,
  r.b?.verdict + " -> " + r.b?.next_action?.action);

// 4) Same chain: no bridge pushed.
r = await call(`/api/prediction/workflow/check?q=bitcoin&amount_usd=100&probability=0.6&bankroll_usd=1000&funds_chain=base&trade_chain=base`);
ok("workflow same-chain no bridge", r.s === 200 && r.b?.funding?.bridge_needed === false && r.b?.next_action?.action !== "bridge_usdc_to_trade_chain", r.b?.next_action?.action);

// 5) Partial/invalid funding params -> 400, never silently ignored.
ok("workflow partial funding 400", (await call(`/api/prediction/workflow/check?q=bitcoin&funds_chain=base`)).s === 400);
ok("workflow wrong-chain sender 400", (await call(`/api/prediction/workflow/check?q=bitcoin&funds_chain=base&trade_chain=solana&sender=${SOL}&recipient=${SOL}`)).s === 400);
ok("workflow bad bridge amount 400", (await call(`/api/prediction/workflow/check?q=bitcoin&funds_chain=base&trade_chain=solana&sender=${PAY}&recipient=${SOL}&bridge_amount_usd=0.5`)).s === 400);

// 6) No funding params: unchanged behavior (no funding field).
r = await call(`/api/prediction/workflow/check?q=bitcoin&amount_usd=100&probability=0.6&bankroll_usd=1000`);
ok("workflow plain unchanged", r.s === 200 && !("funding" in (r.b || {})) && !!r.b?.next_action, r.b?.verdict);

// 7) MCP schema carries funding params; bridge tools still listed.
r = await call("/mcp", { method: "POST", headers: { "content-type": "application/json" },
  body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }) });
const tools = r.b?.result?.tools || [];
const wf = tools.find(t => t.name === "groundmemo_prediction_workflow_check");
ok("mcp workflow funding schema", !!wf?.inputSchema?.properties?.funds_chain && !!wf?.inputSchema?.properties?.trade_chain, tools.length + " tools");
ok("mcp bridge tools", tools.some(t => t.name === "groundmemo_bridge_quote") && tools.some(t => t.name === "groundmemo_bridge_status"));

// 8) Regression: prediction unpaid 402 unchanged.
r = await call("/api/prediction/check/full?q=bitcoin");
ok("prediction 402 unchanged", r.s === 402 && r.b.accepts?.[0]?.amount === "2000", r.s);

console.log(fails ? ("FAILURES " + fails) : "ALL PASS");
process.exit(fails ? 1 : 0);
