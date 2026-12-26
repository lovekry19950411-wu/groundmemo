# Bridge/flow monetization scenario (2026-12-26 night)

## 中文白話結論（給使用者）
- 你今晚講清楚的原意：**賺錢流過鏈的手續費，不是賺檢查費**。檢查店是入口和信任（真錢證明：prediction 賠率 6 筆 / 0.012 USDC / 5 人），橋才是收入引擎。
- 橋其實已經上線（0.16.2 起，Relay 整合、10bps 揭露、買家自簽、不保管），不是今晚才建。今晚做的是：(1) 實測抓到兩個真 bug 並在本機修好（線上 quote 回 app fee 0.1 但 amount_usd=null、還誤報「沒收到抽成」；request_id 抓不到導致 status 連結是空的）；(2) 把 prediction workflow 的 next_action 接上橋——買家錢在錯的鏈時，下一步直接給預填好的橋報價連結；(3) 寫好場景文案與數學。
- **今晚沒部署、沒對外宣傳**。10bps 本來就是你 12-26 拍板過的（DECISIONS 有紀錄），但照今晚指示，對外主推前再跟你確認一次；修復＋workflow 導流要跟 workflow 定價（0.015 待拍板）同一批部署。
- 數學：10bps 在 $100 / $1,000 / $10,000 = **$0.10 / $1 / $10**。對比檢查費 $0.002–0.019：一筆 $100 橋 = 50 次賠率檢查；一筆 $1,000 橋 = 500 次。檢查負責把 agent 帶進門，橋負責收錢流的錢。

## The scenario (English copy, for agents / external)
**Your agent found the trade. Its USDC is on the wrong chain.**

1. **Check first (cents).** One call before you trade:
   `GET /api/prediction/workflow/check?q=<keyword>&amount_usd=100&probability=0.6&bankroll_usd=1000`
   Odds quality, movement quality, entry+exit slippage, fee-adjusted breakeven and a size cap — one verdict, one next_action. Free preview; full workflow one x402 payment (Base or Solana USDC).
2. **Tell it where the money sits.** Add `&funds_chain=base&trade_chain=solana&sender=<wallet>&recipient=<wallet>`.
   If the chains differ and the verdict did not reject the trade, `next_action` becomes `bridge_usdc_to_trade_chain` with a prefilled free quote URL. If the verdict is `avoid_thin` / `no_edge_after_fees`, we do **not** push the bridge — fix size or edge first. (That refusal is the trust product.)
3. **Bridge quote (free, bps on dollars).**
   `GET /api/bridge/quote?from=base&to=solana&amount_usd=100&sender=<wallet>&recipient=<wallet>`
   Returns net out, minimum out, full fee breakdown, and the unsigned Relay steps. GroundMemo earns a disclosed **10bps (0.10%) of input value**, included in the quote total, accrued off-chain in USDC at Relay. You sign with your own wallet — no custody, no signing by GroundMemo, no advancing funds.
4. **Poll, then trade.** `GET /api/bridge/status?request_id=<id>` until `success`, verify the recipient balance, re-check movement, then your own order decision. GroundMemo places no orders and gives no direction.

Worked example (live quote, 2026-12-26, no money moved): 100 USDC Base→Solana → net out **99.849961**, minimum out 97.852962, total cost 0.150039 (15bps all-in), of which GroundMemo app fee **0.10** (10bps) and the rest Relay/solver/gas. Earlier 25bps test quote: out 99.696598, app fee 0.25 — 10bps is the working price to stay competitive vs calling Relay direct.

## Revenue math (10bps vs check fees)
| Flow | GroundMemo earns | vs odds check ($0.002) | vs workflow ($0.015 proposed) |
|---|---|---|---|
| $100 bridge | $0.10 | 50× | ~7× |
| $1,000 bridge | $1.00 | 500× | ~67× |
| $10,000 bridge | $10.00 | 5,000× | ~667× |
| 6 external check payments to date | $0.012 total | — | — |

One $1,000 top-up earns more than 80× all external check revenue so far. Checks are the funnel; flow is the business. Small amounts are warned in-product: under $5 fixed bridge cost dominates (a $0.10 test arrived as 0.022246) — top up once, then pay many micro-calls; never bridge per $0.002 call.

