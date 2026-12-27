import worker from "/home/hatch/workspace/groundmemo-build/worker/worker.js";
const ctx={waitUntil(){}};
async function call(path,headers={},method="GET",body){const r=await worker.fetch(new Request("https://x"+path,{headers,method,body}),{},ctx);const t=await r.text();let b;try{b=JSON.parse(t)}catch{b=t}return {s:r.status,b,h:r.headers}}
let fails=0;const ok=(n,c)=>{console.log(c?"PASS":"FAIL",n);if(!c)fails++};
let r=await call("/api/status");
ok("status 0.18.0 arb+world rails",r.s===200&&r.b.version==="0.18.0"&&r.b.rails.arbitrum.network==="eip155:42161"&&r.b.rails.world.network==="eip155:480"&&r.b.rails.world.pay_to==="0x8bfe4647304e9564c48f4457e5082275f200042f");
for(const [path,amt] of [["/api/prediction/check/full?q=bitcoin","2000"],["/api/prediction/workflow/check/full?q=bitcoin&amount_usd=100&probability=0.6&bankroll_usd=1000","15000"]]){
 r=await call(path);
 const arb=r.b.accepts?.find(a=>a.network==="eip155:42161"), w=r.b.accepts?.find(a=>a.network==="eip155:480");
 ok(path+" 402 arbitrum same price/native/payTo/name",r.s===402&&arb&&arb.amount===amt&&arb.asset==="0xaf88d065e77c8cC2239327C5EDb3A432268e5831"&&arb.payTo==="0xc97785f7eeabaffde32436842ad4824cb4141f8b"&&arb.extra.name==="USD Coin"&&arb.extra.version==="2");
 ok(path+" 402 world same price/native/reserved payTo/name=USDC",w&&w.amount===amt&&w.asset==="0x79A02482A880bCE3F13e09Da970dC34db4CD24d1"&&w.payTo==="0x8bfe4647304e9564c48f4457e5082275f200042f"&&w.extra.name==="USDC"&&w.extra.version==="2");
 ok(path+" base first + header present",r.b.accepts[0].network==="eip155:8453"&&!!r.h.get("PAYMENT-REQUIRED"));
 console.log(path,"accepts",r.b.accepts.map(a=>a.network).join(","));
}
r=await call("/api/gas/check/full");ok("non-pilot gas no arb/world",r.s===402&&!r.b.accepts.some(a=>["eip155:42161","eip155:480"].includes(a.network)));
const b64=o=>Buffer.from(JSON.stringify(o)).toString("base64");
const mk=(network,asset,payTo,name)=>({x402Version:2,accepted:{scheme:"exact",network,amount:"2000",asset,payTo,maxTimeoutSeconds:300,extra:{name,version:"2"}},payload:{signature:"0x"+"00".repeat(65),authorization:{from:"0x1111111111111111111111111111111111111111",to:payTo,value:"2000",validAfter:"0",validBefore:"9999999999",nonce:"0x"+"11".repeat(32)}}});
for(const [label,pay] of [["arbitrum",mk("eip155:42161","0xaf88d065e77c8cC2239327C5EDb3A432268e5831","0xc97785f7eeabaffde32436842ad4824cb4141f8b","USD Coin")],["world",mk("eip155:480","0x79A02482A880bCE3F13e09Da970dC34db4CD24d1","0x8bfe4647304e9564c48f4457e5082275f200042f","USDC")]]){
 r=await call("/api/prediction/check/full?q=bitcoin",{"PAYMENT-SIGNATURE":b64(pay)});
 ok(label+" terms pass -> facilitator stage (no creds local, no settle)",r.s===502&&r.b.error==="facilitator_unavailable");
 const bad=structuredClone(pay);bad.accepted.asset="0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174";
 r=await call("/api/prediction/check/full?q=bitcoin",{"PAYMENT-SIGNATURE":b64(bad)});
 ok(label+" wrong asset rejected 402",r.s===402);
 const bad2=structuredClone(pay);bad2.accepted.payTo="0x1111111111111111111111111111111111111111";
 r=await call("/api/prediction/check/full?q=bitcoin",{"PAYMENT-SIGNATURE":b64(bad2)});
 ok(label+" wrong payTo rejected 402",r.s===402);
}
for(const route of ["from=arbitrum&to=world","from=world&to=base"]){
 r=await call("/api/bridge/quote?"+route+"&amount_usd=100&sender=0x1111111111111111111111111111111111111111&recipient=0x1111111111111111111111111111111111111111");
 ok("bridge "+route+" validated",r.s===200||r.b.error==="bridge_quote_unavailable");
 console.log("bridge",route,r.s,r.b.amount_out_usd||r.b.error,"appfee",r.b.fees?.groundmemo_app_fee?.amount_usd??"");
}
r=await call("/llms.txt");ok("llms mentions Arbitrum/World",String(r.b).includes("Arbitrum")&&String(r.b).includes("World"));
console.log(fails?fails+" FAILS":"ALL PASS");process.exit(fails?1:0);
