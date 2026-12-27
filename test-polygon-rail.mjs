import worker from "/home/hatch/workspace/groundmemo-build/worker/worker.js";
const ctx={waitUntil(){}};
async function call(path,headers={},method="GET",body){const r=await worker.fetch(new Request("https://x"+path,{headers,method,body}),{},ctx);const t=await r.text();let b;try{b=JSON.parse(t)}catch{b=t}return {s:r.status,b}}
let fails=0;const ok=(n,c)=>{console.log(c?"PASS":"FAIL",n);if(!c)fails++};
let r=await call("/api/status");ok("status 0.17.0 polygon rail",r.s===200&&r.b.version==="0.17.0"&&r.b.rails.polygon.network==="eip155:137"&&r.b.rails.polygon.pay_to==="0xc97785f7eeabaffde32436842ad4824cb4141f8b");
for(const [path,amt] of [["/api/prediction/check/full?q=bitcoin","2000"],["/api/prediction/workflow/check/full?q=bitcoin&amount_usd=100&probability=0.6&bankroll_usd=1000","15000"],["/api/prediction/liquidity/check/full?slug=x&amount_usd=100","5000"]]){
 r=await call(path);const pol=r.b.accepts?.find(a=>a.network==="eip155:137");
 ok(path+" 402 polygon same price/payTo/native USDC",r.s===402&&pol&&pol.amount===amt&&pol.asset==="0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359"&&pol.payTo==="0xc97785f7eeabaffde32436842ad4824cb4141f8b"&&pol.extra.name==="USD Coin"&&pol.extra.version==="2");
 ok(path+" base rail still first",r.b.accepts[0].network==="eip155:8453");
}
r=await call("/api/gas/check/full");ok("non-pilot gas no polygon",r.s===402&&!r.b.accepts.some(a=>a.network==="eip155:137"));
const b64=o=>Buffer.from(JSON.stringify(o)).toString("base64");
const pol={x402Version:2,accepted:{scheme:"exact",network:"eip155:137",amount:"2000",asset:"0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",payTo:"0xc97785f7eeabaffde32436842ad4824cb4141f8b",maxTimeoutSeconds:300,extra:{name:"USD Coin",version:"2"}},payload:{signature:"0x"+"00".repeat(65),authorization:{from:"0x1111111111111111111111111111111111111111",to:"0xc97785f7eeabaffde32436842ad4824cb4141f8b",value:"2000",validAfter:"0",validBefore:"9999999999",nonce:"0x"+"11".repeat(32)}}};
r=await call("/api/prediction/check/full?q=bitcoin",{"PAYMENT-SIGNATURE":b64(pol)});
ok("polygon terms pass -> facilitator stage (no creds local, no settle)",r.s===502&&r.b.error==="facilitator_unavailable");
const bad=structuredClone(pol);bad.accepted.asset="0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174"; // USDC.e must reject
r=await call("/api/prediction/check/full?q=bitcoin",{"PAYMENT-SIGNATURE":b64(bad)});
ok("USDC.e rejected 402 before facilitator",r.s===402);
const bad2=structuredClone(pol);bad2.accepted.network="eip155:137";r=await call("/api/gas/check/full",{"PAYMENT-SIGNATURE":b64(bad2)});
ok("polygon on non-pilot kind rejected",r.s===402);
r=await call("/api/bridge/quote?from=polygon&to=base&amount_usd=10&sender=0x1111111111111111111111111111111111111111&recipient=0x1111111111111111111111111111111111111111");
ok("bridge polygon route validated (quote or honest unavailable)",r.s===200||r.b.error==="bridge_quote_unavailable");
console.log("bridge polygon->base",r.s,r.b.route||r.b.error,r.b.amount_out_usd||"");
r=await call("/llms.txt");ok("llms mentions Polygon",String(r.b).includes("Polygon USDC"));
console.log(fails?fails+" FAILS":"ALL PASS");process.exit(fails?1:0);
