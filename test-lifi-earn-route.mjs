// LI.FI deposit routing for earn_compare (0.22.0): mocked LI.FI Earn +
// Composer, real DefiLlama ranking. Verifies integrator/fee disclosure,
// x-lifi-api-key header, unsigned tx only in full tier, honest degradation.
const realFetch = globalThis.fetch;
const seen = [];
let lifiMode = "ok"; // ok | vault500 | quote500 | novault
globalThis.fetch = async (url, opts = {}) => {
  const u = String(url);
  if (u.startsWith("https://earn.li.fi/") || u.startsWith("https://li.quest/")) {
    seen.push({ url: u, headers: opts.headers || {} });
    if (u.startsWith("https://earn.li.fi/")) {
      if (lifiMode === "vault500") return new Response("err", { status: 500 });
      const proto = lifiMode === "novault" ? "someotherprotocol" : null;
      // Return vaults for every whitelisted protocol so the top-ranked one matches.
      const protos = proto ? [proto] : ["Aave", "Morpho", "Compound", "Euler", "Fluid", "Spark", "Yearn", "Beefy"];
      return Response.json({ data: protos.map((pr, i) => ({
        address: "0x" + String(i + 1).padStart(40, "0"), protocol: { name: pr, url: "https://example.com" },
        name: pr + " USDC vault", slug: pr.toLowerCase() + "-base-usdc",
        analytics: { apy: { total: 0.045 }, tvl: { usd: "50000000.00" } },
        isTransactional: true, isComposerSupported: true })) });
    }
    if (lifiMode === "quote500") return Response.json({ message: "no route" }, { status: 400 });
    return Response.json({ tool: "composer",
      estimate: { toAmount: "9990000000", toAmountMin: "9950000000",
        approvalAddress: "0x1234567890abcdef1234567890abcdef12345678",
        feeCosts: [{ name: "LI.FI Fee", amountUSD: "25", percentage: "0.0025", included: true },
                   { name: "Integrator Fee", amountUSD: "10", percentage: "0.001", included: true }],
        gasCosts: [{ amountUSD: "0.05" }] },
      includedSteps: [{ tool: "composer", type: "protocol" }],
      transactionRequest: { to: "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd", value: "0x0",
        data: "0xdeadbeef", chainId: 8453, gasLimit: "300000" } });
  }
  if (u.startsWith("https://api.cdp.coinbase.com/")) {
    // Mock facilitator: verify + settle succeed so the paid full tier builds.
    if (u.includes("/verify")) return Response.json({ isValid: true, payer: "0x1111111111111111111111111111111111111111" });
    if (u.includes("/settle")) return Response.json({ success: true, transaction: "0x" + "ab".repeat(32), network: "eip155:8453", payer: "0x1111111111111111111111111111111111111111" });
    return Response.json({ kinds: [] });
  }
  return realFetch(url, opts);
};
const { default: worker } = await import("/home/hatch/workspace/groundmemo-build/worker/worker.js");
const ctx = { waitUntil() {} };
async function call(path, env = {}, headers = {}) {
  const r = await worker.fetch(new Request("https://x" + path, { headers }), env, ctx);
  const t = await r.text(); let b; try { b = JSON.parse(t); } catch { b = t; }
  return { s: r.status, b };
}
let fails = 0; const ok = (n, c) => { console.log(c ? "PASS" : "FAIL", n); if (!c) fails++; };
const ENV = { LIFI_API_KEY: "test-key-not-real", CDP_API_KEY_ID: "test-id",
  CDP_API_KEY_SECRET: Buffer.alloc(64, 7).toString("base64") }; // fake Ed25519 seed for JWT signing only
const WALLET = "0x1111111111111111111111111111111111111111";

// Free preview: route summary + fee disclosure, NO unsigned tx, no quote call
seen.length = 0;
let r = await call("/api/earn/compare/check?asset=USDC&amount_usd=10000&chain=base", ENV);
console.log("free", r.s, r.b.verdict, r.b.top_platform?.platform, r.b.deposit_route?.status);
ok("free 200 route_available_in_full", r.s === 200 && r.b.deposit_route?.status === "route_available_in_full");
ok("free fee disclosure 10bps integrator groundmemo", r.b.deposit_route?.integrator === "groundmemo" &&
   r.b.deposit_route?.integrator_fee_bps === 10 && r.b.deposit_route?.integrator_fee_decimal === 0.001 &&
   r.b.deposit_route?.integrator_fee_usd_est === 10 &&
   r.b.deposit_route?.fee_recipient === "0xc97785f7eeabaffde32436842ad4824cb4141f8b");
ok("free no unsigned tx leaked", !JSON.stringify(r.b).includes("0xdeadbeef") && !r.b.deposit_route?.quote);
ok("free ranking sorted, basis never fee", r.b.ranking_basis.includes("never") &&
   r.b.ranking.every((x, i, a) => i === 0 || (a[i-1].score ?? -1) >= (x.score ?? -1)));
