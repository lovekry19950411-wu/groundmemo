import worker from "/home/hatch/workspace/groundmemo-build/worker/worker.js";
const ctx={waitUntil(){}};
async function call(path,headers={},method="GET",body){const r=await worker.fetch(new Request("https://x"+path,{headers,method,body}),{},ctx);const t=await r.text();let b;try{b=JSON.parse(t)}catch{b=t}return {s:r.status,b,h:r.headers}}
let fails=0;const ok=(n,c)=>{console.log(c?"PASS":"FAIL",n);if(!c)fails++};
let r=await call("/api/status");
ok("status 0.19.0 monad rail",r.s===200&&r.b.version==="0.19.0"&&r.b.rails.monad.network==="eip155:143"&&r.b.rails.monad.pay_to==="0xc97785f7eeabaffde32436842ad4824cb4141f8b"&&r.b.rails.bridge.route.includes("monad"));
for(const [path,amt] of [["/api/prediction/check/full?q=bitcoin","2000"],["/api/prediction/move/check/full?q=bitcoin","2000"],["/api/prediction/liquidity/check/full?q=bitcoin&amount_usd=100","5000"],["/api/prediction/size/check/full?probability=0.6&price=0.5&bankroll_usd=1000&max_loss_pct=2","10000"],["/api/prediction/workflow/check/full?q=bitcoin&amount_usd=100&probability=0.6&bankroll_usd=1000","15000"]]){
 r=await call(path);
 const m=r.b.accepts?.find(a=>a.network==="eip155:143");
 ok(path+" 402 monad same price/native/payTo/name=USDC",r.s===402&&m&&m.amount===amt&&m.asset==="0x754704Bc059F8C67012fEd69BC8A327a5aafb603"&&m.payTo==="0xc97785f7eeabaffde32436842ad4824cb4141f8b"&&m.extra.name==="USDC"&&m.extra.version==="2");
 ok(path+" base first + builder-code ext",r.b.accepts[0].network==="eip155:8453"&&r.b.extensions["builder-code"].info.a==="bc_avoov9dz");
 console.log(path,"accepts",r.b.accepts.map(a=>a.network).join(","));
}
r=await call("/api/gas/check/full");ok("non-pilot gas no monad",r.s===402&&!r.b.accepts.some(a=>a.network==="eip155:143"));
const b64=o=>Buffer.from(JSON.stringify(o)).toString("base64");
const pay={x402Version:2,accepted:{scheme:"exact",network:"eip155:143",amount:"2000",asset:"0x754704Bc059F8C67012fEd69BC8A327a5aafb603",payTo:"0xc97785f7eeabaffde32436842ad4824cb4141f8b",maxTimeoutSeconds:300,extra:{name:"USDC",version:"2"}},payload:{signature:"0x"+"00".repeat(65),authorization:{from:"0x1111111111111111111111111111111111111111",to:"0xc97785f7eeabaffde32436842ad4824cb4141f8b",value:"2000",validAfter:"0",validBefore:"9999999999",nonce:"0x"+"11".repeat(32)}}};
r=await call("/api/prediction/check/full?q=bitcoin",{"PAYMENT-SIGNATURE":b64(pay)});
ok("monad terms pass -> facilitator stage (no creds local, no settle)",r.s===502&&r.b.error==="facilitator_unavailable");
const bad=structuredClone(pay);bad.accepted.asset="0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174";
r=await call("/api/prediction/check/full?q=bitcoin",{"PAYMENT-SIGNATURE":b64(bad)});
ok("monad wrong asset rejected 402",r.s===402);
for(const route of ["from=monad&to=base","from=base&to=monad"]){
 r=await call("/api/bridge/quote?"+route+"&amount_usd=100&sender=0x1111111111111111111111111111111111111111&recipient=0x1111111111111111111111111111111111111111");
 ok("bridge "+route+" validated",r.s===200||r.b.error==="bridge_quote_unavailable");
 console.log("bridge",route,r.s,r.b.amount_out_usd||r.b.error,"appfee",r.b.fees?.groundmemo_app_fee?.amount_usd??"");
}
r=await call("/llms.txt");ok("llms mentions Monad",String(r.b).includes("Monad"));
r=await call("/openapi.json");ok("openapi mentions monad",JSON.stringify(r.b).includes("monad"));
console.log(fails?fails+" FAILS":"ALL PASS");process.exit(fails?1:0);
