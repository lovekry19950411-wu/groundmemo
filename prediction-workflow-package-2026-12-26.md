# Prediction 一條龍 workflow 套餐（2026-12-26 晚）

## 中文白話結論（給使用者）
- 方向照你拍板：專精有真客人的一條線（prediction），賣「一條龍工作流」不是單次店。
- 今晚已在本機做好一支新端點：一次呼叫跑完賠率＋異動＋流動性/出場＋倉位守門，回一個總判斷（verdict）＋一個下一步（next_action）。免費預覽有、付費完整版有、MCP 有、llms/openapi 開頭主推。
- **還沒部署、還沒上新價**：新定價要你拍板。程式裡先寫等值價 US$0.019（四步分開買的總和）；建議套餐價 **US$0.015**（便宜約 21%、省 3 次往返）。你點頭後只改一個常數就走部署流程。
- 測試全過（免費 200、未付 402、假簽名不結算、錯誤輸入講清楚）；延遲實測 workflow 約 0.65–1.25 秒 vs 四步依序約 3.06 秒（並行跑）。

## 1. 有付費的客群長什麼樣（證據，誠實小樣本）
- 真外部收入：**6 筆、共 0.012 USDC、5 位付款者，全部買 prediction 賠率店（每筆 US$0.002、Base）**。其餘 28 間店外部付費 0（自付結算不算收入）。
- 回購：首批 3 位付款者中已有 1 位回購（6 筆 / 5 人）；新增 2 筆在 2026-12-25 15:17、12-26 06:21 台北，皆 prediction 各 0.002。
- attach 現況：move（0.002）/ liquidity（0.005）/ size（0.01）**尚無外部付費**——客人只買了第一步。套餐的目的就是把單客從 0.002 拉到整條（0.015–0.019，7.5–9.5 倍），不用先找新客人。
- 客群推論（標明是推論）：買家是程式（x402 自動付、不讀文件），在預測市場事件附近需要賠率的 agent；原始賠率是紅海（156 家、最低 0.001），我們被踩到不代表獨特。能賣的是交易前判斷：賠率能不能用、進得去出得來嗎、扣完費用還剩多少 edge、下多少不爆。
- 誠實邊界：n=6 只證明「有人買賠率」，不證明套餐有人買。兩週看 attach（出現第 1 筆 workflow/move/liquidity/size 外部付費）與回購，沒動靜就停損（照 prediction-onestop-plan 既有條件）。

## 2. 套餐設計（已實作本機）
- 端點：免費 `GET /api/prediction/workflow/check?slug=<slug>|q=<keyword>[&amount_usd=100&probability=0.6&bankroll_usd=1000&max_loss_pct=2&outcome=]`；付費同路徑加 `/full`，一次付款回四段完整版。
- 一次回：`verdict`（proceed_with_caution / caution / avoid_thin / no_edge_after_fees，只講風險不給方向）＋`verdict_reasons`＋單一 `next_action`（含可直接呼叫的 endpoint）＋`summary`（賠率品質、異動品質、流動性/出場、倉位上限）＋`quote` 報價區塊＋`latency_ms`；付費版另給 `sections` 四段完整證據與 source_trace。
- 買家少填：probability/bankroll 可選；fee_rate、滑點、到期天數由流動性段自動補齊。沒給 probability 時倉位段只給保守上限、edge/Kelly 標 needs_probability，不假裝。
- 失敗誠實：單段失敗標 `degraded_sections` 其餘照回；市場查無 404、輸入錯 400 附 usage、全段失敗付費版不結算。host/payTo 不變（Bazaar 保活安全），Base＋Solana USDC 雙軌（kind 已加入 SOL_PILOT_KINDS；本機無 CDP secret 時 402 只列 Base，線上由 facilitator feePayer 補 Solana 軌，同現有四店機制）。
- referral 30% 內建：沿用既有 `?ref=<Base 錢包>` 記帳（accrueReferral 以 kindPrice 計，套餐一筆 0.015 時推薦人累計 0.0045）；自薦/自付排除不變。
- GMEMO 額度：現行 20 次額度只涵蓋 US$0.002 店，odds/move 單買自動套用（持幣 ≥10,000）。**workflow 扣額度是條款變更，今晚沒改、待拍板**：建議「10 次額度換 1 次 workflow」（額度面值 0.002×10=0.020 ≈ 套餐價，20 次額度 = 2 次完整 workflow 免費，帳算得清）。持幣折扣仍未啟用（not_active_until_liquidity），不宣稱。