ok("free made NO LI.FI calls (quota guard)", seen.length === 0);

// Full tier via free-credit path is not available locally; exercise paid data
// builder through MCP paid challenge shape + direct full with fake sig stays 402.
// Instead verify quote wiring by calling full endpoint unpaid (402, no LI.FI quote yet)
seen.length = 0;
r = await call("/api/earn/compare/check/full?asset=USDC&amount_usd=10000&chain=base&wallet=" + WALLET, ENV);
ok("full unpaid 402 six-rail shape (5 EVM local)", r.s === 402 && (r.b.accepts || []).length === 5);
ok("unpaid made no LI.FI calls", seen.length === 0);

// Full tier paid (mock facilitator): quote_ready + unsigned tx + fee params
const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64");
const pay = { x402Version: 2, accepted: { scheme: "exact", network: "eip155:8453", amount: "10000", asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", payTo: "0xc97785f7eeabaffde32436842ad4824cb4141f8b", maxTimeoutSeconds: 300, extra: { name: "USD Coin", version: "2" } }, payload: { signature: "0x" + "11".repeat(65), authorization: { from: WALLET, to: "0xc97785f7eeabaffde32436842ad4824cb4141f8b", value: "10000", validAfter: "0", validBefore: "9999999999", nonce: "0x" + "44".repeat(32) } } };
seen.length = 0; lifiMode = "ok";
r = await call("/api/earn/compare/check/full?asset=USDC&amount_usd=10000&chain=base&wallet=" + WALLET, ENV, { "PAYMENT-SIGNATURE": b64(pay) });
console.log("full", r.s, r.b.deposit_route?.status, r.b.top_platform?.platform, JSON.stringify(r.b.deposit_route?.vault || {}));
ok("full quote_ready", r.s === 200 && r.b.deposit_route?.status === "quote_ready");
ok("full unsigned tx present", r.b.deposit_route?.unsigned_transaction?.data === "0xdeadbeef" &&
   r.b.deposit_route?.unsigned_transaction?.chain_id === 8453);
ok("full fee_costs itemised incl integrator", (r.b.deposit_route?.quote?.fee_costs || []).some(f => f.name === "Integrator Fee"));
const quoteCall = seen.find(x => x.url.startsWith("https://li.quest/v1/quote"));
ok("composer quote params integrator+fee+toToken", !!quoteCall && quoteCall.url.includes("integrator=groundmemo") &&
   quoteCall.url.includes("fee=0.001") && quoteCall.url.includes("fromAmount=10000000000") &&
   quoteCall.url.includes("fromAddress=" + WALLET) && quoteCall.headers["x-lifi-api-key"] === "test-key-not-real");
ok("full next_action sign quote", r.b.next_action?.action === "sign_lifi_deposit_quote");

// Full without wallet: quote template, no tx
r = await call("/api/earn/compare/check/full?asset=USDC&amount_usd=10000&chain=base", ENV, { "PAYMENT-SIGNATURE": b64(pay) });
ok("full no wallet quote_requires_wallet", r.s === 200 && r.b.deposit_route?.status === "quote_requires_wallet" &&
   !r.b.deposit_route?.unsigned_transaction && r.b.deposit_route?.quote_request?.url.includes("fee=0.001"));

// Degraded: no key
r = await call("/api/earn/compare/check?asset=USDC&amount_usd=10000&chain=base", {});
ok("free no-key still summary only (key checked in full)", r.s === 200 && r.b.deposit_route?.status === "route_available_in_full" && (r.b.ranking || []).length >= 3);

// Degraded: LI.FI vault lookup 500 (cache may serve; use polygon chain for fresh cache key)
lifiMode = "vault500";
r = await call("/api/earn/compare/check/full?asset=USDC&amount_usd=10000&chain=polygon&wallet=" + WALLET, ENV, { "PAYMENT-SIGNATURE": b64(pay) });
console.log("polygon full degraded", r.b.deposit_route?.status, r.b.top_platform?.platform);
ok("lifi 500 degraded not crash", r.s === 200 && ["route_unavailable_lifi_error", "route_unavailable_no_vault"].includes(r.b.deposit_route?.status));

// Solana top: EVM-only routing honest degrade
lifiMode = "ok";
r = await call("/api/earn/compare/check?asset=USDC&amount_usd=10000&chain=solana", ENV);
console.log("solana", r.b.top_platform?.platform, r.b.deposit_route?.status);
ok("solana route honest", r.s === 200 && r.b.deposit_route?.status === "route_unavailable_chain");

// bad wallet 400
r = await call("/api/earn/compare/check?wallet=notanaddress", ENV);
ok("bad wallet 400", r.s === 400 && r.b.error === "invalid_wallet");

console.log(fails ? fails + " FAILS" : "ALL PASS");
process.exit(fails ? 1 : 0);
