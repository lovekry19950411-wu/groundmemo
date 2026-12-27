// Launch one-stop tests (2026-12-27): launch_preflight + contract deepening
// + /launch page + official registry. Live free RPC/DexScreener/GoPlus reads;
// no payment settled (fake signature must not settle).
import { readFileSync } from "node:fs";
import worker from "/home/hatch/workspace/groundmemo-build/worker/worker.js";
const ctx = { waitUntil() {} };
// In-memory D1 meta mock (only the statements the registry uses).
const meta = new Map();
const fakeEnv = { DB: { prepare(sql) {
  return { bind(...args) { return {
    async first() { const v = meta.get(args[0]); return v === undefined ? null : { value: v }; },
    async run() { meta.set(args[0], args[1]); return { success: true }; },
  }; } };
} } };
async function call(path, headers = {}, method = "GET", body, env = fakeEnv) {
  const r = await worker.fetch(new Request("https://x" + path, { headers, method, body }), env, ctx);
  const t = await r.text(); let b; try { b = JSON.parse(t); } catch { b = t; }
  return { s: r.status, b, h: r.headers };
}
let fails = 0; const ok = (n, c) => { console.log(c ? "PASS" : "FAIL", n); if (!c) fails++; };
const GMEMO = "0xb200000000000000000000d4ed7f7c4ee59f9b7d";
const ADMIN = "0xc97785f7eeabaffde32436842ad4824cb4141f8b";
const USDC = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";

let r = await call("/api/status");
ok("status 0.23.0 shops32 tools37", r.s === 200 && r.b.version === "0.23.0" && r.b.shops === 32 && r.b.mcp_tools === 37);
ok("status pilot includes launch_preflight", JSON.stringify(r.b.rails).includes("launch_preflight"));

// --- encoder byte-verified against GMEMO launch calldata (gmemo-issue.md) ---
const src = readFileSync("/home/hatch/workspace/groundmemo-build/worker/worker.js", "utf8");
const encSrc = src.slice(src.indexOf("const abiWord"), src.indexOf("function validateLaunchInput"));
const padAddr = (a) => String(a).toLowerCase().replace(/^0x/, "").padStart(64, "0");
const B20_ROLE_HASHES = {
  MINT_ROLE: "0x154c00819833dac601ee5ddded6fda79d9d8b506b911b3dbd54cdb95fe6c3686",
  PAUSE_ROLE: "0x139c2898040ef16910dc9f44dc697df79363da767d8bc92f2e310312b816e46d",
  UNPAUSE_ROLE: "0x265b220c5a8891efdd9e1b1b7fa72f257bd5169f8d87e319cf3dad6ff52b94ae",
  METADATA_ROLE: "0x6bd6b5318a46e5fff572d5e4258a20774aab40cc35ac7680654b9081fcc82f80",
};
const encodeB20Create = new Function("padAddr", "B20_ROLE_HASHES", encSrc + "; return encodeB20Create;")(padAddr, B20_ROLE_HASHES);
const gmemoData = encodeB20Create({ name: "GroundMemo", symbol: "GMEMO", admin: ADMIN, decimals: 18,
  salt: "0x9ae84b504fe021585a61d65e2db74bcc2fb90923526573a3e94b96f02fb7d82e",
  roles: ["MINT_ROLE", "PAUSE_ROLE", "UNPAUSE_ROLE", "METADATA_ROLE"],
  capRaw: 1000000000n * 10n ** 18n });
const issue = readFileSync("/home/hatch/workspace/groundmemo-build/gmemo-issue.md", "utf8");
const known = issue.match(/0x62975e6a[0-9a-f]+/)[0];
ok("encoder byte-identical to GMEMO launch calldata", gmemoData === known);

// simulate a fresh generic launch from a random admin (eth_call, no send)
const rpc = async (m, p) => (await (await fetch("https://mainnet.base.org", { method: "POST",
  headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: m, params: p }) })).json());
const testAdmin = "0x1111111111111111111111111111111111111111";
const salt = "ab".repeat(32);
const data = encodeB20Create({ name: "Example Token", symbol: "EXTK", admin: testAdmin, decimals: 18,
  salt: "0x" + salt, roles: ["MINT_ROLE", "PAUSE_ROLE", "UNPAUSE_ROLE", "METADATA_ROLE"],
  capRaw: 1000000000n * 10n ** 18n, initialMintRaw: 100000000n * 10n ** 18n });
