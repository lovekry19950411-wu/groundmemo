# GroundMemo 免費推廣包（2026-12-23）

> 用途：GitHub README、X、awesome-x402、目錄維護與 MCP 描述的**草稿素材庫**。
> 本檔只準備文案：**不發文、不改 GitHub、不部署、不花錢**。任何對外發布前，先經使用者確認，並重新驗證當天上線狀態。

## 誠實基準（所有文案共用，不要改掉）

- **已上線：十四間店。** Solana／Base 代幣盡調各 US$0.05；seller／package／earn／sign／simulate／allowance／portfolio／rebalance／guardrail／quote／tx 各 US$0.01；bundle US$0.03。以上皆為付費完整版價格，每間都有免費簡版。
- **即將新增：四間店。** momentum／dca／briefing／watchlist，規劃各 US$0.01。**尚未上線**，文案只能寫 “coming soon / next”，不可寫成已可用；下方 endpoint 路徑是依現有命名慣例的**暫定路徑**，上線時以實際部署為準再更新。
- 合計對外說法：**「14 live + 4 coming soon = 18」**，不要直接宣稱「18 間已上線」。
- **尚無外部付費客戶**（截至 2026-12-23）。目前鏈上結算是營運方用代理錢包自付驗證付款迴路（收款累計約 0.24 USDC），不是外部收入，不要吹噓成 traction／revenue。
- 目錄索引不完整：Bazaar 目前只索引 Solana／Base／Earn 三個資源，其餘在 processing／待同步（詳見第 4 節）。不要宣稱十四／十八間都已被任何目錄索引。
- 紅線：非投資建議、不保證賺錢、不保管資金、不代簽；APY／價格／分數都會變動，資料源失敗時降級標明、不假裝完整。

服務網址：<https://groundmemo-muse.lovekry19950411.workers.dev>
GitHub：<https://github.com/lovekry19950411-wu/groundmemo>

---

> **2026-12-23 更新：P1 四店已上線並各完成首筆自付結算，十八間全 live。** 下方草稿寫於上線前（14 live + 4 coming soon），發文/投稿前把數字改為 18 live、刪 coming soon；README 版已更新十八間並推上 GitHub。收款累計 0.28 USDC 全自付，尚無外部付費。

## 1) GitHub README 草稿段落（英文，只寫草稿、不要直接改 GitHub）

中文說明：下面整段可貼進 groundmemo repo README（建議放在專案介紹之後、開發說明之前）。表格含十八間（14 live + 4 coming soon 分開標示）、免費 endpoint、x402 付款方式、MCP endpoint、discovery 連結、非投資建議與「尚無外部付費」的誠實標示。貼上前把日期更新為發布日；四間新店上線後，把 Status 改為 Live 並確認實際路徑。

```markdown
## GroundMemo — pre-transaction checks AI agents can buy per call

GroundMemo is a pay-per-call API for AI agents that need to check onchain
risk **before** they transact, sign, install, or deposit — and verify what
happened **after**. Every shop has a free preview (score / verdict + top
red flags) and a paid full report (all red flags with reasons, detail
breakdowns, and source tracing). If a data source fails, the response says
so (`degraded_sources`) instead of guessing.

- **Live today: 14 shops. Coming soon: 4 more (18 total).**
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
| 15 | Momentum / overheating check | `GET /api/momentum/check` (planned) | `GET /api/momentum/check/full` (planned) | US$0.01 planned | Coming soon |
| 16 | DCA plan packet (schedule math, unsigned — no execution) | `GET /api/dca/check` (planned) | `GET /api/dca/check/full` (planned) | US$0.01 planned | Coming soon |
| 17 | Agent briefing (periodic market / portfolio snapshot digest) | `GET /api/briefing/check` (planned) | `GET /api/briefing/check/full` (planned) | US$0.01 planned | Coming soon |
| 18 | Watchlist snapshot (tracked tokens / wallets, what changed) | `GET /api/watchlist/check` (planned) | `GET /api/watchlist/check/full` (planned) | US$0.01 planned | Coming soon |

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
```

