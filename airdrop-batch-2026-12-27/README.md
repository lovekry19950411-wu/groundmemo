# GMEMO 空投批次（2026-12-27 更新版，4 位真付費客人）

狀態：**備好，未送出**。使用者在發放頁確認才送；代理不代簽、不保管。
本輪未部署 worker（發幣一條龍施工中，避免衝突），發放頁是獨立 HTML，
下一輪部署時可掛進 worker（如 /airdrop-batch2、/airdrop-solana）或直接給檔案。

## 名單核對（2026-12-27 實查）

| # | 錢包 | 鏈 | 付費 | GMEMO 餘額 | 額度 |
|---|---|---|---|---|---|
| 4 | 0x8ec901f7e2710163387d70950f680f1ea2269d15 | Base | 12/25 15:17 | 0 | 20 已開 |
| 5 | 0x73cc9400bd9f086d7427d3421d79195a68bb1ea4 | Base | 12/26 06:21（21:23 回購，不重給） | 0 | 20 已開 |
| 6 | 0x7722dfae6bbed2fd02dc07455c2f5bf14be25e4a | Base | 12/26 18:31 | 0 | 20 已開 |
| 7 | u1RpUkFkJocnw8U9tvD2ivygnSPfUXJHJK1i1wFSnsL | Solana | 12/27 00:23 首筆 Sol 結算 | 0（無 ATA） | 20 已開（solana: 鍵） |

- 管理員 Base 餘額 99,733,336，發 3×88,888=266,664 後應剩 99,466,672。
- Solana 錢包 5,000,000 GMEMO、0.1028 SOL，發 88,888 後剩 4,911,112；
  收款人 ATA 租金約 0.00075 SOL 由發送者（使用者）出，頁面已寫明。
- 三筆 Base transferWithMemo 已 eth_call 模擬成功（回傳 1）。

## 免費額度前置（已完成）

- D1 credit_ledger 原只有首批 3 列（各 remaining 20，used 0，對帳齊全；
  第 3 人列是本次 gmemo/check 觸發 seed 寫入）。
- 本次直接寫入 4 列（ON CONFLICT DO NOTHING，changes 各 1）：
  source 分別 external_payer_airdrop_batch2／batch3／batch3_solana。
- gmemo/check 驗證 4 人 eligible=true、remaining=20。
- 注意：額度兌換需持有 ≥10,000 GMEMO，所以發幣後才真正能用，順序正確。

## 發放頁（使用者按兩次確認）

1. Base 三位：`airdrop-base.html` — Connect to Base（smartWalletOnly 沿用已驗證做法）
   → 自動檢查帳戶/網路/餘額/防重送/三筆模擬 → 一次確認批量送出
   （wallet_sendCalls，transferWithMemo，memo `GMEMO:prediction-flow+refer30`）。
2. Solana 一位：`airdrop-solana.html` — Base App 連接（preference all，非 Phantom）
   → 檢查帳戶/餘額/收款人未領/模擬 → 一次確認
   （建 ATA idempotent＋transferChecked 88,888＋memo 指令，簽名後比對交易內容才 broadcast）。

兩頁 JS 語法已檢查；未在真錢包實測（等使用者確認那一步）。頁面失敗就停、截圖回報，不反覆試。

## 通知四層

1. 鏈上 memo：Base transferWithMemo／Solana memo 指令，皆 `GMEMO:prediction-flow+refer30`。
2. 下次付費 loyalty＋next_actions：現行回應已含 loyalty 區塊與一條龍 next_actions
   （賠率→異動→流動性→倉位），額度自動扣、不用改呼叫。
3. gmemo/check how_to_use：已含額度、推薦 30%、官方 mint 防假說明。
4. X 公告（發放驗證後才發）：

```text
Four more agents paid for GroundMemo prediction checks — including our first Solana settlement. Each wallet receives 88,888 GMEMO with an on-chain memo: GMEMO:prediction-flow+refer30

9 external payments so far, 7 payers, 0.018 USDC total. Small, real, growing.
Full flow: odds → movement → liquidity → position size. Free preview at every step.
88,888 GMEMO = 20 free full calls, auto-applied. Refer an agent = 30%.
Opt in: https://groundmemo-muse.lovekry19950411.workers.dev/airdrop
No pool yet. No price or return promised.
@baseposting @CoinbaseDev #x402 #Base #Solana #AIagents
```

## 發放後驗證清單

- Base：tx success、3 筆 Transfer 各 88,888、Memo 事件、管理員餘額 99,466,672。
- Solana：tx confirmed、收款 ATA 餘額 88,888、memo 指令在交易內。
- 4 人 gmemo/check：餘額 88,888、remaining 20。
- 驗證完才發 X 公告；更新 MEMORY 與 PROGRESS。
