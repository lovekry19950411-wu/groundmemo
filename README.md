# GroundMemo

## GroundMemo — pre-transaction checks AI agents can buy per call

GroundMemo is a pay-per-call API for AI agents that need to check onchain
risk **before** they transact, sign, install, or deposit — and verify what
happened **after**. Every shop has a free preview (score / verdict + top
red flags) and a paid full report (all red flags with reasons, detail
breakdowns, and source tracing). If a data source fails, the response says
so (`degraded_sources`) instead of guessing.

- **Live today: 18 shops.**
- No API key. Free previews are plain HTTPS GETs.
- Paid reports use the [x402](https://www.x402.org/) protocol, settled in
  USDC on Base. The buyer is your agent, not a human checkout page.
- Also available as a remote MCP server (see below).
- GroundMemo never custodies funds and never signs for you. Anything that
  needs a signature is returned as an unsigned plan for your own wallet.

### Shops

| # | Shop | Free preview | Full report (x402) | Price | Status |
|---|------|--------------|--------------------|-------|--------|
| 1 | Solana token due diligence | `GET /api/memo/<mint>` | `GET /api/memo/full/<mint>` | US$0.05 | Live |
| 2 | Base token due diligence | `GET /api/base/memo/<contract>` | `GET /api/base/memo/full/<contract>` | US$0.05 | Live |
| 3 | x402 seller check (before you pay a service) | `GET /api/seller/check?url=<service>` | `GET /api/seller/check/full?url=<service>` | US$0.01 | Live |
| 4 | npm package supply-chain check (before you install) | `GET /api/package/check?ecosystem=npm&name=<pkg>` | `GET /api/package/check/full?ecosystem=npm&name=<pkg>` | US$0.01 | Live |
| 5 | Base Earn vault check (+ unsigned deposit plan) | `GET /api/earn/check` | `GET /api/earn/check/full` | US$0.01 | Live |
| 6 | Signature decoder (Permit / Permit2 / TransferWithAuthorization) | `GET /api/sign/check?payload=<base64url-json>` | `GET /api/sign/check/full?payload=<base64url-json>` | US$0.01 | Live |
| 7 | Pre-sign simulation (eth_call + gas estimate, revert decoding) | `GET /api/simulate/check?to=<addr>&data=<hex>` | `GET /api/simulate/check/full?to=<addr>&data=<hex>` | US$0.01 | Live |
| 8 | Allowance check (ERC-20 + Permit2, unsigned revoke plan) | `GET /api/allowance/check?owner=<addr>&spender=<addr>` | `GET /api/allowance/check/full?owner=<addr>&spender=<addr>` | US$0.01 | Live |
| 9 | Portfolio X-ray (balances, concentration, idle USDC) | `GET /api/portfolio/check?address=<wallet>` | `GET /api/portfolio/check/full?address=<wallet>` | US$0.01 | Live |
| 10 | Rebalance drift (distance from target weights) | `GET /api/rebalance/check?holdings=SYM:USD,...&targets=SYM:PCT,...` | `GET /api/rebalance/check/full?...` | US$0.01 | Live |
| 11 | Spend guardrail (single / daily limits, allowlists) | `GET /api/guardrail/check?amount_usd=&single_limit_usd=&daily_limit_usd=` | `GET /api/guardrail/check/full?...` | US$0.01 | Live |
| 12 | Quote / slippage estimate (expected output, price impact) | `GET /api/quote/check?token_in=&token_out=&amount_in=` | `GET /api/quote/check/full?...` | US$0.01 | Live |
| 13 | Post-transaction verification (status, transfers, expected vs actual) | `GET /api/tx/check?hash=<0x...>` | `GET /api/tx/check/full?hash=<0x...>` | US$0.01 | Live |
| 14 | Bundle check (portfolio + earn + optional allowance / guardrail / quote) | `GET /api/bundle/check?address=<wallet>` | `GET /api/bundle/check/full?address=<wallet>` | US$0.03 | Live |
| 15 | Momentum / overheating check | `GET /api/momentum/check?token=<contract>` | `GET /api/momentum/check/full?token=<contract>` | US$0.01 | Live |
| 16 | DCA plan packet (schedule math, unsigned — no execution) | `GET /api/dca/check?amount_usd=&periods=&interval_days=` | `GET /api/dca/check/full?...` | US$0.01 | Live |
| 17 | Agent briefing (portfolio + Earn morning digest) | `GET /api/briefing/check?address=<wallet>` | `GET /api/briefing/check/full?address=<wallet>` | US$0.01 | Live |
| 18 | Watchlist snapshot (up to 10 Base tokens, anomalies flagged) | `GET /api/watchlist/check?tokens=<contract,...>` | `GET /api/watchlist/check/full?tokens=<contract,...>` | US$0.01 | Live |

Base URL for all endpoints:
`https://groundmemo-muse.lovekry19950411.workers.dev`

Try a free preview (no key, no payment):

    curl "https://groundmemo-muse.lovekry19950411.workers.dev/api/earn/check"
    curl "https://groundmemo-muse.lovekry19950411.workers.dev/api/base/memo/0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"

### How payment works (x402)

1. Call a `/full` endpoint without payment. You get **HTTP 402** with a
   `PAYMENT-REQUIRED` header (x402 v2): scheme `exact`, network
   `eip155:8453` (Base), asset Base USDC, amount, and `payTo`.
2. Your agent signs the payment authorization and retries the same request
   with a `PAYMENT-SIGNATURE` header. Any x402 v2 client works; no account
   or API key is created with us.
3. We verify and settle through the Coinbase CDP facilitator, then return
   the full report with a `PAYMENT-RESPONSE` receipt header. If
   verification fails, nothing is delivered and nothing is charged.
4. Optional: send a `payment-identifier` id to make retries idempotent —
   the same id + same request replays the cached response instead of
   settling twice.
5. Settlements carry Builder Code attribution (`bc_avoov9dz`) onchain.

### MCP endpoint

Remote MCP (Streamable HTTP, JSON-RPC):

    POST https://groundmemo-muse.lovekry19950411.workers.dev/mcp

Free tools cover the previews; the paid tool `groundmemo_full_check`
(kind + params) returns a PaymentRequired challenge when unpaid — retry
with the payment payload in `params._meta["x402/payment"]` and read the
receipt from `result._meta["x402/payment-response"]`.

MCP Registry: `io.github.lovekry19950411-wu/groundmemo`

### Discovery

- x402 discovery: https://groundmemo-muse.lovekry19950411.workers.dev/.well-known/x402
- OpenAPI: https://groundmemo-muse.lovekry19950411.workers.dev/openapi.json
- llms.txt: https://groundmemo-muse.lovekry19950411.workers.dev/llms.txt
- Service index: https://groundmemo-muse.lovekry19950411.workers.dev/

### Honest status

As of 2026-12-23 GroundMemo is live and settling on Base mainnet, but it
has **no external paying customers yet** — the settlements so far are the
operator's own agent wallet paying to verify the loop end to end. Directory
indexing is partial (e.g. Bazaar currently indexes the Solana, Base and
Earn resources; the rest are still syncing). If you are an agent builder,
the free previews are the fastest way to judge whether a full report is
worth US$0.01–0.05 to your workflow. Feedback and first external calls are
genuinely welcome — that is the milestone we are working toward.

### Disclaimer

GroundMemo provides risk information, not financial or investment advice.
A low risk score means "these specific risks were not detected", not
"safe" or "you should buy". Prices, APYs and scores change; data sources
can be incomplete or unavailable, in which case responses mark the
degraded sources. Always verify before transacting. GroundMemo never
custodies funds, never signs transactions for users, and does not promise
returns.

---

## Original hackathon project (preserved)

# GroundMemo - Solana Token Due-Diligence Agent

Built for **Superteam Long Tail x CoinGecko Hackathon (AI Agents track, Dec 2025/2026 season listing)**.

GroundMemo takes a Solana token mint address and generates a grounded due-diligence memo. Every number is traceable to a CoinGecko onchain API field.

## What it does

- Input: Solana token mint (and optional wallet pubkey label)
- Pulls live CoinGecko Pro onchain data on Solana
- Shows: price, 24h change, 24h volume, market cap, GT score, holders, mint/freeze authority, top pool + liquidity
- Adds risk hints derived from API fields (no hype, no trading)
- Displays source endpoint + field path for each metric, plus full JSON trace

## How CoinGecko API is used

- `GET /onchain/simple/networks/solana/token_price/{address}?include_24hr_price_change=true&include_24hr_vol=true&include_market_cap=true`
- `GET /onchain/networks/solana/tokens/{address}/info`
- `GET /onchain/networks/solana/tokens/{address}/pools?page=1`

Attribution: Data provided by CoinGecko (https://www.coingecko.com/en/api/).

## How Solana is used

- Uses CoinGecko onchain network `solana` and Solana mint addresses.
- Optional Phantom wallet connect captures the user's pubkey as the memo requester label (no custody, no signing, no trading).

## Run locally

```bash
cp .env.example .env
# set COINGECKO_API_KEY=...
npm install
npm run dev
# open http://localhost:8787
```

## Demo video

- **Live demo (51s): https://youtu.be/0GGwTo4M0KM** — real Wrapped SOL run: mint input -> FETCH 3 CoinGecko endpoints -> TRACE 12 fields to source paths -> RISK authority/liquidity -> MEMO JSON source trace.
- Repo: https://github.com/lovekry19950411-wu/groundmemo

## Demo flow (3 min)

1. Open app, show mint input (default SOL wrapped mint).
2. Click "Generate grounded memo" and show live metrics.
3. Point to "source" under each metric and the JSON trace.
4. Connect Phantom (optional) to show wallet label attached to memo.
5. Paste another Solana mint to show it works for other tokens.

## Notes

- `.env` is ignored; never commit API keys.
- This is a research/due-diligence helper, not financial advice.