### 定價數學（提案，待拍板）
| 方案 | 價格 | vs 分開買 0.019 | 說明 |
|---|---|---|---|
| 分開買四步（現況） | 0.019 | — | 0.002+0.002+0.005+0.01，4 次往返、4 次簽名 |
| A 等值一鍵（程式現值） | 0.019 | 0% | 只省往返，買家付費理由弱 |
| **B 建議套餐價** | **0.015** | **−21%（省 0.004）** | 省錢＋省 3 次往返；單客仍是只買賠率的 7.5 倍 |
| C 深折扣 | 0.012 | −37% | 太早降，先用 B 驗 attach，兩週沒動靜再降 |

- 推薦 B：買家研究結論是「付費理由寫省步驟」；0.015 同時給得出省錢數字。程式常數 WORKFLOW_PRICE_USD/WORKFLOW_AMOUNT 改兩行即切換。
- 收入情境（假設非預測）：每週 5 位付款者、1 位買套餐 B 其餘只買賠率 → 0.015+0.002×4=0.023/週（現況同人數 0.010）。金額仍小，不吹。

## 3. 今晚實作了什麼 / 沒做什麼
已做（本機 worker.js，0.16.7 備份在 /tmp/worker-0.16.7-backup.js）：
- workflow 端點（免費＋付費骨架、雙軌 kind、funnel 計數自動涵蓋）、verdict/next_action、並行四段、錯誤訊息附 usage 與修法。
- 英文銷售文案前置：llms.txt 開頭（第 16 字元處）與 openapi x-guidance 第一句都是「ONE CALL BEFORE YOU TRADE」；402 resource description、MCP 工具描述同主軸。
- MCP：新免費工具 groundmemo_prediction_workflow_check（共 34 工具）＋full_check kind=prediction_workflow；well-known 資源清單加 workflow。
- 測試 `test-prediction-workflow.mjs` 全過：免費 200（verdict=caution、degraded=[]）、未付 402 金額 19000/payTo 不變/bazaar+builder-code 齊、裸路徑 402（目錄探測）、假簽名不結算無收據、錯金額 402、未知 slug 404、壞輸入 400、MCP 免費＋未付挑戰、既有 odds/gas 402 未受影響。
- 延遲：workflow 653–1250ms vs 四步依序 3062ms（本機實測，Polymarket 免費源）。

沒做（等拍板/另案）：
- **未部署**：新價（0.015）與額度條款（10 次換 1 次）要使用者拍板；且零收入店縮編另有代理在審，今晚部署會跟縮編結果打架。拍板後流程：改常數→部署 groundmemo-muse（KV 分段、secrets 保留）→線上驗證免費 200/未付 402 雙軌/假簽名不結算→查 Bazaar/PayAI 收錄新資源→starter/skill 範例改主推 workflow。
- resolution 第 30 間、事件組合風險：照既有報告順序，workflow 有外部付費再加。

## 4. 次入口：agent-ready launch 怎麼餵 prediction 客人
發幣一條龍（agent-ready-launch-onestop-2026-12-26.md）是輔助入口不是主線：開發者用我們的一鍵確認＋簽名前檢查把幣做成 agent-ready，之後他的 agent 自然進我們的檢查生態——登記表讓 agent 認真 mint、空投/額度/referral 把人留住、橋補 USDC、最後日常重複消費落在 prediction workflow（賠率→異動→流動性→倉位）。發幣是一次性門票，workflow 才是重複收入；宣傳時 launch 影片結尾導向 workflow 免費預覽即可，不另開戰線、不跟免費發幣工具拚價格。

## 5. 推銷一句（English, outcome-first）
> One call before your agent trades a prediction market: odds quality, movement, entry+exit slippage, fee-adjusted breakeven and a size cap — one verdict, one next action, failed calls not charged.

---

## English summary (for other AIs / external)
GroundMemo is specializing in its only externally-proven line: prediction-market pre-trade checks (6 settled external payments, 0.012 USDC, 5 payers, all on the US$0.002 odds endpoint; movement/liquidity/size steps have no external payment yet). New one-stop workflow package, implemented locally and fully tested but NOT deployed pending owner pricing decision: `GET /api/prediction/workflow/check` (free preview) and `/full` (one x402 payment, Base or Solana USDC) run odds + movement quality + entry/exit liquidity + fee-adjusted size guardrail in parallel and return one verdict (proceed_with_caution/caution/avoid_thin/no_edge_after_fees) plus one next_action. Per-call sum is US$0.019; proposed bundle price US$0.015 (~21% off, one round trip instead of four). Referral 30% via ?ref= is built in; GMEMO trial credits auto-apply today on the US$0.002 odds/movement steps (workflow credit terms proposed: 10 credits per workflow, pending decision); holder discount not active until liquidity. Latency measured 0.65–1.25s vs 3.06s sequential. No direction, no orders, no custody, failed calls not charged.
