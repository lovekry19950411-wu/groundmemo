# 存錢借錢多平台路線（2026-12-27 查證，未送申請、未花錢）

使用者拍板：不要只給一間，要給很多間才能有最優解。GroundMemo 不保管、不代簽、不自己做借貸本體；做多平台比價檢查＋導流，抽成揭露。

## 逐家查證（官方文件，2026-12-27）

| 平台 | 抽成機制 | API/SDK | 鏈 | 申請/Key | 備註 |
|---|---|---|---|---|---|
| Morpho | Actions referral_fee 1–200 bps（最高 2%），存/借動作可設，收件地址自選，須揭露 gross/net | Read+Action API、TS SDK、MCP | Base 等 EVM | Action API 要 key（已申請等回覆）；公開讀取免 key | 抽成最明確，卡 key |
| LI.FI Earn+Composer | integrator fee 自訂（0.02=2%），FeeForwarder 直接進錢包 | Earn 資料 API（20+ 協議 vault）＋Composer 執行存款 | 多 EVM | Earn 要 API key（Partner Portal 免費申請）；核心 quote key 選填 | 一家接通 Aave/Morpho/Euler/Fluid/Spark/Yearn 等存款，最優解引擎 |
| Aave | Vault yield share（整合商建 vault 分收益）；一般 supply referralCode 只追蹤不分錢 | AaveKit SDK、GraphQL 免 key、MCP | 多 EVM 含 Base | 免 key 讀取；vault 分潤要合作 | 比價資料免費，抽成走 LI.FI 或 vault 合作 |
| Compound | 無整合商抽成查到 | 合約直連、DefiLlama 資料 | EVM 含 Base | 免 | 只進比價表，導流抽成靠 LI.FI/檢查費 |
| Euler | 無整合商抽成查到 | REST API、SDK、subgraph | EVM 含 Base | 部分要 key | 同上，LI.FI Composer 有 Euler 存款 |
| Fluid | 無整合商抽成查到 | 合約/資料 API | EVM 含 Base | 免 | LI.FI Composer 有 Fluid |
| Spark | 無整合商抽成查到（Aave V3 fork） | 合約直連 | Ethereum/Gnosis/Base savings | 免 | LI.FI Composer 有 Spark |
| Kamino | SDK 有 referrer 欄位，分潤 % 未查到官方數字 | REST API＋TS SDK，免 key | Solana | 免 | Solana 存借主場，先進比價 |
| marginfi/Project 0 | 無抽成查到 | TS SDK v3，可路由 Kamino/Drift/Jupiter Lend | Solana | 免 | 聚合器型 SDK，適合 Solana 比價 |
| Jupiter Lend | Lend Referral：partner 最高抽收益 10%（包 xToken） | Lend API、免費層 1 RPS | Solana | 免費 API key | Solana 唯一明確抽成，抽的是收益不是本金 |
| vaults.fyi | 無抽成，是付費資料 API（$0.002/credit 起） | REST+SDK，80+ 協議 | 20+ 鏈 | 要付費 | 不用，免費替代夠 |
| Yearn | Partner Program 最高分潤 50%，但門檻 TVL $1M 起 10% | 合約/API | EVM | 要申請 | 現在量太小，之後再說 |
| Beefy | 無整合商抽成查到（vault 自收 performance fee） | API/合約 | 40+ 鏈 | 免 | 只進比價表 |
| DefiLlama yields | 無抽成，免費資料 | yields.llama.fi/pools 免 key（free host 標 deprecated，pro 才完整） | 全部 | 免 | 比價資料底層，APY/TVL/30日均值 |

## 設計：多平台最優解檢查

**存款檢查**（新支線，併入 earn 店升級）：輸入資產/金額/鏈 → 同時查 Morpho/Aave/Compound/Euler/Fluid/Spark（EVM）或 Kamino/marginfi/Jupiter（Solana）→ 回排名表（APY、TVL、利用率、提領流動性、風險標記）＋verdict＋next_action（預填存款交易，帶抽成揭露）。不只比 APY 最高：TVL 太小、利用率太高提不出、獎勵幣灌水都要扣分，30 日均值防一日行情。

**借款檢查**：輸入抵押/想借金額 → 各平台可借額度、利率、健康度、清算價 → verdict＋next_action。借款抽成 Morpho 最高 2% 最肥。

**抽成數學**：存 10,000 抽 10 bps = $10；借 10,000 抽 25 bps = $25；Jupiter 抽收益 10%：存 10,000 年收益 5% = $500，我們拿 $50/年。對比檢查費 0.015，一筆存借頂幾百次檢查，跟橋同邏輯。

## 整合順序（免費/免 key 先）

1. DefiLlama＋Aave GraphQL＋Kamino API 做比價檢查端點（免費、免申請，先上線賣檢查）
2. LI.FI Partner Portal 免費 key → Earn 資料＋Composer 存款導流抽成（一家通吃多協議）
3. Morpho key 到 → Actions 存/借抽成（最高 2%）
4. Jupiter Lend Referral（Solana 收益抽成）
5. Yearn Partner 等量到 $1M 再談

## 風險與揭露

- 利率會變，verdict 必須寫查詢時間與非投資建議；不說「安全」。
- 智能合約風險各平台不同，比價表要標審計/TVL/利用率，不能只推 APY 最高。
- 抽成影響用戶淨收益，gross/net 都要揭露；排名不能因抽成高就排前面，否則最優解變廣告。
- DefiLlama free yields 已標 deprecated，長期要備援（LI.FI Earn/Aave/Kamino 官方資料）。

來源：docs.morpho.org、docs.li.fi、aave.com/docs、docs.kamino.com、docs.marginfi.com、developers.jup.ag、vaults.fyi、api-docs.defillama.com（2026-12-27 查）。
