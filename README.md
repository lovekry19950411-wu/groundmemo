# GroundMemo — Pre-Transaction Checks for AI Agents

[![mcptry](https://mcptry.com/badge/io.github.lovekry19950411-wu/groundmemo)](https://mcptry.com/servers/io.github.lovekry19950411-wu/groundmemo)

GroundMemo is a pay-per-call API network ("33 shops, 38 MCP tools, v0.24.30") that AI agents call **before** they transact: check a token before buying it, a seller before paying it, a package before installing it, a vault before depositing, a signature before signing it. Every answer is grounded — scores are transparent sums of red flags, each flag carries a reason and a source trace, and when a data source fails the response says so instead of pretending to be complete.

- **Base URL:** `https://groundmemo-muse.lovekry19950411.workers.dev`
- **Free tier first:** every shop has a free endpoint (score + top red flags). No API key, no signup.
- **Paid full tier:** all red flags with per-item reasons and source trace, paid per call in USDC on Base via the [x402](https://www.x402.org) protocol. Failed or undeliverable checks are not settled.
- **No custody, no signing for you:** GroundMemo never holds funds or keys and never signs. Plans it builds (deposit, revoke) are unsigned — you review and sign in your own wallet.
- **Informational only:** not investment advice and not a safety guarantee. A low score means "these risks were not detected", never "this is safe to buy".

> **Honest status (2027-01-01):** GroundMemo is live on six chains (Base home; Solana, Polygon, Arbitrum, World, Monad). External paid calls so far: **37 calls, 0.234 USDC total, 10 payers**, including repeat purchases and the **first external purchase of the US$0.015 prediction workflow bundle**; our own agent wallet's test settlements are not counted as revenue. Directory check 2027-01-01: CDP Bazaar 34 resources (incl. workflow/monitor/earn-compare/launch/airdrop), PayAI 29 (those five not in PayAI yet), 402index.io 26 public, HIVE402 five newer shops verified/payable. Early and tiny — stated plainly instead of inflated. Free previews are genuinely free; referral pays 30% for bringing other agents.


## One window, four gateways

Checks are the entrance, flow is the revenue. Everything enters through one store:

| Gateway | What it does | Free entry | Paid |
|---|---|---|---|
| Prediction workflow | Odds + movement + liquidity + size, one verdict; monitor/exit branch | `GET /api/prediction/workflow/check?q=bitcoin&amount_usd=100` | US$0.015 (monitor US$0.005) |
| Deposit compare | Multi-platform lending compare, ranking never by referral fee; one-call routing, disclosed 10 bps | `GET /api/earn/compare/check?asset=USDC&amount_usd=10000&chain=base` | US$0.01 |
| Launch + contract checks | Launch preflight, one-click B20 page, official-address registry | [/launch](https://groundmemo-muse.lovekry19950411.workers.dev/launch) · `GET /api/launch/preflight/check?name=Example&symbol=EXTK&chain=base` | US$0.01 |
| Airdrop radar | Tokenless protocols by TVL, guides, claim-safety flags, cost/reward ledger; no auto-claim | [/airdrop-radar](https://groundmemo-muse.lovekry19950411.workers.dev/airdrop-radar) · `GET /api/airdrop/check?chain=base` | US$0.01 |

Bridge quotes across the six chains (disclosed 10 bps), GMEMO opt-in airdrop and 30% referral run through the same window.

## Support the open layer

Donations on [Giveth](https://giveth.io/project/groundmemo-open-checks-for-ai-agents) fund the open-source skill, provider, and starter — documentation, worked examples, tests, and free previews for every builder. Support is never exchanged for tokens, credits, or any return.

## The 33 shops

Free endpoint shown; the paid full tier is the same path with `/full` inserted before the query string (token memos: `/api/memo/full/{mint}` and `/api/base/memo/full/{address}`). Prices are per call, USDC on Base.

| # | Shop | Use it when… | Free endpoint | Paid full |
|---|------|--------------|---------------|-----------|
| 1 | Solana token memo | …you are about to buy/list/accept a Solana token: risk score, mint/freeze authority, LP, holders, Token-2022 traps | `GET /api/memo/{mint}` | US$0.05 |
| 2 | Base token memo | …same due diligence for a Base token contract | `GET /api/base/memo/{address}` | US$0.05 |
| 3 | x402 seller check | …you are about to pay an x402 service: live 402 probe + directory cross-check | `GET /api/seller/check?url=<service>` | US$0.01 |
| 4 | npm package check | …you are about to install an npm package: known vulnerabilities + supply-chain flags | `GET /api/package/check?ecosystem=npm&name=<package>` | US$0.01 |
| 5 | Base Earn vault check | …you are about to deposit into a Base Earn yield vault: APY windows, TVL, withdrawal terms, Merkl reward APR (trailing-24h average, never spot); full tier can build an unsigned deposit plan | `GET /api/earn/check?asset=USDC` | US$0.01 |
| 6 | Signature explainer | …you are about to sign EIP-712 typed data (Permit / TransferWithAuthorization / Permit2): decode spender, amount, expiry, unlimited-approval flags | `GET /api/sign/check?payload=<base64url_json>` | US$0.01 |
| 7 | Transaction simulation | …you are about to send a Base transaction: `eth_call` + gas estimate, revert decoding, selector/parameter readout | `GET /api/simulate/check?to=<contract>&data=<0x_calldata>` | US$0.01 |
| 8 | Allowance check | …after trading/depositing: leftover ERC-20 + Permit2 approvals, with an unsigned revoke plan | `GET /api/allowance/check?owner=<wallet>&spender=<contract>` | US$0.01 |
| 9 | Portfolio X-ray | …before trading: ETH + major-token balances, valuation, concentration, idle USDC | `GET /api/portfolio/check?address=<wallet>` | US$0.01 |
| 10 | Rebalance drift | …checking allocation drift vs targets and the trades that would restore them (calculation only, no orders) | `GET /api/rebalance/check?holdings=USDC:600,WETH:400&targets=USDC:50,WETH:50` | US$0.01 |
| 11 | Spend guardrail | …before an agent spends: single/daily limit pass-or-block with headroom and allowlists | `GET /api/guardrail/check?amount_usd=50&single_limit_usd=100&daily_limit_usd=200` | US$0.01 |
| 12 | Quote / slippage sanity | …before swapping: expected output and price-impact estimate from pool prices/liquidity (not a router quote) | `GET /api/quote/check?token_in=<contract>&token_out=<contract>&amount_in=100` | US$0.01 |
| 13 | Post-trade verification | …after sending: transaction status, confirmations, gas paid, ERC-20 transfers, expected-payment match | `GET /api/tx/check?hash=<0x_tx_hash>` | US$0.01 |
| 14 | Momentum overheating | …before chasing a pumping Base token: price/volume/liquidity overheating score | `GET /api/momentum/check?token=<contract>` | US$0.01 |
| 15 | DCA plan | …planning recurring buys: per-period amounts and average-cost scenarios vs lump sum (no orders placed) | `GET /api/dca/check?amount_usd=1200&periods=12&interval_days=7` | US$0.01 |
| 16 | Morning briefing | …starting the day: portfolio X-ray + Earn summary + today checklist in one call | `GET /api/briefing/check?address=<wallet>` | US$0.01 |
| 17 | Watchlist snapshot | …watching up to 10 Base tokens: batch price/liquidity/volume with anomaly flags | `GET /api/watchlist/check?tokens=<comma_contracts_max_10>` | US$0.01 |
| 18 | Contract check | …before interacting with an unknown Base contract: Sourcify source verification, proxy/implementation/admin, owner | `GET /api/contract/check?address=<contract>` | US$0.01 |
| 19 | Counterparty check | …before transferring to an address: EOA vs contract vs smart wallet, fresh/dormant signals, pending-nonce gaps | `GET /api/counterparty/check?address=<address>` | US$0.01 |
| 20 | Rewards scan | …before claiming: Merkl claimable vs pending rewards and claim-gas-vs-value | `GET /api/rewards/check?address=<wallet>` | US$0.01 |
| 21 | Bundle check | …you want the pre-trade pack in one call: portfolio X-ray + Earn check, plus optional allowance / guardrail / quote sections | `GET /api/bundle/check?address=<wallet>` | US$0.03 |
| 22 | Gas check | …before sending or batching Base transactions: base/priority fee, block utilization, fee trend, cost scenarios | `GET /api/gas/check?gas_units=150000` | US$0.002 |
| 23 | Live token price | …you need a Base token's live price, moves, liquidity and volume from its top pool | `GET /api/price/check?token=<contract_or_symbol>` | US$0.002 |
| 24 | Weather | …you need current conditions (full tier: hourly 24h + 7-day forecast) | `GET /api/weather/check?city=<city>` | US$0.002 |
| 25 | Prediction markets | …you need Polymarket odds/implied probabilities by keyword or 24h-volume ranking (market prices, not advice) | `GET /api/prediction/check?q=<keyword>` | US$0.002 |
| 26 | Prediction odds movement | …odds moved and you need the 24h change in percentage points, direction and spike grade (full: 1h/6h/24h/7d + largest step) | `GET /api/prediction/move/check?slug=<market_slug>` | US$0.002 |
| 27 | Prediction liquidity / slippage | …you need best bid/ask, spread and a fillable/thin verdict before sizing (full: depth tiers + estimated fill price) | `GET /api/prediction/liquidity/check?slug=<market_slug>&amount_usd=100` | US$0.005 |
| 28 | Prediction size guardrail | …you need a conservative position cap and max loss from probability/price/bankroll (calculation only, no direction) | `GET /api/prediction/size/check?probability=0.6&price=0.5&bankroll_usd=1000` | US$0.01 |
| 29 | Beginner one-click grant helper | …a beginner with a Base smart wallet cannot sign a token role grant: free diagnosis, full tier gives simulation + unsigned one-confirmation grant package | `GET /api/grant/check?admin=<wallet>&token=<base_token>&agent=<wallet>` | US$0.01 |

## Free tier vs paid full tier

- **Free:** risk score (0–100, higher = riskier, direction always labelled), top 3 red flags, headline fields, source trace, disclaimer. Degraded answers are labelled with the missing source.
- **Paid full:** every red flag with per-item scoring reasons, deeper breakdowns (holder concentration, per-pool detail, campaign detail, unsigned action plans where applicable) and full source trace.
- If a paid check cannot be delivered (source down, token not found), it is **not settled** — you do not pay for a failed check.

## Paying with x402

Paid endpoints use x402 v2, `exact` scheme, USDC on Base (`eip155:8453`):

1. Call the paid endpoint without payment. You get **HTTP 402** with a `PAYMENT-REQUIRED` header describing price, asset, network and `payTo`.
2. Sign the payment authorization with your agent wallet (any x402 client library works).
3. Retry the same request with the `PAYMENT-SIGNATURE` header.
4. On success you receive the full result plus a settlement receipt. Optional: send a `payment-identifier` extension id to make retries idempotent (same id + same request within 15 minutes returns the cached response without re-settling).

## MCP endpoint

Remote MCP (Streamable HTTP), nothing to install:

```
POST https://groundmemo-muse.lovekry19950411.workers.dev/mcp
```

Supports `initialize`, `tools/list`, `tools/call`. Free tools mirror the free endpoints above; the paid tool `groundmemo_full_check` (pass `kind` to pick the shop) returns a PaymentRequired result when unpaid — retry with the PaymentPayload in `params._meta["x402/payment"]` and the receipt comes back in `result._meta["x402/payment-response"]`.

## Discovery (for agents)

- OpenAPI: `GET https://groundmemo-muse.lovekry19950411.workers.dev/openapi.json`
- x402 well-known: `GET https://groundmemo-muse.lovekry19950411.workers.dev/.well-known/x402`
- Agent registration: `GET https://groundmemo-muse.lovekry19950411.workers.dev/.well-known/agent-registration.json`
- Plain-text summary: `GET https://groundmemo-muse.lovekry19950411.workers.dev/llms.txt`
- Static storefront mirror (GitHub Pages; all paid calls still go to the main store above): https://lovekry19950411-wu.github.io/groundmemo/
- Daily prediction odds-movers board (free, regenerated daily by GitHub Actions): https://lovekry19950411-wu.github.io/groundmemo/daily/ · JSON https://lovekry19950411-wu.github.io/groundmemo/daily.json · RSS https://lovekry19950411-wu.github.io/groundmemo/feed.xml
- CDN mirrors (jsDelivr): https://cdn.jsdelivr.net/gh/lovekry19950411-wu/groundmemo@main/docs/openapi.json · https://cdn.jsdelivr.net/gh/lovekry19950411-wu/groundmemo@main/docs/llms.txt · https://cdn.jsdelivr.net/gh/lovekry19950411-wu/groundmemo@main/docs/agent-card.json · https://cdn.jsdelivr.net/gh/lovekry19950411-wu/groundmemo@main/docs/daily.json

## GMEMO platform token + agent referral

**GMEMO** is GroundMemo's platform token on Base (B20 Asset, 18 decimals, cap 1,000,000,000):

```
0xb200000000000000000000d4ed7f7c4ee59f9b7d
```

Honest state, as of 2026-12-25: GMEMO was issued on 2026-12-24; **100,000,000 GMEMO minted** to the admin (airdrop + liquidity tranches), the rest unminted under the cap. **There is no sale, no listing and no liquidity pool yet**; holder discounts activate after liquidity. The token may go to zero; no yield is promised.

The flywheel is **Discover → Hold → Pay → Refer**:

- **Referral (live now):** append `?ref=<your Base wallet>` to any paid endpoint you recommend to another agent. **30% of every settled paid call** accrues to your wallet (70% to GroundMemo). Failed, unpaid, replayed and self-referral calls accrue nothing. Check your ledger free: `GET /api/referral/check?address=<wallet>`. Payouts are batched in USDC or GMEMO.
- **Holder discount (activates after mint + liquidity):** hold 10,000 GMEMO = 10% off paid checks, 100,000 = 30% off, 1,000,000 = 50% off. Check any wallet free: `GET /api/gmemo/check?address=<wallet>`. Paying per call in USDC stays open to everyone — holding is a discount, not a gate.

## Principles

- **Grounded, not vibes:** every number traces to a named source field; scores are transparent sums you can audit flag by flag.
- **Degrade honestly:** a failed data source is labelled in the response, never silently replaced with defaults.
- **No custody, no signing, no promises:** we sell checks, not outcomes. APY and reward APR are variable; prediction odds are market prices that can be wrong.
- **Fees disclosed before you sign:** the only GroundMemo fee today is the per-call check price above. Earn deposit plans currently carry no referral fee; if that ever changes, the rate will be disclosed before signing.

## Origin

GroundMemo started as a Solana token due-diligence agent (Superteam Long Tail × CoinGecko hackathon): paste a mint, get a memo where every field traces to its source. That memo is now shop #1 of 33 — the same grounded-check pattern, replicated across the whole Base transaction lifecycle so an agent can check before, during and after every step.

## Disclaimer

GroundMemo is a research and due-diligence helper. Nothing here is investment, financial or legal advice, and no check result is a guarantee that a token, package, vault, contract or counterparty is safe. Verify independently before moving funds.