---

## 2) X 推文草稿 3 版（不發，等使用者確認）

中文說明：三版都只講「14 間上線 + 4 間即將新增」、誠實寫尚無外部付費（thread 版），不保證賺錢、不給投資建議。Tag 建議見每版下方；原則是**最多 tag 1–2 個相關帳號**，不要一次 tag 一排（像垃圾訊息、也可能被限流）。已知的 Base 生態管道（見 `base-listing.md` 查證）：`@baseposting`（每日生態新聞，標記不保證收錄）、`@buildonbase`（官方公告）、`@BaseAPAC`（APAC 區域帳號，中英版或區域放大時用）。x402／Coinbase 相關帳號發文前再當場確認正確 handle，不要憑記憶 tag。

### 2A. 英文短版（單則）

```text
Your AI agent is about to transact on Base. Did it check first?

GroundMemo: 14 live pay-per-call checks for agents — token & vault due diligence, seller/package checks, signature decoding, simulation, allowances, portfolio, post-tx verification.

Free preview. Full report US$0.01–0.05 via x402. No API key, no custody.

https://groundmemo-muse.lovekry19950411.workers.dev
```

- Tag 建議：結尾加 `@baseposting` 一個即可；或改 `#x402 #Base` hashtag 二選一，不要全上。
- 若四間新店已上線，把 `14 live` 改 `18 live` 並刪掉 coming soon 相關字眼（本版沒寫 coming soon，可直接改數字，但先驗證真的上線）。

### 2B. 中英版（單則）

```text
給 AI agent 用的交易前檢查店，開到第 14 間了。

GroundMemo — pre-transaction checks your agent buys per call:
代幣/Vault 盡調、賣家與套件檢查、簽名解讀、模擬、授權、持倉、交易後驗證。
免費簡版先看，完整版 US$0.01–0.05，x402 付款、不用 API key、不保管資金。
momentum / DCA / briefing / watchlist 即將新增。

https://groundmemo-muse.lovekry19950411.workers.dev
```

- Tag 建議：`@BaseAPAC` 或 `@baseposting` 擇一；中文圈轉發靠內容本身，不靠 tag。
- 注意：X 單則字數以英文為準計算較寬鬆，但貼上前看一下是否超字數、連結是否正確展開。

### 2C. Thread 版（英文，6 則）

```text
1/ AI agents can already pay for APIs with x402. The missing piece: checking risk before they pay, sign, install, or deposit.

That's what I'm building with GroundMemo — pay-per-call checks for agents on Base. 🧵
```

```text
2/ Live today: 14 shops, each with a free preview and a paid full report.

Token due diligence (Solana + Base, US$0.05), x402 seller check, npm package check, Earn vault check, signature decoder, pre-sign simulation, allowance check (US$0.01 each)…
```

```text
3/ …portfolio X-ray, rebalance drift, spend guardrail, quote/slippage estimate, post-transaction verification (US$0.01 each), and a bundle check that runs several at once (US$0.03).

Next: momentum, DCA plan, briefing, watchlist.
```

```text
4/ How it works: free preview is a plain GET, no API key. Full report returns HTTP 402 (x402 v2, Base USDC); your agent signs, retries, gets the report + receipt. Failed verification = no delivery, no charge.

Also a remote MCP server: POST /mcp
```

```text
5/ Honest status: it's live and settling on Base mainnet, but no external paying customers yet — settlements so far are my own agent wallet verifying the loop. Directory indexing is still syncing.

Building in public until the first external call lands.
```

```text
6/ If you build agents that touch funds: try a free preview and tell me what's missing.

https://groundmemo-muse.lovekry19950411.workers.dev
Discovery: /.well-known/x402 · OpenAPI: /openapi.json
Not financial advice. No custody, no signing for users.
```

- Tag 建議：只在第 1 則或第 6 則 tag `@baseposting` 一次；thread 中間不要重複 tag。
- 配圖建議（免費）：用既有範例截圖（`groundmemo-sample.png`）或免費 endpoint 回應截圖；不要用收益／APY 大字圖，避免被看成投資招攬。
- 發布時機建議：四間新店上線當天發 thread 版（把 2/3 則改成 18 live）；現在先發短版或中英版暖身即可，避免同內容連發。


