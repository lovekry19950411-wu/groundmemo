# Base 上 AI 會用到的功能評估與優先序（2026-12-23）

決策：資源有限，不擴散多鏈。專注 Base、以交易為中心。Solana 既有店保留、不擴。
收款維持 Base USDC x402（CDP facilitator），Builder Code `bc_avoov9dz` 歸因。

## 評估原則
- AI agent 交易前/交易中真的會呼叫的，才開店；沿交易鏈：查代幣 → 查賣家 → 簽名前解讀 → 簽名前模擬 → 授權檢查 → Earn 存款檢查。
- 每間店：免費簡版引流 + 付費完整版 US$0.01（代幣 memo 維持 US$0.05），失敗不收費、不保管、不代簽、不給投資建議。
- 資料源優先免費官方/公開 RPC，單源失敗降級標明。

## 功能清單與優先序

### P0 本次開店（交易安全三件套）
1. **EIP-712 / permit 簽名解讀** `GET /api/sign/check`（付費 `/full` US$0.01）
   - AI 最常被要求簽 typed data：Permit、TransferWithAuthorization（x402 本身）、Permit2。
   - 解讀：誰能花誰的錢、花多少、到期日、chainId 是否 Base、verifyingContract 是不是已知代幣、spender 是合約還是 EOA、無限授權紅旗。
   - 為什麼先做：簽錯一次就被掏空，agent 簽名前必查；市面多為人類錢包 UI 警示，agent 可呼叫的 API 少。
2. **簽名前交易模擬** `GET /api/simulate/check`（付費 `/full` US$0.01）
   - eth_call + eth_estimateGas 預跑：會不會 revert、revert 原因、selector 解讀（approve/transfer/permit/deposit…）、無限 approve 紅旗、目標是否合約。
   - 為什麼：agent 送交易前最後一道檢查，避免白燒 gas / 簽到惡意 calldata。
   - 限制講清：公開 RPC 無 trace/state override，模擬是 latest 狀態快照，不保證上鏈結果。
3. **Allowance 授權檢查** `GET /api/allowance/check`（付費 `/full` US$0.01）
   - 查 ERC-20 allowance + Permit2 allowance、餘額對照、無限授權紅旗；付費版附未簽名撤銷交易包（approve(spender,0)，用戶自簽）。
   - 為什麼：授權殘留是被盜主因之一；檢查 + 撤銷包一條龍，接 Earn/交易後清理。

### P1 下一波（等 P0 有外部呼叫再開）
4. 對手方檢查包：地址是否合約、部署時間、是否已知協議、近期活動（接 seller/allowance）。
5. 交易後驗證：tx hash 查結算、Builder Code 歸因、實際轉帳金額對照預期。
6. Gas/費用估算：Base L2 fee 估算 + 何時送便宜（agent 批次交易用）。
7. 價格/滑點檢查：swap 前池子深度與預估滑點（接 Base 代幣 memo）。

### P2 之後
8. 開店自動化模板直賣（人類面，見 human-workflow-sales.md）。
9. Launch Readiness 開店檢查（合約部署前檢查併入）。
10. 多鏈擴展：暫停。CDP facilitator 雖支援 Polygon/Arbitrum/World/Monad/Solana exact，
    但收款地址、目錄、保活成本隨鏈倍增；等 Base 有穩定外部付費再評估。

## 既有店（保留）
Solana 代幣 memo、Base 代幣 memo、x402 賣家盡調、npm 套件盡調、Base Earn 檢查。
新三店上線後共八間，全部進儀表板與 discovery（openapi / well-known / llms / MCP）。