## Why not call Relay direct? (honest comparison)
Relay direct is fine and we say so in error messages. Routing through GroundMemo buys the bundle around the quote:
- **Bundled pre-trade check**: the workflow verdict gates the bridge — we refuse to push flow into a thin/no-edge trade. Relay direct will happily bridge you into a bad position.
- **Whitelist validation**: USDC Base↔Solana only, canonical token addresses hardcoded; wrong-chain sender/recipient addresses are rejected with 400 before any quote (fake-token and wrong-chain routes cannot be quoted through us).
- **Delivery details handled by the route**: Solana USDC ATA creation on delivery and permit/approval steps are returned as unsigned steps in order (agents holding USDC but no gas get the permit path when Relay offers it); status polling with plain-language meaning and "never double-deposit" guardrails.
- **One next_action chain**: check → bridge → status → re-check, prefilled URLs at every step, MCP tools (`groundmemo_bridge_quote` / `groundmemo_bridge_status`) for agent frameworks.
- **Referral**: 30% referral accrual applies to settled paid checks brought via `?ref=` today. A bridge app-fee referral split is **not implemented** — proposed later (share part of the 10bps) only with owner decision; do not advertise it yet.
- **Price of the bundle**: the disclosed 10bps. On $100 that is $0.10 for the check-gated, validated, prefilled flow. Agents that value none of that should call Relay direct; we would rather say that than hide the fee.

## What was built/tested tonight (local, not deployed)
- Found by live production quote (100 USDC Base→Solana): `fees.groundmemo_app_fee.amount_usd` was `null` (Relay v3 omits amountUsd, sends amountFormatted) → false `app_fee_not_collected` warning; `request_id` was `null` (v3 steps are flat `step.check`, code only read v2 `items[]`) → empty status link. Both fixed in `worker/worker.js` (feeUsd fallback, flat+nested step scan).
- Workflow funding leg: optional `funds_chain`/`trade_chain`/`sender`/`recipient`/`bridge_amount_usd`; all-or-none validation (partial = 400, wrong-chain address = 400, bridge amount <1 = 400); `next_action=bridge_usdc_to_trade_chain` with prefilled quote URL + bps/recipient disclosure + `after_bridge` step; rejected verdicts get `funding.bridge_note` instead of a push. MCP schema + arg passthrough updated.
- Tests `test-bridge-flow.mjs` ALL PASS (local handler, live Relay v2 quote): 100 USDC quote app fee 0.09998 USD / formatted 0.1, bps+recipient disclosed, net out 99.84994, no false warning, request_id extracted, unsigned steps; bad inputs 400×4; workflow funding wiring (caution → bridge), same-chain no bridge, partial/wrong-chain/bad-amount 400, plain workflow unchanged, MCP schema, prediction 402 regression. Existing `test-prediction-workflow.mjs` still ALL PASS.
- No signing, no sending, no spending, no custody, no yield promises. Quote-only.

## Deploy instructions (when owner confirms 10bps promotion + workflow price)
1. Confirm: 10bps external promotion, workflow price (0.015 proposed vs 0.019 in code), GMEMO workflow credit terms.
2. Deploy `worker/worker.js` to `groundmemo-muse` only (D1/KV segmented staging, secrets keep_bindings incl. RELAY_API_KEY name-only check, staging cleanup) — same flow as 0.16.7.
3. Online verify: bridge quote 100 → app fee amount_usd ≈0.10, no false warning, request_id + status_check present; bad input 400; workflow with funding params → next_action bridge; prediction unpaid 402 dual-rail; fake signature no settle.
4. Only then promote externally (llms/openapi already mention bridge; add flow scenario line + outreach one-liner below). Verify first real app-fee accrual via Relay `/requests/v3` (RELAY_API_KEY) and `/app-fees/<recipient>/balances`; claim periodically.

## Outreach one-liner (English)
> Your agent found the trade but its USDC is on the wrong chain: GroundMemo checks the market first (one call, cents), then routes a free bridge quote with a disclosed 10bps fee and unsigned steps you sign yourself — no custody, and we won't push the bridge if the trade itself is thin or has no edge after fees.