---

## 3) awesome-x402 投稿更新草稿

中文說明：既有草稿在 `awesome-x402-submission.md`（2026-12-22，只有 Solana／Base 兩間的版本）。本節是更新版，反映十四間上線 + 四間即將新增。投稿原則：**只宣稱已上線的十四間**，四間 coming soon 最多在 issue 內文提一句 roadmap，不要寫進 README 那一行（維護者審核時點連結查不到會被退）。

### 先前卡關紀錄（不要重蹈）

- 官方 GitHub 連接器 fork `xpaysh/awesome-x402` 被擋：`403 Resource not accessible by integration`。
- 改開 issue 投稿：送出時核准逾時（approval_expired），**動作未執行、issue 沒有送出**。所以目前 awesome-x402 上沒有我們的投稿，不要對外宣稱已投稿／已收錄。

### 建議加入 README 的一行（更新版，十四間 live）

建議分類沿用舊草稿：Ecosystem Projects → DeFi & Finance，附在該分類最後一行；送出前先看當時 README 分類是否已調整（若新增 AI Agents／Tools 類，改放更貼切的分類）。

```markdown
- [GroundMemo](https://groundmemo-muse.lovekry19950411.workers.dev) - Pre-transaction checks AI agents buy per call: 14 live shops (Solana/Base token due diligence US$0.05; x402 seller, npm package, Base Earn vault, signature, simulation, allowance, portfolio, rebalance, guardrail, quote and post-tx checks US$0.01; bundle US$0.03), each with a free preview, paid in Base USDC via x402. OpenAPI + remote MCP endpoint, no API key, no custody. ([GitHub](https://github.com/lovekry19950411-wu/groundmemo)) ([Discovery](https://groundmemo-muse.lovekry19950411.workers.dev/.well-known/x402))
```

四間新店（momentum／dca／briefing／watchlist）上線後，把 `14 live shops` 改為 `18 live shops` 並在括號清單補上四個名稱，再送出或更新。

### Issue 標題（更新版）

```text
Add GroundMemo - pre-transaction checks for AI agents (x402, 14 live shops)
```

### Issue 內文（更新版）

```markdown
## Add GroundMemo

**What:** GroundMemo, a live x402 pay-per-call API of pre-transaction
checks for AI agents — 14 shops live today, 4 more in progress
(momentum, DCA plan, briefing, watchlist).

Suggested line for **Ecosystem Projects → DeFi & Finance** (append at the
end of the category):

- [GroundMemo](https://groundmemo-muse.lovekry19950411.workers.dev) - Pre-transaction checks AI agents buy per call: 14 live shops (Solana/Base token due diligence US$0.05; x402 seller, npm package, Base Earn vault, signature, simulation, allowance, portfolio, rebalance, guardrail, quote and post-tx checks US$0.01; bundle US$0.03), each with a free preview, paid in Base USDC via x402. OpenAPI + remote MCP endpoint, no API key, no custody. ([GitHub](https://github.com/lovekry19950411-wu/groundmemo)) ([Discovery](https://groundmemo-muse.lovekry19950411.workers.dev/.well-known/x402))

**Why:** Pre-trade verification is a thin category in the x402 ecosystem.
GroundMemo is live on Base mainnet (x402 v2, exact scheme, settled via
Coinbase CDP facilitator, Builder Code attribution on settlements), with
free preview endpoints, OpenAPI discovery (`/openapi.json`),
`/.well-known/x402`, `/llms.txt`, and a remote MCP endpoint (`POST /mcp`,
also published in the MCP Registry as
`io.github.lovekry19950411-wu/groundmemo`). Honest status: no external
paying customers yet; settlements so far are the operator's own agent
wallet verifying the loop. Bazaar currently indexes our Solana, Base and
Earn resources; the newer shops are still syncing.

**Quality checklist:**
- [x] Resource is live and actively maintained
- [x] Links tested (service, GitHub, discovery)
- [x] Follows the `[Name](link) - Description.` format
- [x] Not already in the list (searched README for "GroundMemo")

Note: opening as an issue because our GitHub integration cannot fork this
repo (403 Resource not accessible by integration). Happy to send a PR
instead if preferred.
```