let j = await rpc("eth_call", [{ from: testAdmin, to: "0xB20f000000000000000000000000000000000000", value: "0x0", data }, "latest"]);
ok("generic createB20 simulation succeeds", !j.error && typeof j.result === "string");
const predicted = j.result ? "0x" + j.result.slice(-40) : null;
j = await rpc("eth_call", [{ to: "0xB20f000000000000000000000000000000000000",
  data: "0x8c30260f" + "0".repeat(64) + "000000000000000000000000" + testAdmin.slice(2) + salt }, "latest"]);
ok("getB20Address matches simulation return", predicted && ("0x" + j.result.slice(-40)) === predicted);

// --- free preflight ---
r = await call("/api/launch/preflight/check?name=Example%20Token&symbol=EXTK&chain=base&supply=1000000000&decimals=18&admin=" + ADMIN + "&mintable=1&pausable=1&blacklist=0&seize=0&team_pct=20&liquidity_pct=30&airdrop_pct=50");
console.log("free good", r.s, r.b.verdict, r.b.risk_score, (r.b.top_red_flags || []).map(f => f.flag).join(","));
ok("free good 200 verdict", r.s === 200 && ["launchable_with_disclosure", "fix_before_launch"].includes(r.b.verdict));
ok("free next_actions launch+registry", JSON.stringify(r.b.next_actions).includes("/launch") && JSON.stringify(r.b.next_actions).includes("/api/launch/registry"));
ok("free paid info 0.01", r.b.paid_price_usd === 0.01);
ok("free no parameter pack", !r.b.parameter_pack && !r.b.symbol_collisions);

r = await call("/api/launch/preflight/check?name=USD%20Coin&symbol=USDC&chain=base&seize=1&blacklist=1&team_pct=60&liquidity_pct=60");
console.log("free bad", r.s, r.b.verdict, r.b.risk_score, (r.b.top_red_flags || []).map(f => f.flag).join(","));
ok("free impersonation+seize danger", r.s === 200 && r.b.verdict === "do_not_launch_as_is"
  && r.b.top_red_flags.some(f => f.flag === "symbol_impersonates_known_token"));
r = await call("/api/launch/preflight/check?name=X");
ok("bad symbol 400", r.s === 400);
r = await call("/api/launch/preflight/check?name=X&symbol=EXTK&chain=ethereum");
ok("bad chain 400", r.s === 400);
r = await call("/api/launch/preflight/check?name=Example&symbol=EXTK&chain=solana&supply=5000000&decimals=9&mintable=1&seize=0");
ok("solana free 200", r.s === 200 && r.b.chain === "solana");

// --- 402 rails ---
r = await call("/api/launch/preflight/check/full?name=Example%20Token&symbol=EXTK&chain=base&supply=1000000000");
const nets = (r.b.accepts || []).map(a => a.network);
console.log("402 nets", nets.join(","), (r.b.accepts || []).map(a => a.amount).join(","));
ok("402 five EVM rails local", r.s === 402 && nets.length === 5);
ok("402 all 10000", (r.b.accepts || []).every(a => a.amount === "10000"));
ok("402 builder code", r.b.extensions?.["builder-code"]?.info?.a === "bc_avoov9dz");
ok("402 world payTo reserved", r.b.accepts.find(a => a.network === "eip155:480")?.payTo === "0x8bfe4647304e9564c48f4457e5082275f200042f");
r = await call("/api/launch/preflight/check/full");
ok("bare paid path 402", r.s === 402);
const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64");
const pay = { x402Version: 2, accepted: { scheme: "exact", network: "eip155:8453", amount: "10000", asset: USDC, payTo: ADMIN, maxTimeoutSeconds: 300, extra: { name: "USD Coin", version: "2" } }, payload: { signature: "0x" + "00".repeat(65), authorization: { from: testAdmin, to: ADMIN, value: "10000", validAfter: "0", validBefore: "9999999999", nonce: "0x" + "44".repeat(32) } } };
r = await call("/api/launch/preflight/check/full?name=Example&symbol=EXTK", { "PAYMENT-SIGNATURE": b64(pay) });
ok("fake sig no settle", (r.s === 402 || r.s === 502) && !r.b.payment);

// --- contract deepening ---
r = await call("/api/contract/check?address=" + GMEMO + "&holder=" + ADMIN);
console.log("contract GMEMO", r.s, "is_b20", r.b.is_b20, "score", r.b.risk_score, (r.b.top_red_flags || []).map(f => f.flag).join(","));
ok("contract GMEMO is_b20", r.s === 200 && r.b.is_b20 === true);
ok("contract free no power_inventory", !r.b.power_inventory);
ok("contract free honeypot field present", "is_honeypot" in r.b);
r = await call("/api/contract/check?address=" + USDC);
console.log("contract USDC", r.s, "verified", r.b.source_verified, "proxy", r.b.is_proxy, "honeypot", r.b.is_honeypot, "score", r.b.risk_score);
ok("contract USDC 200", r.s === 200 && r.b.is_contract === true);
r = await call("/api/contract/check/full?address=" + GMEMO);
ok("contract full 402 10000 base only", r.s === 402 && (r.b.accepts || []).length === 1 && r.b.accepts[0].amount === "10000");

