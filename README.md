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