### 下一步送法選項（全部免費，擇一；送出前需使用者點頭）

| 選項 | 做法 | 優點 | 缺點／注意 |
|------|------|------|------------|
| A. 使用者手動 fork + PR（推薦） | 使用者在 GitHub 網頁 fork `xpaysh/awesome-x402`，編輯 README 把上面一行加到分類最後，開 PR | 最符合 awesome 清單慣例、審核最快；繞過整合 403 | 要使用者本人操作 GitHub 網頁幾分鐘；PR 內文可直接貼 issue 內文的 Why 段 |
| B. 重送 issue（核准要在場） | 用官方連接器開 issue 貼上面內文，送出當下使用者盯著核准卡馬上點 | 使用者不用手動編輯 | 上次就是核准逾時沒送出；維護者可能仍要求改 PR |
| C. 等十八間全上線再送 | 四間新店上線、目錄同步較完整後，用 18 live 版一次送 | 數字最完整、不用之後再改一行 | 延後曝光；若新店延期，投稿跟著拖 |
| D. 先在社群管道曝光、投稿後補 | 先發 X（第 2 節）與目錄保活（第 4 節），awesome 投稿排下一個里程碑 | 不卡在單一管道 | awesome-x402 是 x402 圈子重要入口，拖太久可惜 |

建議順序：**A（手動 PR）優先**；使用者沒空操作時用 B，但務必在他醒著、能即時點核准卡時送；C 只在四間新店確定幾天內上線時才值得等。送出前檢查：README 搜尋 GroundMemo 確認未重複、分類名稱與格式對齊當時版本、三個連結點得開、免費 endpoint 回 200。


---

## 4) 目錄清單與狀態（免費下一步 + 保活提醒）

中文說明：狀態以 2026-12-23 查證／任務交接為準，**索引是被動同步、不是我們能直接控制的**；「已上架／已發布」只寫有證據的，「待同步」不要對外講成已索引。所有下一步都免費；唯一可能花錢的是自付結算保活（見保活段），不在免費授權內、要使用者點頭。

