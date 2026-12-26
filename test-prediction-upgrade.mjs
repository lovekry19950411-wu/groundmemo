import worker from "/home/hatch/workspace/groundmemo-build/worker/worker.js";
const ctx={waitUntil(){}};
async function call(path,headers={}){const r=await worker.fetch(new Request("https://x"+path,{headers}),{},ctx);const t=await r.text();let b=null;try{b=JSON.parse(t)}catch{}return {s:r.status,b,t}}
let fails=0; const ok=(name,cond,extra="")=>{console.log(cond?"PASS":"FAIL",name,extra);if(!cond)fails++};

// size math: p=.6 price=.5 fee .05 => fee/share=.0125 breakeven=.5125 edge_after=8.75pp
let r=await call("/api/prediction/size/check?probability=0.6&price=0.5&bankroll_usd=1000&max_loss_pct=2&fee_rate=0.05&days_to_resolution=30");
ok("size free 200",r.s===200); ok("size breakeven",r.b.breakeven_probability===0.5125,r.b.breakeven_probability);
ok("size edge_after",r.b.edge_after_fees_pp===8.75,r.b.edge_after_fees_pp);
// no fee_rate => worst-case breakeven same, flag present
r=await call("/api/prediction/size/check?probability=0.51&price=0.5&bankroll_usd=1000");
ok("size no-fee worst breakeven",r.b.breakeven_probability===0.5125 && r.b.edge_after_fees_pp===-0.25,JSON.stringify([r.b.breakeven_probability,r.b.edge_after_fees_pp]));
ok("size bad fee_rate 400",(await call("/api/prediction/size/check?probability=0.6&bankroll_usd=1000&fee_rate=9")).s===400);

// odds free: quote_quality label present
r=await call("/api/prediction/check?limit=3");
ok("odds free 200",r.s===200, r.b?.sources?.polymarket_gamma);
if(r.s===200 && r.b.markets?.length){ok("odds quote_quality",!!r.b.markets[0].quote_quality,r.b.markets[0].quote_quality);
  const slug=r.b.markets.find(m=>m.slug)?.slug; console.log("slug",slug);
  if(slug){
    let m=await call("/api/prediction/move/check?slug="+encodeURIComponent(slug));
    ok("move free",m.s===200||m.b?.degraded===true, m.s+" "+(m.b?.movement_quality||m.b?.note||""));
    let l=await call("/api/prediction/liquidity/check?slug="+encodeURIComponent(slug)+"&amount_usd=100&probability=0.6");
    ok("liquidity free",l.s===200||l.b?.degraded===true,l.s+" verdict="+l.b?.verdict+" exit="+l.b?.exit_verdict+" pressure="+l.b?.book_pressure+" be="+l.b?.breakeven_probability);
    // unpaid full = 402 (dual rail online; locally no CDP secret => Base-only degradation)
    for(const [name,path,amt] of [["odds","/api/prediction/check/full?q=bitcoin","2000"],["move","/api/prediction/move/check/full?slug="+encodeURIComponent(slug),"2000"],["liquidity","/api/prediction/liquidity/check/full?slug="+encodeURIComponent(slug)+"&amount_usd=100","5000"],["size","/api/prediction/size/check/full?probability=0.6&price=0.5&bankroll_usd=1000&fee_rate=0.05","10000"]]){
      let u=await call(path); ok(name+" unpaid 402 amt",u.s===402&&u.b.accepts?.[0]?.amount===amt,u.s+" "+u.b.accepts?.map(a=>a.network+":"+a.amount).join(","));
    }
  }
}
// fake Base signature must not settle (no creds locally => 402/502, no PAYMENT-RESPONSE, no full data)
const b64=o=>Buffer.from(JSON.stringify(o)).toString("base64");
const fake={x402Version:2,accepted:{scheme:"exact",network:"eip155:8453",amount:"2000",asset:"0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",payTo:"0xc97785f7eeabaffde32436842ad4824cb4141f8b",maxTimeoutSeconds:300,extra:{name:"USD Coin",version:"2"}},payload:{signature:"0x"+"00".repeat(65),authorization:{from:"0x1111111111111111111111111111111111111111",to:"0xc97785f7eeabaffde32436842ad4824cb4141f8b",value:"2000",validAfter:"0",validBefore:"9999999999",nonce:"0x"+"11".repeat(32)}}};
r=await call("/api/prediction/check/full?q=bitcoin",{"PAYMENT-SIGNATURE":b64(fake)});
ok("fake sig no settle/no full",r.s!==200 && !r.b?.markets, r.s+" "+(r.b?.error||""));
// non-pilot still single rail locally
r=await call("/api/gas/check/full"); ok("gas 402",r.s===402&&r.b.accepts.length===1);
r=await call("/api/status"); ok("status version",r.b.version==="0.16.1",r.b.version);
r=await call("/openapi.json"); ok("openapi version",r.b.info?.version==="0.16.1",r.b.info?.version);
console.log(fails?("FAILURES "+fails):"ALL PASS"); process.exit(fails?1:0);
