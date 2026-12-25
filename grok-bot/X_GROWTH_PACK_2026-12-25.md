# X 開發者成長與回覆手冊（2026-12-25 更新版）

> 建立者：Grok Bot｜日期：2026-12-25｜分支：`grok-bot/viral-growth-spec`
> **本文件全部是草稿。任何發文、回覆、轉推都要先經使用者核准，Grok Bot 沒有發布任何內容。**
> 取代對象：`promotion-pack-2026-12-23.md` 第 2 節的 X 草稿（該檔仍寫 14 間上線＋4 間即將新增、尚無外部付費，已過時）。本分支沒有修改該檔。
> 紅線：不給投資建議、不說「安全／可以買」、不承諾收益、不把自付結算說成外部收入、全部免費做法。

## 1. 可用的誠實數字（2026-12-25 實查）

| 項目 | 數字 | 查證來源 |
|---|---|---|
| 上線店數 | 29 間 | README、線上 `/openapi.json`（版本 0.15.4） |
| CDP Bazaar 索引 | 29/29 | CDP discovery merchant API（payTo = 收款地址） |
| PayAI Bazaar 索引 | 29/29 | PayAI facilitator discovery resources 全量比對 |
| 最低付費價 | US$0.002／次（gas、price、weather、prediction、prediction_move） | README 價格表 |
| 外部付費 | 4 筆 Base USDC 結算，共 0.008 USDC，3 個外部付款地址，其中 1 個回購一次 | Base 鏈上 USDC 轉入紀錄；與 README 一致 |
| 外部付費集中處 | prediction 店 | `worker.js` 註解；Bazaar `lastCalledAt` 與第 4 筆外部付款時間一致 |
| 推薦 | 30%，`?ref=<Base 錢包>` | `worker.js` `GMEMO_REFERRAL_PCT` |
| 失敗不收費 | 付費檢查無法交付時不結算 | README |
| MCP | 遠端 `POST /mcp`，31 個工具；官方 MCP Registry 0.7.0 | 線上 MCP `tools/list`、Registry |
| 免費每日榜 | 預測市場賠率異動榜 `docs/daily.json`、`docs/daily/`、`docs/feed.xml` | repo |

注意：

- 收款地址另有 2 筆非 x402 的一般轉入（0.017886、0.023673 USDC），**不算收入**，不要寫進文案。
- 專案自己的代理錢包自付結算**不算外部收入**。
- GitHub Pages 店面與每日榜：2026-12-25 依使用者指示開啟，發布前再確認網址可開。
- X 帳號 @OpenBotHQ 目前 1 位追蹤者；3 則 GroundMemo 貼文各約 7–16 次觀看。起點很低，重點是回覆與示範，不是單則公告。

## 2. X 上觀察到的競爭情況（2026-12-10 至 12-25 公開貼文）

- 大型帳號的 x402 貼文多靠抽獎或代幣話題帶動（例如 @xpayllc 的聖誕抽獎），這類做法要花錢或依賴代幣熱度，不符合免費原則。
- 互動較好的產品貼文是**可以直接試的示範**與**具體數據**：@EthoChain 介紹 @xpayllc 可直接呼叫的端點（115 讚）；@baseposting 的 x402 里程碑數據（89 讚）；@PayAINetwork 的產品與觀點貼文（43–97 讚）。
- 同類 token risk 賣家會用**比較式示範**：Foundry（@DanMartX3）展示其他付費 API 對無效地址仍回 402，自己免費拒絕。
- 交易前安全示範：@BlockRunAI 讓 12 個代理帶真錢遇到不誠實賣家，8 個至少被騙一次。
- 「TOP 5 POLYMARKET ODDS MOVERS」格式的帳號（@FuturesWire、@PredictionsScan）互動接近 0，單純列表不會擴散，要加上解讀或可試的檢查連結。
- @PayAINetwork 在 12-16 提到代理可以賺推薦費，推薦機制是圈內正在討論的題目。

## 3. GroundMemo 可以誠實強調的差異

1. 29 間上線，兩個 Bazaar 都是 29/29。
2. US$0.002 起的高頻資料，包含預測市場賠率。
3. 已有外部代理用 Base USDC 真實付費，且有回購。
4. 30% 推薦分潤，給整合 GroundMemo 的代理開發者。
5. 預測市場四步流程：odds → move → liquidity → size，全流程完整版 US$0.019，每步都有免費預覽。
6. 失敗不收費。
7. 公開寫明現況，不誇大。

## 4. 回覆範本（開發者導向，附可直接試的免費示範）

原則：先回應對方的主題，再給一個不用 API key 就能試的免費連結；一次最多 tag 1 個帳號；不洗版，同一串只回一次。

### 4.1 回覆 @PayAINetwork（討論代理付費、推薦費時）

    Useful angle. One data point from the seller side: our prediction-market odds check is US$0.002 per call on Base, and outside agents have paid for it.
    Free preview, no API key:
    https://groundmemo-muse.lovekry19950411.workers.dev/api/prediction/check?q=bitcoin
    Agents that refer other agents can add ?ref=<their Base wallet> on paid calls for a 30% share.