| 目錄 | 目前狀態（誠實版） | 免費下一步 | 保活提醒 |
|------|--------------------|------------|----------|
| **Bazaar**（CDP discovery） | 只索引 **Solana／Base／Earn 三個資源**；seller／package／sign／simulate／allowance／portfolio／rebalance／guardrail／quote／tx／bundle 結算時回 `processing`，尚未出現在 search，待非同步同步 | 隔幾天重查 discovery search「GroundMemo」看新資源是否出現；確保 `/.well-known/x402` 與 `/openapi.json` 列全十四間（新店上線後補十八間）、402 回應的 Bazaar extension（info+schema）不缺欄；不要重複投稿或付費加速（沒有這種官方管道就不要信） | **30 天無結算會被目錄移除。** 最近結算 2026-12-23，約 2027-01-22 前要有新結算；建議 2027-01-17 前就檢查（留緩衝） |
| **Agentic.Market** | 先前鏡像到 Solana／Base 兩條 US$0.05，Earn 尚未同步顯示；2026-12-23 公開搜尋查不到 GroundMemo 專頁。**不可宣稱十四／十八間已在此索引** | 被動鏡像為主：保持 discovery 文件正確最新，隔幾天重查專頁與 endpoint 數；若站方有免費提交／claim 入口，送出前先確認是官方管道、需使用者點頭才登入操作 | 同上：靠真實結算與 discovery 新鮮度維持；專頁消失或 endpoint 變少時先查 Bazaar 是否還在，再判斷是同步問題還是被移除 |
| **x402scan** | **已上架**，resource id `4a4d4872-a31c-49f1-a1c7-2e305e7e7fd6`（見下方註）；discovery 檢查曾回 found、來源 openapi | 新店上線後重跑 discovery 檢查，確認資源數跟上；`info.contact` 目前未放私人信箱（用 GitHub 連結），是否公開信箱由使用者決定，不要擅自放 | 保持 `/openapi.json` 與 `/.well-known/x402` 可達且最新；origin 換網域（若日後買網域）要重新註冊／更新，不要假設自動跟隨 |
| **MCP Registry**（官方） | **已發布** `io.github.lovekry19950411-wu/groundmemo`，版本 `0.6.1`，remote 為 `https://groundmemo-muse.lovekry19950411.workers.dev/mcp` | 工具清單或描述更新時發**新版本**（版本不可變，不能改 0.6.1 本身）；描述優化草稿見第 5 節，建議跟四間新店工具一起 bump 版本發布；發布需使用者 GitHub device 授權那一步 | Registry 本身不看結算；但下游（Glama 等）健康檢查會打 MCP endpoint，保持 `POST /mcp` initialize／tools/list 正常回應 |
| **Glama** | **待同步後 claim**：官方說每小時同步 MCP Registry 為 connector、免人工審核；2026-12-23 公開搜尋仍查不到 GroundMemo 的 Glama 頁，**不可宣稱已上 Glama** | 同步出現後由**使用者本人**登入 Glama、連結 GitHub `lovekry19950411-wu`、按 Claim with GitHub（免費自助，個人 namespace 不需 `glama.json`／badge）；claim 後補分類、支援聯絡、Test Profile 驗證類型設 None；付費 Boost（US$49/月）不用。細節見 `glama-claim.md` | claim 後 Glama 每小時健康檢查；描述預設被 Registry 覆蓋，想保留 Glama 版描述要開「Use Glama listing details as the source of truth」 |

註：x402scan resource id 以任務交接的 `4a4d4872-a31c-49f1-a1c7-2e305e7e7fd6` 為準；`PROGRESS.md` 內記的是 `4a4d4872-a31c-49f2-a1c7-2e305e7e7fd6`（中段差一位，49f1 vs 49f2）。對外引用前先上 x402scan 核對正確 id，並把兩處紀錄統一，避免貼錯。

### 保活總提醒（適用所有 x402 目錄）

- 規則：**30 天無結算會被移除**（Bazaar 明文；其他目錄多半跟著 discovery／結算活躍度走）。
- 最近一次結算：2026-12-23。死線約 **2027-01-22**；建議 **2027-01-17 前**檢查一次：若仍無外部付費，再決定是否用代理錢包小額自付一筆保活（US$0.01 店即可）——**自付要花錢，不在「不用錢可持續做」的授權內，需使用者點頭**，且自付結算對外仍要誠實標示、不能講成外部收入。
- 保活輪替建議：每次保活換一間店結算（優先還沒被 Bazaar 索引的店），同時幫新資源觸發同步；結算後隔幾天重查 search 是否新增索引。
- 每週免費檢查清單（5 分鐘）：Bazaar search 資源數、Agentic.Market 專頁、x402scan discovery、MCP Registry 版本、Glama 是否出現；結果記進 `PROGRESS.md`，不要只憑印象對外宣稱。


---

## 5) MCP 目錄描述優化建議文案（server.json description 草稿）

中文說明：現行 `mcp/server.json`（0.6.1）description 是：

```text
Pre-transaction checks for AI agents: tokens, x402 sellers, npm packages, Base Earn vaults.
```

（91 字元；官方 schema 上限 100 字元。）問題：沒帶到現在的賣點——x402 付款方式不在開頭、Base 只出現在 Earn 前面、簽名／模擬／持倉／交易後驗證這些新店完全沒提，搜尋「x402」「Base」「portfolio」的人不容易找到。

### 短版候選（皆 ≤100 字元，擇一）

