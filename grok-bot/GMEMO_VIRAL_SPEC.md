# GMEMO 傳下去解鎖＋預測市場流程鏈 病毒式成長規格（提案）

> 建立者：Grok Bot｜日期：2026-12-25｜分支：`grok-bot/viral-growth-spec`
> 狀態：**規格提案，尚未實作。** 標示「**提案，需使用者決定**」的數字在使用者拍板前不要寫進程式。
> 原則：100% 免費、零 LP 成本（不需要流動性池）、不保管資金、不代簽、不給投資建議、不承諾收益。

## 0. 依據的現況（2026-12-25 實查）

- 29 間店已上線；CDP Bazaar 與 PayAI Bazaar 皆索引 29/29。
- 外部付費：鏈上可驗證 4 筆 Base USDC 結算，共 0.008 USDC，3 個外部付款地址，其中 1 個回購一次。4 筆都是 US$0.002。
- `worker/worker.js` 註解（第 5059 行附近）：「Prediction 是唯一被外部 AI 真金買過的店」。CDP Bazaar 上記錄的 `/api/prediction/check/full` 最後付費呼叫時間（2026-12-25 07:17:04 UTC）與第 4 筆外部付款時間一致。
- 推薦：`?ref=<Base 錢包>`，結算成功後推薦人累計 30%（`GMEMO_REFERRAL_PCT = 30`），自推與自付不計，人工批次以 USDC 或 GMEMO 支付。
- GMEMO：`0xb200000000000000000000d4ed7f7c4ee59f9b7d`（Base），已鑄 100,000,000，**沒有流動性池**；持幣折扣「not_active_until_liquidity」。
- 免費試用額度：空投領取者在 US$0.002 店（gas/price/weather/prediction/prediction_move）有 20 次免費完整版，簽章驗證後自動套用、不結算。
- 推薦資訊目前只出現在：付費／額度回應的 `loyalty.referral`、402 schema 的 `ref` 參數說明、`llms.txt`、`/api/gmemo/check`。**免費預覽 JSON、MCP `initialize` instructions、31 個 MCP 工具描述都沒有提到 30% 推薦。**

## 1. GMEMO 鏈上 API Pass＋傳下去解鎖（1 → 5 → 100）

### 1.1 核心想法

GMEMO 當作「API Pass」：持有量決定等級。**升級與解鎖只看真實付費**，不看單純轉帳或持有，避免大量空錢包刷等級（Sybil）。不需要 LP，因為 Pass 的價值是使用權與推薦分潤，不是交易價格。

### 1.2 等級判定（免費，公開 Base RPC）

    balanceOf(wallet) = eth_call to GMEMO 0xb200000000000000000000d4ed7f7c4ee59f9b7d
      data = 0x70a08231 + wallet（左補零至 32 bytes）

沿用現有 `GMEMO_HOLDER_TIERS`：

| 等級 | 持有 GMEMO | 規劃折扣（LP 前不啟用） |
|---|---|---|
| holder | ≥ 10,000 | 10% |
| pro | ≥ 100,000 | 30% |
| whale | ≥ 1,000,000 | 50% |

RPC 失敗時降級：回傳 `tier: "unknown"` 並標明 `gmemo_rpc` 缺源，不套用任何等級優惠，也不假裝是 0（AGENTS.md 第 8 條）。

### 1.3 「真實付費」的定義（防刷的唯一依據）

一次呼叫同時符合以下條件才算 `qualified_paid_call`：

1. x402 結算成功，有 facilitator 回傳的結算交易 hash。
2. 付款金額 ≥ US$0.002（即 atomic ≥ 2000）。
3. 付款人不是 GroundMemo 自付錢包（`GMEMO_SELF_WALLETS`：收款地址與代理測試錢包 `0xf353…d762`）。
4. 不是 `payment-identifier` 重播（重播不再結算，也不計）。
5. 不是免費額度呼叫（`method: "gmemo_free_credit"`，`settled: false`）。

### 1.4 傳下去解鎖規則（門檻皆為提案，需使用者決定）

| 角色 | 觸發條件 | 獎勵（提案） |
|---|---|---|
| 被推薦代理（referred） | 帶 `?ref=<推薦人>` 完成第 1 次 `qualified_paid_call` | 免費試用完整版額度（建議 5 次，限 US$0.002 店） |
| 推薦代理（referrer） | 它推薦的代理累計產生 ≥ 1 筆 `qualified_paid_call` | 維持現行 30% |
| 推薦代理（referrer）升級 | 它推薦的**不同**付款錢包中，有 ≥ 3 個各自完成 ≥ 1 筆 `qualified_paid_call`（提案門檻） | 推薦比例 30% → 40%；免費試用額度上限提高 |
| 第二層 | 不做 | 只算直接推薦，避免多層分潤結構 |