// --- registry ---
r = await call("/api/launch/registry", { "content-type": "application/json" }, "POST",
  JSON.stringify({ chain: "base", token: GMEMO, symbol: "GMEMO", name: "GroundMemo", registrant: ADMIN }));
console.log("registry verified", r.s, r.b.entry?.status);
ok("registry GMEMO verified_admin_role", r.s === 200 && r.b.entry?.status === "verified_admin_role");
r = await call("/api/launch/registry?symbol=GMEMO");
ok("registry symbol lookup", r.s === 200 && r.b.verified_count === 1);
r = await call("/api/launch/registry?token=" + GMEMO + "&chain=base");
ok("registry token lookup", r.s === 200 && r.b.status === "verified_admin_role");
r = await call("/api/launch/registry", { "content-type": "application/json" }, "POST",
  JSON.stringify({ chain: "base", token: GMEMO, symbol: "GMEMO", registrant: testAdmin }));
ok("registry overwrite by unverified blocked", r.s === 400 && r.b.error === "already_registered_verified");
r = await call("/api/launch/registry", { "content-type": "application/json" }, "POST",
  JSON.stringify({ chain: "base", token: USDC, symbol: "GMEMO", registrant: ADMIN }));
ok("registry symbol mismatch blocked", r.s === 400 && r.b.error === "symbol_mismatch");
r = await call("/api/launch/preflight/check?name=Copycat&symbol=GMEMO&chain=base");
ok("preflight registered symbol collision", r.s === 200 && JSON.stringify(r.b).includes("symbol_already_registered_official"));
r = await call("/api/base/memo/" + GMEMO);
console.log("base memo GMEMO registry", r.s, r.b.fields?.official_registry?.status);
ok("base memo official_registry verified", r.s === 200 && r.b.fields?.official_registry?.status === "verified_admin_role");

// --- launch page ---
r = await call("/launch?name=Example%20Token&symbol=EXTK");
ok("launch page 200 form+connect", r.s === 200 && typeof r.b === "string" && r.b.includes("Connect to Base") && r.b.includes("fSymbol") && r.b.includes("smartWalletOnly"));

// --- MCP ---
async function mcp(method, params) {
  const rr = await worker.fetch(new Request("https://x/mcp", { method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) }), fakeEnv, ctx);
  return rr.json();
}
let m = await mcp("tools/list", {});
const tools = m.result?.tools || [];
ok("mcp 37 tools incl launch", tools.length === 37 && tools.some(t => t.name === "groundmemo_launch_preflight_check"));
m = await mcp("tools/call", { name: "groundmemo_launch_preflight_check", arguments: { name: "Example Token", symbol: "EXTK", chain: "base" } });
ok("mcp launch free call", !m.result?.isError && JSON.stringify(m.result).includes("launch_preflight"));

// --- discovery ---
r = await call("/llms.txt");
ok("llms launch branch", typeof r.b === "string" && r.b.includes("/api/launch/preflight/check") && r.b.includes("/api/launch/registry"));
r = await call("/openapi.json");
ok("openapi launch paths", !!r.b.paths?.["/api/launch/preflight/check/full"] && !!r.b.paths?.["/api/launch/registry"]);
r = await call("/.well-known/x402");
ok("well-known launch resource", JSON.stringify(r.b).includes("/api/launch/preflight/check/full"));

// --- existing unchanged ---
r = await call("/api/prediction/workflow/check/full?q=bitcoin&amount_usd=100");
ok("workflow 402 15000", r.s === 402 && (r.b.accepts || []).every(a => a.amount === "15000"));
r = await call("/api/earn/compare/check/full?asset=USDC&amount_usd=10000&chain=base");
ok("earn_compare 402 10000", r.s === 402 && (r.b.accepts || []).every(a => a.amount === "10000"));
r = await call("/api/grant/check?admin=" + ADMIN + "&token=" + GMEMO + "&agent=0xF353ec94fA1d54B87df14D4F6b8767fD7Ae1D762&role=SEIZE_ROLE");
console.log("grant seize role", r.s, r.b.verdict, r.b.agent_has_role, r.b.admin_has_role);
ok("grant SEIZE_ROLE readable", r.s === 200 && r.b.agent_has_role === false && r.b.admin_has_role === false);

console.log(fails ? `\n${fails} FAILURES` : "\nALL PASS");
process.exit(fails ? 1 : 0);