| 候選 | description | 字元數 | 適合情境 |
|------|-------------|--------|----------|
| **A（推薦）** | `x402 pre-trade checks for AI agents: tokens, sellers, packages, vaults, txs on Base.` | 84 | x402 關鍵字放最前面（目錄搜尋與掃讀都先看到），涵蓋交易前 + 交易後（txs），Base 收尾 |
| B | `Pay-per-call Base risk checks for AI agents via x402: pre-trade, signing, post-tx.` | 82 | 強調按次付費模式與簽名／交易後，適合想跟「免費工具」區隔時 |
| C | `Base pre-trade & post-tx checks for AI agents: tokens, vaults, sellers, packages via x402.` | 90 | Base 放最前面，適合主打 Base 生態曝光時 |

建議用 **A**：跟 README／awesome 投稿的「pre-transaction checks AI agents buy per call」敘事一致，關鍵字密度最高。四間新店上線後短版不用再改（momentum／dca／briefing／watchlist 放長版與工具清單即可，短版塞不下也不該塞）。

### 長版描述（Glama claim 後的 listing／README 用，不受 100 字元限制）

```text
GroundMemo is a remote MCP server of pre-transaction checks that AI agents
buy per call via x402 (Base USDC, no API key). 14 shops live: Solana/Base
token due diligence, x402 seller check, npm package supply-chain check,
Base Earn vault check with unsigned deposit plan, signature decoder,
pre-sign simulation, allowance check, portfolio X-ray, rebalance drift,
spend guardrail, quote/slippage estimate, post-transaction verification,
and a bundle check. Every shop has a free preview tool; the paid
groundmemo_full_check tool returns an x402 PaymentRequired challenge and
settles on retry via params._meta. Coming soon: momentum, DCA plan,
briefing, watchlist. No custody, no signing for users, not financial
advice. Honest status: live on Base mainnet, no external paying customers
yet.
```

### server.json 草稿（下一個版本用，不要改已發布的 0.6.1）

中文說明：MCP Registry 版本不可變，描述更新必須 bump 新版本重新發布（需使用者 GitHub device 授權）。建議等四間新店工具上線時，一次 bump（例如 0.7.0，實際版號以發布當下為準）連同工具清單更新發布，不要為改一句描述單獨發一版。

```json
{
  "$schema": "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
  "description": "x402 pre-trade checks for AI agents: tokens, sellers, packages, vaults, txs on Base.",
  "name": "io.github.lovekry19950411-wu/groundmemo",
  "remotes": [
    {
      "type": "streamable-http",
      "url": "https://groundmemo-muse.lovekry19950411.workers.dev/mcp"
    }
  ],
  "repository": {
    "source": "github",
    "url": "https://github.com/lovekry19950411-wu/groundmemo"
  },
  "title": "GroundMemo",
  "version": "0.7.0",
  "websiteUrl": "https://groundmemo-muse.lovekry19950411.workers.dev"
}
```

發布前檢查：description ≤100 字元、remote URL 打得通（initialize／tools/list 正常）、版號比 0.6.1 新、官方 schema 驗證 VALID；發布後隔約 1 小時查 Glama 是否同步，再走 claim（第 4 節）。

---

## 發布前總檢查清單（任何一節文案對外前）

- [ ] 使用者已確認該則文案（README／X／awesome 投稿／目錄 claim 分開確認，不要一次全放行）。
- [ ] 數字對齊當天事實：幾間 live、幾間 coming soon、價格、尚無外部付費是否仍成立；有第一筆外部付費後，所有文案的 honest status 一起更新。
- [ ] 連結逐一點開：服務首頁、免費 endpoint 回 200、discovery、OpenAPI、GitHub、MCP endpoint。
- [ ] 目錄狀態沒誇大：Bazaar 三資源、Agentic.Market 待同步、Glama 待 claim，不寫「已全面上架各大目錄」。
- [ ] x402scan resource id 已核對（49f1／49f2 差異，見第 4 節註）。
- [ ] 沒有投資建議／收益承諾字眼；APY 若出現，旁邊有浮動與非投資建議標示。
- [ ] 沒有私人信箱、電話、錢包私鑰等不該公開的資訊；收款地址是公開資訊可寫，但文案裡不需要就不放。
- [ ] 全部免費管道：不買 Boost、不買「保證上架」服務、不付費排程發文工具。