防刷規則：

- 推薦人與被推薦人相同（自推）不計。
- 同一付款錢包只算一次「不同付款錢包」。
- 只計 `qualified_paid_call`；單純轉 GMEMO、單純持有、免費呼叫都不觸發解鎖。
- 每個錢包的免費額度有硬上限，沿用現有 20 次上限的做法。
- 已知限制：現行程式註解寫明「Signed redemption is a v2 TODO」，冒用他人錢包最多只能消耗該錢包的試用額度。升級判定應以**結算時 facilitator 驗證過的付款人**為準，不以請求參數自稱的錢包為準。

### 1.5 1 → 5 → 100 的擴散路徑

1. 1 個外部代理買 prediction 店 → 付費回應的 `loyalty.referral` 給它自己的 `?ref=` 連結。
2. 它把連結帶給其他代理（或整合進自己的工具）→ 被推薦代理首次付費 → 雙方都有紀錄。
3. 推薦代理累積數個不同付費代理後升級 → 更有動機繼續推薦。

每一層都要有真實付費才前進，所以擴散不靠空投刷量。

### 1.6 帳本與儲存

- 沿用現有推薦帳本（`referral_ledger`）與額度帳本（`credit_ledger`），新增欄位建議：`tier_rate_pct`、`qualified_referred_payers`（不同付款錢包數）。
- 0.15.6 已加入 D1 優先、KV 備援的儲存層，但 `wrangler.toml` 沒有 D1 綁定，repo 內也沒有 `d1/schema.sql`；線上 `/api/track` 顯示 `storage: kv`。新欄位要同時支援 KV 備援。
- KV 免費層每日寫入有限（程式註解提到 1k writes/day），計數寫入應維持 best-effort，失敗不影響回應。

## 2. 預測市場流程鏈擴充

### 2.1 錨點

以已被外部代理付費的 `/api/prediction/check/full`（US$0.002）為入口，把後續步驟串成一條鏈。

### 2.2 `next_step_chain`（機器可讀）

現有免費 prediction 回應已有 `next_actions` 與 `prediction_flow`（odds → move → liquidity → size，全流程 US$0.019）。建議新增一個更明確的 `next_step_chain`，補上交易前的 gas／模擬檢查：

    {
      "next_step_chain": {
        "chain": "prediction_odds_to_execution_check",
        "current_step": "odds",
        "steps": [
          { "step": "odds", "free": "/api/prediction/check?q=<keyword>", "paid_full": "/api/prediction/check/full?q=<keyword>", "price_usd": 0.002 },
          { "step": "move", "free": "/api/prediction/move/check?slug=<slug>", "paid_full": "/api/prediction/move/check/full?slug=<slug>", "price_usd": 0.002 },
          { "step": "liquidity", "free": "/api/prediction/liquidity/check?slug=<slug>&amount_usd=100", "paid_full": "/api/prediction/liquidity/check/full?slug=<slug>&amount_usd=100", "price_usd": 0.005 },
          { "step": "size", "free": "/api/prediction/size/check?probability=<p>&price=<price>&bankroll_usd=<n>", "paid_full": "/api/prediction/size/check/full?probability=<p>&price=<price>&bankroll_usd=<n>", "price_usd": 0.01 },
          { "step": "gas", "free": "/api/gas/check", "paid_full": "/api/gas/check/full", "price_usd": 0.002 },
          { "step": "simulation", "free": "/api/simulate/check?to=<contract>&data=<calldata>", "paid_full": "/api/simulate/check/full?to=<contract>&data=<calldata>", "price_usd": 0.01 }
        ],
        "full_chain_total_usd": 0.031,
        "stop_anytime": true,
        "failed_calls_charged": false,
        "note": "Each step has a free preview. Informational only; odds are market prices and can be wrong. Not investment advice."
      }
    }

- `full_chain_total_usd` = 0.002 + 0.002 + 0.005 + 0.01 + 0.002 + 0.01 = **0.031**。
- 保留現有 `prediction_flow`（US$0.019）不動，避免破壞已依賴它的用戶端。
- 每日免費賠率異動榜（`docs/daily.json`）之後可在每筆加上流程鏈入口連結，作為免費內容導流（需另行修改 `scripts/daily-board.mjs`，本分支未改）。

### 2.3 GMEMO 持有者的流程鏈優惠（提案，需使用者決定）

