# awesome-x402 投稿草稿（xpaysh/awesome-x402）

狀態（2026-12-22）：官方 GitHub 連接器 fork 被擋（403 Resource not accessible by integration）；改開 issue 投稿，結果見 PROGRESS.md。建議分類：Ecosystem Projects → DeFi & Finance，附在該分類最後一行。

## 建議加入 README 的一行

```markdown
- [GroundMemo](https://groundmemo-muse.lovekry19950411.workers.dev) - Token due-diligence memos for AI agents: free Solana/Base risk score + top red flags; full memo (all red flags with reasons, holder concentration, LP detail, per-pool detail, contract/Token-2022 checks, source trace) for US$0.05 via x402 (Base USDC). OpenAPI + MCP endpoint, no API key. ([GitHub](https://github.com/lovekry19950411-wu/groundmemo)) ([Discovery](https://groundmemo-muse.lovekry19950411.workers.dev/.well-known/x402))
```

## Issue 標題

Add GroundMemo - Solana/Base token due-diligence API (x402, US$0.05)

## Issue 內文

## Add GroundMemo

**What:** GroundMemo, a live x402 pay-per-call token due-diligence API for AI agents covering Solana and Base tokens.

Suggested line for **Ecosystem Projects → DeFi & Finance** (append at the end of the category): (見上方一行)

**Why:** Pre-trade verification is a thin category in the x402 ecosystem. GroundMemo is live on Base mainnet (x402 v2, exact scheme, US$0.05 in Base USDC, settled via Coinbase CDP facilitator), indexed by Agentic.Market/Bazaar and x402scan, with free endpoints, OpenAPI discovery (`/openapi.json`), `/.well-known/x402`, `/llms.txt`, and a remote MCP endpoint (`POST /mcp`).

**Quality checklist:**
- [x] Resource is live and actively maintained
- [x] Links tested (service, GitHub, discovery)
- [x] Follows the `[Name](link) - Description.` format
- [x] Not already in the list (searched README for "GroundMemo")

Note: opening as an issue because our GitHub integration cannot fork this repo (403 Resource not accessible by integration). Happy to send a PR instead if preferred.
