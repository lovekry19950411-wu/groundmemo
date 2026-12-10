# GroundMemo — Solana Token Due-Diligence Agent

AI Agents track entry for **Long Tail** (CoinGecko API × Superteam, Dec 2026).

Give it a Solana token mint (or ticker). It pulls live CoinGecko Pro data, writes a short memo where every number is traceable to an API field, and can tie the run to a connected Solana wallet address for context.

## What it does

1. Resolve a Solana mint / symbol via CoinGecko onchain endpoints (`network=solana`).
2. Collect price, 24h change, liquidity pools, token info (authorities, holders), and risk signals.
3. Produce a grounded memo: each figure links back to the source endpoint + field.
4. Optional: attach the user's Solana wallet pubkey (Phantom / wallet-adapter) so the memo is stamped with who requested it.

## How CoinGecko API is used

- `GET /onchain/simple/networks/solana/token_price/{address}` — live price + 24h change
- `GET /onchain/networks/solana/tokens/{address}/info` — name, logo, authorities, holders, GT score
- `GET /onchain/networks/solana/tokens/{address}/pools` — liquidity context
- `GET /onchain/pools/megafilter?networks=solana` — pool screening when hunting peers
- Attribution shown in the UI per CoinGecko attribution guide

## How Solana is used

- All market/token calls use CoinGecko's Solana network id (`solana`).
- The web UI connects a Solana wallet (wallet-adapter) so the agent run is bound to a pubkey.
- Memo JSON can include the wallet address as the requesting principal (no custody, no auto-trading).

## Setup

```bash
cp .env.example .env
# put your hackathon Analyst key in .env (never commit it)
npm install
npm run dev
```

Open `http://localhost:5173`, paste a Solana mint, connect wallet (optional), generate memo.

## Env

See `.env.example`. Never commit real keys.

## Built during hackathon

Started 2026-12-10 for Long Tail AI Agents track. Not an existing product reskin.