- 提案：GMEMO 達 holder 等級以上、且完成過 ≥ 1 筆 `qualified_paid_call` 的錢包，同一條鏈的 US$0.002 步驟可用免費試用額度折抵。
- 不以 GMEMO 直接折抵 USDC 價格，因為持幣折扣在 LP 前不啟用（README 已公開說明）。
- 不承諾任何收益。

## 3. 機器可讀的推薦＋GMEMO metadata 規格

目的：讓呼叫免費預覽或 MCP 的代理也能看到推薦計畫，而不只是已付費的代理。以下片段供負責 Worker 的 AI 在下次部署時加入 `worker.js`，**本分支沒有修改 `worker.js`**。

### 3.1 共用物件

    {
      "referral_program": {
        "rate_pct": 30,
        "param": "ref",
        "how": "Append ?ref=<your Base wallet> to any paid GroundMemo endpoint URL you share with another agent. 30% of each settled paid call they make accrues to your wallet.",
        "applies_to": "paid endpoints only",
        "excluded": ["self_referral", "groundmemo_self_pay", "failed_or_unpaid", "idempotent_replay"],
        "ledger_check": "https://groundmemo-muse.lovekry19950411.workers.dev/api/referral/check?address=<your Base wallet>",
        "payout": "Batched manually in USDC or GMEMO."
      },
      "gmemo": {
        "token": "0xb200000000000000000000d4ed7f7c4ee59f9b7d",
        "chain": "base",
        "holder_check": "https://groundmemo-muse.lovekry19950411.workers.dev/api/gmemo/check?address=<wallet>",
        "holder_discount_status": "not_active_until_liquidity",
        "note": "No sale, no listing, no liquidity pool. No yield or return promised."
      }
    }

若第 1.4 節的 40% 升級未獲使用者核准，`rate_pct` 維持 30。

### 3.2 免費預覽回應

在每個免費預覽 JSON 頂層加入 `referral_program`（與可選的 `gmemo`）。prediction 類免費回應另外加入第 2.2 節的 `next_step_chain`。

    // 範例：免費預覽回應組裝處
    return json({ ...freeBody, referral_program: REFERRAL_PROGRAM, gmemo: GMEMO_META });

### 3.3 402 回應

402 的 schema 已宣告 `ref` 參數。建議在 402 JSON body 頂層也加 `referral_program`，讓還沒付款、正在判斷是否購買的代理也能讀到。不要改動 `accepts` 內容，避免影響 facilitator 驗證。

### 3.4 MCP

- `initialize` 回應的 `instructions` 末尾加一句：
  `"Referral: append ?ref=<your Base wallet> to paid endpoints you share; 30% of each settled paid call accrues to you. Ledger: GET /api/referral/check?address=<wallet>."`
- 每個工具描述末尾加：`" Referral: ?ref=<your Base wallet> earns 30% of settled paid calls you bring."`
- `groundmemo_full_check` 的 `inputSchema.properties` 加可選參數：

    "ref": { "type": "string", "pattern": "^0x[0-9a-fA-F]{40}$", "description": "Optional referrer Base wallet; 30% of the settled call accrues to it. Self-referral excluded." }

  伺服器端把 `ref` 轉成等同 URL 上的 `?ref=`，沿用現有 `parseReferral` 驗證與自推排除。

### 3.5 `prediction-agent-starter`（另一個 repo，本分支不修改）

- 讀取 `GROUNDMEMO_REF` 環境變數，付費呼叫時附加 `?ref=`。
- 印出回應中的 `referral_program` 與 `next_step_chain`。
- 可選排程迴圈範例（免費預覽，不付款）：

    // 範例：每小時跑一次免費流程，付費步驟由使用者自己的預算政策決定
    const REF = process.env.GROUNDMEMO_REF || "";
    async function loop() {
      const odds = await get("/api/prediction/check?q=" + encodeURIComponent(query));
      console.log(JSON.stringify({ next_step_chain: odds.next_step_chain, referral_program: odds.referral_program }));
    }
    setInterval(loop, 60 * 60 * 1000);

### 3.6 `groundmemo-agentkit-provider`（另一個 repo，本分支不修改）

- 在 action 描述末尾加：`"Integrators can pass ref to earn 30% of settled paid calls their integration brings."`
- `ref` 目前只附加在付費呼叫上，維持不變。

## 4. 驗證清單（由負責 Worker 的 AI 在 feature 分支執行）

1. 免費預覽 200，且包含 `referral_program`。
2. 未付款付費端點回 402，`accepts` 與金額不變。
3. 假簽名不結算。
4. MCP `tools/list` 正常，`groundmemo_full_check` 帶 `ref` 不影響未付款時的 PaymentRequired 形狀。
5. 自推（ref == payer）不累計。
6. 對外文字不含投資建議或收益承諾。
