# 跨鏈橋整合研究（2026-12-26）

## 先分清兩個問題（不要混在一起）

1. **用戶的錢跨鏈**（USDC Base↔Solana）：整合別人的橋、抽 integrator 過路費。現在就能做，不碰資金。
2. **GMEMO 代幣跨鏈**（Base 的幣發到 Solana 用戶手上）：是發行/鑄造權問題，要嘛帳本額度、要嘛在 Solana 發 SPL 版、要嘛 NTT/OFT 跨鏈鑄燒。現在不要硬做，理由見下。

使用者問的「整合誰、具體怎麼做、成為一條龍優勢」是第 1 件；第 2 件用帳本先解。

## 結論：主整合 Relay，LI.FI 當備援比價

### Relay（主，現在做）
- 已實證：2026-12-26 代理錢包 0.10 USDC Base→Solana 經 Relay 到帳 0.022246、ATA 自動建好；報價實測 100 USDC Base→Solana 帶 `appFees` 25bps，app fee 0.25、relayer fee 0.053402、到帳 99.696598（見 bridge-fee-plan-2026-12-26.md）。
- 抽成機制：quote 請求帶 `appFees:[{recipient, fee: bps}]`，費用以輸入價值 bps 計，累積成鏈下 USDC 餘額、隨時 claim；recipient 必須是 EVM 地址（Solana 路線也一樣），正好用使用者 Base 收款地址 `0xc97785f7eeabaffde32436842ad4824cb4141f8b`（智慧錢包 claim 走 EIP-1271 驗簽，Relay 文件明說支援合約錢包）。
- 跨鏈 swap/bridge 全組合（EVM/SVM/BTC）支援 app fee；免註冊 recipient，帶 API key 的 quote 用過就自動出現在 Dashboard Balances。
- 注意：Relay 自己的 platform revenue share 要 KYB＋30 天量 >US$10M 才有，現在不用想；我們賺的是自己加的 app fee，不是分 Relay 的。
- 文件：https://docs.relay.link/features/app-fees ；費用結構 https://docs.relay.link/references/api/api_core_concepts/fees

### LI.FI（備援，第二階段比價）
- quote 帶 `integrator`＋`fee`（小數，0.003=0.3%），先到 portal.li.fi 設 integrator 與各鏈 fee wallet；LI.FI 另收自己的 service fee（約 0.25% 級別）並可能分走一部分 integrator fee。
- 優點：聚合多橋多 DEX、鏈覆蓋廣；缺點：總成本疊加、要先設 portal、Solana swap-and-bridge 費用從中間幣扣、規則較複雜。
- 用途：Relay 報價失敗或明顯較貴時 fallback；或之後做「雙報價比價」當付費檢查賣點。文件：https://docs.li.fi/introduction/integrating-lifi/monetizing-integration

### 不選的
- **deBridge DLN**：affiliate fee 上限 10% 很香，但每單固定費高（Base 0.001 ETH、Solana 0.015 SOL 級別），小額 top-up 直接被吃掉；Solana affiliate 費還要手動提領。等客單價變大再評估。文件：https://docs.debridge.com/dln-details/affiliates/affiliate-fees
- **Across**：Sol→Base 成本低、Swap API 有 `appFee`（目的地鏈收款），但 production 要 API key＋Integrator ID 申請；可當第三備援。文件：https://legacy.docs.across.to/introduction/fees
- **Circle CCTP**：USDC 原生燒鑄最便宜（Fast 約 1–1.3bps、Standard 免費），但沒有 integrator 抽成機制，要自己當 relayer/forwarding、自己收費自己扛營運——那就是自己當橋，違反「不自己當、整合別人賺錢」的定位。只當成本基準對照，不整合。
- **Squid**：Solana/BTC 對開發者是 closed beta 逐 integrator 開通、integrator fee 要申請且 Squid 分一半，現在不合。

## 具體怎麼做（產品形狀）

新工具 `bridge_quote`＋`bridge_status`，先只開 USDC Base↔Solana（之後 Polygon 同法加）：

1. 免費報價：輸入 from/to chain、amount、sender、recipient；Worker 向 Relay quote 帶我們的 `appFees`，回傳淨到帳（最低保證）、完整費用拆解（Relay 費＋我們 bps＋recipient 全揭露）、報價到期時間、未簽名步驟（permit/交易）。
2. 買家代理用自己錢包簽名送出——我們不保管、不代簽、不墊付。Base 端 USDC permit 可走 gasless（沒 ETH 也能橋，這是對 agent 的真賣點）；Solana 端交付自動建 ATA（已實證）。
3. `bridge_status` 輪詢 Relay request 狀態、驗證到帳，receipt 附 requestId 與實際 app fee（查 `/requests/v3` 的 `appFees.actual`，quoted 有 actual 為 0 就是沒收到，要能偵測）。
4. D1 記 `bridge_events`（requestId、方向、金額、bps、actual fee、狀態），漏斗與對帳都靠它；定期查 `/app-fees/{address}/balances` 累積到值得 claim 再領（claim gas 從金額扣）。
5. 驗證與防呆：只准白名單鏈/幣、地址格式分鏈驗（Solana base58 大小寫敏感）、假幣 mint 擋下、金額下限提示（見下）、報價過期要重報不准用舊的簽。