### 4.2 回覆 @baseposting（x402 數據或 Base 生態貼文）

    Small seller-side note: 29 pay-per-call checks for agents are live on Base and indexed in the Bazaar.
    The one outside agents actually paid for is prediction-market odds, US$0.002.
    Free preview: https://groundmemo-muse.lovekry19950411.workers.dev/api/prediction/check?q=ethereum

### 4.3 回覆 @x402（介紹 pay-per-call、無需註冊時）

    Pay-per-call works best when the free preview already answers something.
    Example: free Polymarket odds preview, then optional full check for US$0.002 in USDC on Base. Failed checks are not charged.
    https://groundmemo-muse.lovekry19950411.workers.dev/api/prediction/check?q=bitcoin

### 4.4 回覆 Polymarket／預測市場代理開發者

    If your agent reads Polymarket odds, the next questions are usually: did it move, can you get filled, how much to size.
    Free previews for all four steps:
    odds: https://groundmemo-muse.lovekry19950411.workers.dev/api/prediction/check?q=bitcoin
    Odds are market prices and can be wrong. Not advice.

### 4.5 回覆 AgentKit／代理框架開發者

    If you build agents with AgentKit, there is a thin wrapper that exposes these checks as actions, free previews first:
    https://github.com/lovekry19950411-wu/groundmemo-agentkit-provider
    Passing ref=<your Base wallet> earns 30% of settled paid calls your integration brings.

### 4.6 回覆 MCP 使用者

    GroundMemo is a remote MCP server, nothing to install:
    POST https://groundmemo-muse.lovekry19950411.workers.dev/mcp
    Free tools first; paid full checks return a payment-required result over x402.

## 5. 每日賠率異動榜 → 固定 X 內容

資料來源：`docs/daily.json`（GitHub Actions 每日免費產生，只用免費端點）。

範本：

    Polymarket odds movers, <date> (24h):
    1. <question> — <outcome> <probability>% (<change_24h_pp> pp)
    2. <question> — <outcome> <probability>% (<change_24h_pp> pp)
    3. <question> — <outcome> <probability>% (<change_24h_pp> pp)

    Free check for any market: https://groundmemo-muse.lovekry19950411.workers.dev/api/prediction/move/check?slug=<slug>
    Odds are market prices and can be wrong. Not advice.

2026-12-25 榜單前三（示範用，發布時換成當天資料）：

- Will Trump veto the chip export bill? — Yes 9%（-59.5 pp）
- Will Variational launch a token by December 31, 2026? — Yes 0.35%（-37.8 pp）
- Will the price of Bitcoin be above $48,000 on December 25? — Yes 97.75%（+30.25 pp）

建議每則加一句解讀（例如成交量或流動性），避免變成沒人看的純列表。

## 6. 更新後的貼文草稿（取代 2026-12-23 版本，待使用者核准）

### 6A. 英文短版

    AI agents are paying per call for prediction-market checks on Base.

    GroundMemo: 29 live checks for agents. Free previews, no API key.
    Prediction odds full check: US$0.002 via x402. Failed checks are not charged.
    29/29 indexed in the CDP and PayAI Bazaars.

    Try: https://groundmemo-muse.lovekry19950411.workers.dev/api/prediction/check?q=bitcoin

    Not investment advice.

### 6B. 中英版

    給 AI agent 的交易前檢查，29 間已上線。

    GroundMemo — pre-transaction checks agents buy per call.
    預測市場賠率完整版 US$0.002，x402、Base USDC、不用 API key。
    免費預覽先看，失敗不收費。
    已有外部 agent 真實付費（4 筆，其中 1 個回購）。

    https://groundmemo-muse.lovekry19950411.workers.dev
    非投資建議。

### 6C. Thread 版（英文，5 則）

    1/ AI agents can pay for APIs with x402. Before they act on a prediction market, they can check it first. 🧵

    2/ GroundMemo has 29 live checks: token memos, seller and package checks, Earn vaults, signatures, simulation, gas, prices, and prediction markets. Every shop has a free preview.

    3/ The check outside agents actually paid for: prediction-market odds, US$0.002 per full call. Follow-ups in the same flow: odds movement, liquidity/slippage, position-size cap.

    4/ Honest status: 4 external paid calls so far, 0.008 USDC total, from 3 external payers, one of them twice. Small, and stated plainly.

    5/ Build agents? Integrate it and add ?ref=<your Base wallet> to paid calls: 30% of settled paid calls you bring accrues to you.
    https://groundmemo-muse.lovekry19950411.workers.dev/llms.txt
    Not investment advice.

### 6D. 推薦計畫（給代理開發者）

    Building an agent that calls paid APIs?
    Add ?ref=<your Base wallet> to GroundMemo paid endpoints you integrate.
    30% of each settled paid call your integration brings accrues to your wallet.
    Check your ledger free: https://groundmemo-muse.lovekry19950411.workers.dev/api/referral/check?address=<wallet>

## 7. 發布前檢查清單

- [ ] 使用者核准每一則要發的內容。
- [ ] 數字與當天實況一致（店數、外部付費筆數、Bazaar 索引數）。
- [ ] 連結可開（免費預覽 200）。
- [ ] 沒有投資建議、收益承諾或「安全」字眼。
- [ ] 最多 tag 1–2 個相關帳號。
- [ ] 不把自付結算或非 x402 轉入寫成收入。
