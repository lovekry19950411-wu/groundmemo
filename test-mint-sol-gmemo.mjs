// Local check: /mint-sol-gmemo page + metadata route + regressions (no deploy, no signing).
import worker from "./worker/worker.js";
const ctx = { waitUntil() {} };
async function get(path) {
  const r = await worker.fetch(new Request("https://groundmemo-muse.lovekry19950411.workers.dev" + path), {}, ctx);
  return { status: r.status, text: await r.text() };
}
let fail = 0;
function ok(name, cond) { console.log((cond ? "PASS" : "FAIL"), name); if (!cond) fail++; }
const page = await get("/mint-sol-gmemo");
ok("page 200", page.status === 200);
ok("page owner", page.text.includes("9EsvfmCkDDq3XYbx7D4oxmRDiM7UcH8qkJgnYRUQe2e3"));
ok("page 5000000 mint", page.text.includes("5000000n*1000000000n"));
ok("page simulate before enable", page.text.includes("simulateTransaction") && page.text.includes("mintBtn.disabled=false"));
ok("page no freeze (init freeze=None)", page.text.includes("new Uint8Array([0,9])"));
ok("page Base App primary route", page.text.includes("用 Base App 連接 Solana") && page.text.includes("@coinbase/wallet-sdk@4.4.0"));
ok("page not smartWalletOnly (EVM-only)", !page.text.includes("smartWalletOnly\")") && page.text.includes('preference:{options:"all"}'));
ok("page Wallet Standard discovery", page.text.includes("@wallet-standard/app@1.1.1") && page.text.includes('features["standard:connect"]'));
ok("page signTransaction message guard", page.text.includes('features["solana:signTransaction"]') && page.text.includes("錢包改了交易內容"));
ok("page RPC fallback publicnode first", page.text.includes('var RPCS=["https://solana-rpc.publicnode.com","https://api.mainnet-beta.solana.com"]'));
ok("page balance via fallback", page.text.includes("rpcCall(function(c){return c.getBalance"));
const meta = await get("/gmemo-sol-metadata.json");
const mj = JSON.parse(meta.text);
ok("metadata 200 name/symbol", meta.status === 200 && mj.name === "GroundMemo" && mj.symbol === "GMEMO");
const status = JSON.parse((await get("/api/status")).text);
ok("status 0.16.6", status.version === "0.16.6");
ok("status official mint live", status.rails.solana.gmemo_spl_mint === "7CKWFKcYvmT7iLNp5H8NRSQaXo2gbV67UpVQgSvsvznN");
const check = JSON.parse((await get("/api/gmemo/check?address=9EsvfmCkDDq3XYbx7D4oxmRDiM7UcH8qkJgnYRUQe2e3")).text);
ok("gmemo check live + owner balance 5M", String(check.status).startsWith("live") && check.balance_gmemo === 5000000);
const paid = await get("/api/prediction/check/full?q=bitcoin");
ok("prediction unpaid 402", paid.status === 402);
console.log(fail ? fail + " FAILURES" : "ALL PASS");
process.exit(fail ? 1 : 0);
