# Superteam Long Tail - AI Agents track submission (draft)

## Project
GroundMemo - Solana Token Due-Diligence Agent

## One-liner
Paste a Solana token mint and get a grounded due-diligence memo where every number traces back to a CoinGecko onchain API field.

## What it does
- Input: Solana token mint address (+ optional wallet pubkey label)
- Fetches live CoinGecko Pro onchain data (Solana network)
- Outputs a memo: price, 24h change, 24h volume, market cap, GT score, holders, mint/freeze authority, top pool/liquidity
- Shows risk hints derived from API fields (not hype)
- Every metric displays its source endpoint + field path; full JSON trace included

## How CoinGecko API is used
- `GET /onchain/simple/networks/solana/token_price/{address}?include_24hr_price_change=true&include_24hr_vol=true&include_market_cap=true`
- `GET /onchain/networks/solana/tokens/{address}/info`
- `GET /onchain/networks/solana/tokens/{address}/pools?page=1`
UI includes CoinGecko attribution.

## How Solana is used
- Targets Solana token mints (`network=solana`) via CoinGecko onchain endpoints.
- Optional Phantom wallet connect stores the user's pubkey as the memo requester label (no custody, no trading, no signing required).

## Why it matters
Fast token checks are noisy. GroundMemo makes the check verifiable: each claim is tied to a real API field, so users can trust or dispute it.

## Run locally
```bash
cp .env.example .env   # add COINGECKO_API_KEY
npm install
npm run dev
# open http://localhost:8787
```

## Demo checklist
- [ ] 3-min video showing mint input -> memo -> source trace -> wallet label (local staged preview only: 17s, needs full recording + public upload link)
- [x] Public GitHub repo link: https://github.com/lovekry19950411-wu/groundmemo
- [x] Runnable demo verified locally 2026-12-14 (health check + live SOL mint memo via CoinGecko Pro)
- [ ] Submit on Superteam Earn before 2026-12-15 23:59 UTC: https://superteam.fun/earn/listing/long-tail-ai-agents-with-coingecko-data/
