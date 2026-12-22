# 里程碑（MILESTONES）

## 2026-12-22 — 第一次真實 x402 結算成功 🎉

GroundMemo 完成第一筆真實主網付款結算，整條鏈跑通：AI 代理付款 → Coinbase CDP facilitator 驗證與結算 → 收款地址收到 USDC → 付費完整版 memo 交付。

- 日期：2026-12-22（Asia/Taipei）
- 金額：US$0.05（Base USDC，50000 atomic units）
- 付款方（Muse 代理錢包）：`0xF353ec94fA1d54B87df14D4F6b8767fD7Ae1D762`
- 收款方：`0xc97785f7eeabaffde32436842ad4824cb4141f8b`
- 結算交易：[`0xfecdd44f0f3bd9a1422a943b2ac4d081eb903bf917a4db9c883ba8fc5d7e8c4a`](https://basescan.org/tx/0xfecdd44f0f3bd9a1422a943b2ac4d081eb903bf917a4db9c883ba8fc5d7e8c4a)
- 服務：https://groundmemo-muse.lovekry19950411.workers.dev
- 付費 endpoint：`GET /api/memo/full/<solana_mint>`（x402 v2，exact scheme，`eip155:8453`）

### 這一版包含什麼
- 免費簡版：Solana 代幣風險分數、前三紅旗、基本欄位、來源追溯（RugCheck + DexScreener + GoPlus 三源，單源失敗降級）。
- 付費完整版：全部紅旗、holders 集中度、LP 明細、逐池明細、Token-2022 檢查、逐項評分理由、來源追溯；verify 失敗不收費、不交付。
- Bazaar discovery metadata 已宣告於 402 回應，結算後由 CDP facilitator 索引至 Agentic.Market 目錄。

### 教訓
- x402 的買家是 AI 代理：付費測試應由代理錢包簽名付款，不要讓使用者手動操作錢包測試。
- 任何 private key、CDP secret 只存放在 Cloudflare Worker secrets / 代理錢包本機保管，永不進 repo。

## 2026-12-22 — Base 分店首筆結算＋MCP 上線

- Base 代幣盡調分店完成第一筆真實結算：代理錢包付 US$0.05，tx [`0x466444f373e81289216dcfc369412ecabc5794e6e19e37de977310b1aa204f52`](https://basescan.org/tx/0x466444f373e81289216dcfc369412ecabc5794e6e19e37de977310b1aa204f52)，calldata 帶 Builder Code `bc_avoov9dz` 歸因，CDP discovery 已索引 Base 資源。
- MCP 包裝上線：遠端 `POST /mcp`＋本機 stdio 版，MCP 客戶端可直接把 GroundMemo 當工具調用。
- 收款地址累計 0.1 USDC，代理錢包剩 0.9 USDC。外部付費仍為 0，下一步衝第一筆外部付費與補助申請。

## 2026-12-22 — Builder Code 歸因鏈上實證＋discovery 零警告

- 用公開 Base RPC 查 Base 結算交易 [`0x466444f373e81289216dcfc369412ecabc5794e6e19e37de977310b1aa204f52`](https://basescan.org/tx/0x466444f373e81289216dcfc369412ecabc5794e6e19e37de977310b1aa204f52)（block 73649385）：calldata 尾段 ERC-8021 suffix 明文帶著我們的 Builder Code `bc_avoov9dz` 和 facilitator 服務碼 `cdp_facil`。對照第一筆結算（整合 Builder Code 之前）只有 `cdp_facil`。結論：補助歸因真的寫在鏈上，不是只有宣告。
- Discovery 用 `@agentcash/discovery` 驗證到零警告：補 favicon、`/llms.txt`、ERC-8004 註冊檔端點、OpenAPI 強化。ownershipProofs 待收款錢包免費簽名後補（步驟見 `erc8004-registration.md`）。

## 分支策略（自此里程碑起）
- `main`：已驗證、可部署的版本。此里程碑 commit 為第一個已驗證基準點。
- 之後新功能一律走 feature 分支（`feature/<名稱>`），驗證通過再合併回 `main`；整合中的工作可先進 `develop` 分支。
- 每次合併回 `main` 前：免費版 200、付費未付款 402 格式正確、假簽名不結算，三項至少驗證通過。
- 里程碑版本另外打 tag（例如 `v0.1.0-first-settlement`），方便隨時回到已知可用的版本。