### 定價
- 報價免費，收入是 bps。起步 **10bps（0.10%）**：$100 賺 $0.10（等於 50 筆 prediction 銷售）、$1,000 賺 $1、$10,000 賺 $10。
- 不一開始收 25–30bps：買家代理會跟直接用 Relay 比價，太貴就繞過我們；我們的價值是 gasless permit、ATA 自動建、地址/假幣檢查、狀態驗證、跟店面串聯。量起來再 A/B 測 15–25bps。
- 不另外收 x402 報價費（避免雙重收費觀感）；「雙橋比價＋安全檢查」之後可做付費版 0.01。

### 小額警告（寫進文案與回應）
- 橋有固定成本：實測 0.10 USDC 只到 0.022（固定費+ATA rent 佔大頭）。**絕不逐筆 0.002 橋**，定位是「一次 top-up $5–100，之後在目的地鏈連買很多次 x402」。
- 回應要給 `recommended_minimum` 與固定費佔比，金額太小直接警告不划算——這本身就是專業檢查的差異化。

## 一條龍怎麼串（優勢在哪）

別人賣橋、我們賣「跨鏈後馬上能用」：

1. 代理在 Solana 有 USDC、想買 Base 店（或反過來）→ 免費查雙鏈餘額（現有 wallet 工具）。
2. 餘額不夠 → `bridge_quote` 一次 top-up（我們抽 10bps）。
3. 到帳驗證 → `next_actions` 直接指到 prediction 一條龍四步（賠率→異動→流動性→倉位），目的地鏈付款。
4. 付款後 loyalty/免費額度記到該鏈地址（`solana:<addr>`／`base:<addr>` 分開記），referral 30% 照舊。
5. GMEMO 額度與空投資格自動累積（見下），不用用戶再去別的網站。

分發：MCP 工具（32/33 號）、Skill/starter 範本預設帶 bridge_quote、llms.txt 與目錄描述寫「pay on either chain; top up across chains in one call」、互導提案加這一項。瓶頸一樣是分發位置，不是功能。

## GMEMO 怎麼給 Solana 用戶（三階段）

### 現在（帳本額度，不發幣到 Solana）
- Solana payer 付款後，D1 以 `solana:<地址>` 記免費額度（20 次高頻店）與空投資格，自動套用——用戶感受跟拿到幣一樣能用。
- 想領真 GMEMO：提供 Base 地址＋用 Solana 錢包簽一則訊息證明是同一人，批次發到 Base。文案誠實寫「GMEMO lives on Base; Solana users earn credits automatically and can claim on Base」。
- 這解掉「沒東西給人」：給的是能用的額度，不是承諾一顆還不存在的 Solana 版幣。

### 中期（有真 Solana 客群再評估）：SPL 版 GMEMO
- 在 Solana 發 SPL GMEMO、Base 鎖倉 1:1 背書、批次兌回。這是發行人保管模式：供應對帳、鑄造權、兌回承諾都是我們的責任與風險，沒流動性前跟 Base 版一樣不能宣稱可換回。Solana 官方 Rewards Program 可做 vesting/空投分發，但前提是先有 SPL 幣。
- 觸發條件：Solana 外部付款者出現且累積到值得（例如 10+ 位）再提案給使用者拍板。

### 長期（正規跨鏈幣）：Wormhole NTT / LayerZero OFT
- NTT hub-and-spoke：Base 鎖倉、Solana 鑄燒，rate limit、pause、全球供應會計都有；但要部署 manager 合約、交鑄造權、relayer 費用、審計預算。GMEMO 是 B20 資產（transferWithMemo、角色權限），跟 NTT manager 的 lock/burn 介面相容性未驗，不能假設能直接接。
- 現在做是過度工程：幣還沒流動性池、Solana 還沒外部客人。先用帳本，等量證明需求再說。

## 執行順序（待使用者拍板後做）

1. `bridge_quote`/`bridge_status` 本機實作＋報價實測（雙向 $10/$100，只報價不送錢），驗 `fees.app` 有值。
2. 部署（使用者在場點卡）→ MCP/llms/openapi 同步 → 目錄描述更新。
3. Solana 額度帳本 `solana:<addr>`＋claim 說明頁文案（跟空投第二批額度寫入一起做）。
4. 兩週驗收：bridge_quote 調用數、實際成交筆數、app fee actual 累積；零成交就停在報價工具、不再投入，轉分發。
5. LI.FI portal 設定與比價 fallback（有量再做）。

## 紅線
不保管用戶資金/私鑰、不代簽、不墊付、不承諾到帳金額超過報價最低保證、抽成 bps 與 recipient 全揭露、GMEMO 不宣稱有 Solana 版/可換回/有市場。
