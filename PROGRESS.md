# 進度（PROGRESS）

## 現在在哪
- 高頻資料三店＋gas 降價已上線（2026-12-23，二十五間）：需求實查（demand.md）後使用者核准補。新增 price（DexScreener 即時價，合約或 ETH/USDC/WETH/cbETH/cbBTC）、weather（Open-Meteo 免 key，city 或 lat/lon）、prediction（Polymarket Gamma 免 key，q 關鍵字或 24h 量排行），各免費＋付費 US$0.002（2000 atomic）；gas 由 US$0.01 降 US$0.002。部署 groundmemo-muse（KV 分段 staging 20261223d 三段組裝，sha256 eb292acc0796b4646a5078d14b6c79b833d62b5651c398eadaa745aba2fea17c 驗證通過，ALCHEMY/CDP secrets 全保留，staging 已清理；核准卡四張使用者點過）。線上驗證：三新店＋gas 免費 200、付費未付款 402 金額 2000/payTo 正確、假簽名 402 invalid_exact_evm_payload_signature 不結算無收據、Earn 免費 200、/earn 200（前端未動）、openapi 0.12.0（50 路徑）、well-known 25 資源、MCP 27 工具（本機驗證）。代理錢包自付各 US$0.002：price tx 0x1993f3d966fee1301cd20d7fd52ca2297e9eea672cc08ea17f946d8d68372a85、weather tx 0xd55d0c045d30de2300eeb1d88d1bacc0412923f2ba63081322069e7e3ae613e7、prediction tx 0x85e683c141baacc50b5a35c4c9ea5d9cb937eb89b5ab2e8b0d7e1a4c364cac42、gas（新價）tx 0x1ea3ed2a717ec089487f6b527d74f6aa535dc42640620e72df266868bb54f5ca。全自付、尚無外部付費。目錄索引待結算後同步再查，不宣稱已索引。
- 後端 x402 一條龍整合（2026-12-23）：使用者指示前端停、交其他 AI 堪用即可，後端專攻 AI 市場。整合付款/錢包/CDP/Alchemy/Morpho/Onramp/限額/簽名/結算全部資料存 `backend-onestop.md`：十二間店＋x402 收款＋Alchemy RPC＋CDP facilitator 中段已通，缺口在 CDP 非託管錢包（卡 wallet secret）、Onramp 開通、Morpho key 核准、交易後驗證店、第一筆外部付費。下一步優先序：MCP `_meta` 協議對齊→目錄同步保活→交易後驗證店→打包檢查。未花錢、未動前端。
- Alchemy x402 相容驗證 + MCP 唯讀 wrapper（2026-12-23，未花錢未 auth）：`@alchemy/cli` 0.31.0 `--estimate` 實測十二間店付費 URL 全 eligible=true（v2/exact/eip155:8453/USDC，direct exact 非 Gateway），買家用 Alchemy CLI 可直接買、不用改店。Alchemy MCP wrapper 裝在 `~/workspace/custom-connectors/custom.alchemy/`（唯讀白名單、封鎖管理/贊助/airdrop/get_app），OAuth 尚未連接、未登入探測 403，等使用者本人授權。Skills `--list` 實測共 6 個，全裝含 agentic-gateway 付費自動續購與 opensea 交易，建議只挑 alchemy-api（+alchemy-mcp）選擇性安裝。細節 `alchemy-x402.md`。
- Alchemy RPC 接上（2026-12-23）：使用者把 `ALCHEMY_API_KEY` 放進 groundmemo-muse Secret；worker 改 Alchemy Base RPC 第一順位、公開 RPC 備援，部署只動 groundmemo-muse、secrets 全保留（ALCHEMY/CDP 兩把）。線上驗證八間店免費全 200、付費未付款全 402，無 502，Base memo 連打三次 200。key 值未讀未記錄。
- A+B 雙店已上線並首筆結算（2026-12-23）：A 店賣家盡調（免費 `/api/seller/check?url=`、付費 `/api/seller/check/full?url=` US$0.01）與 B 店套件供應鏈盡調（免費 `/api/package/check?ecosystem=npm&name=`、付費 `/api/package/check/full?...` US$0.01）部署到 groundmemo-muse，secrets 保留。線上驗證：兩店免費 200（seller 查外部 x402 服務 is_x402=true；package 查 lodash 分數 0、舊版 4.17.20 分數 55、OSV 線上 ok 抓到 4 個漏洞）、付費未付款 402 金額 10000/payTo 正確、假簽名 402 `invalid_exact_evm_payload_signature` 不結算、Solana 免費 200、Base 免費重試 200 分數 0。代理錢包各付 US$0.01 首筆結算成功：A 店 tx 0xa51d90a2ada6c0ed7636f48c91f1dd2139a4a6a7af25376881986251d32cfdba、B 店 tx 0x561e8094eb958237ff2e9b27c816f8d6b491f0d0625be2265fee157252925c5b，代理錢包剩 0.88 USDC、收款累計 0.12 USDC。CDP discovery 當下尚未索引兩個新資源（索引約需時間，待再查）。
- B 店套件供應鏈盡調本機完成（2026-12-22，未部署、未 commit、未花錢）：`worker/worker.js` 新增免費 `GET /api/package/check?ecosystem=npm&name=<套件>`（可選 `version`，分數+前三紅旗）與付費 `GET /api/package/check/full?...`（x402 US$0.01，沿用 A 店付款骨架 `kind="package"`、同收款地址、Builder Code 不變）。資料源只打固定官方 host：OSV.dev 漏洞查詢、npm registry（版本/license/maintainers 數/deprecated/dist.tarball host/install scripts）、deps.dev（發布時間/版本歷史/傳遞依賴數），全免費免 key；單源失敗降級標明（`sources` + `degraded_sources` + 免費版可見的降級紅旗），不整支掛。輸入嚴格驗證：ecosystem 白名單先只 npm（其餘 400）、套件名格式/長度 214、version 需 semver；不接受任意 URL，無 SSRF 面。付費版含全部紅旗、逐項評分理由、漏洞明細摘要（OSV id/嚴重度/修復版本）、套件與版本歷史明細、來源追溯；附非投資/非安全保證聲明。同步更新 root 說明、`/openapi.json`（版本 0.5.0）、`/.well-known/x402`、`/llms.txt`、MCP（新增免費工具 `groundmemo_package_check`，paid info 工具加 seller/package 選項）。SPEC 補交易前雙店規格、DECISIONS 加雙店各 US$0.01 一行。
  - 本機驗證（node 直接呼叫 handler，測試腳本在 /tmp，未進 repo）：共 40 項全過。免費版 lodash 200（resolved 4.18.1、分數 0、MIT、maintainers 3、117 個版本、傳遞依賴 0；OSV 本機 POST 被沙盒出口政策擋回 403，已降級標明 `known_vulnerability_count: null` + 降級紅旗，不假裝乾淨——OSV GET 查得到真實紀錄，403 是本機沙盒不是 OSV 本身，Worker 線上出口不受此限）；`@types/node` 200 分數 10；不存在套件 404 `package_not_found`、不存在版本 404 `version_not_found`；pypi/路徑穿越/URL 當套件名/壞 version/缺 name 全回 400。付費未付款 402：金額 10000、payTo 正確、Builder Code `bc_avoov9dz`、Bazaar extension 帶 package 輸入。假簽名（payTo 不符）在打 facilitator 前回 402 不結算；假簽名（條款相符）本機無 CDP secret 回 502 `facilitator_unavailable`、無 PAYMENT-RESPONSE、未交付未結算（真實 `invalid_exact_evm_payload_signature` 需部署後有 secret 才能驗，同 A 店）。Mock OSV + mock facilitator（本機假 key、無真錢）驗付費完整版：lodash@4.17.20 免費版分數 40、`known_vulnerabilities` 紅旗；付費版 200，漏洞明細 GHSA-35jh-r3h4-6jhm / CVE-2021-23337 / HIGH / 修復版本 4.17.21，全部紅旗+理由+4 源追溯+收據金額 10000 齊全。既有路由未壞：Solana 免費 200 分數 1、Base 免費 200 分數 0、seller 免費 200、Solana/Base 付費未付款 402 金額 50000、seller 付費未付款 402 金額 10000。
  - 卡點：A 店（賣家盡調）+ B 店（套件盡調）兩店都只在本機，待使用者核准 Cloudflare 部署後一次上（不要自行重試核准）。部署後步驟：(1) 依下方「部署」段跑 deploy.mjs + Cloudflare execute（只動 `groundmemo-muse`，secret keep_bindings）；(2) 線上驗證：兩店免費版 200（package 查 lodash，確認 OSV 線上 POST 通、漏洞數不再 null）、兩店付費未付款 402（金額 10000/payTo/builder-code）、假簽名 402 不結算、Solana/Base 免費 200 與付費 402 金額 50000 未受影響、discovery 工具重查零警告；(3) 驗證通過後才 commit 進 GitHub（worker/worker.js、SPEC.md、DECISIONS.md、PROGRESS.md），並確認 Bazaar 目錄索引到兩個新付費資源。
- 零成本補強包（2026-12-22，feature/discovery-polish）：discovery 驗證滿分、Builder Code 歸因鏈上實證、awesome-x402 投稿（待核准）、ERC-8004 註冊說明文件完成。細節：
  - Discovery：`@agentcash/discovery@1.7.5` 的 `discover` 初查只有 1 個警告（缺 favicon）；補了 `/favicon.svg`（含 `/favicon.ico`）、`/llms.txt`、`/.well-known/agent-registration.json`（ERC-8004 註冊檔）、OpenAPI 強化（x-discovery 骨架、tags、雙鏈 guidance、版本 0.3.1）與 `/.well-known/x402` 補 llms/mcp 連結。部署後 `discover` **零警告**（4 條路由：2 免費、2 付費 US$0.05 x402），兩個付費端點 `check` 都通過。`x-discovery.ownershipProofs` 先放空陣列：證明必須由收款錢包對 origin 做 personal_sign（免費、不上鏈），不能偽造；步驟寫在 `erc8004-registration.md` 附帶段，等使用者手機簽完把簽名給 Muse 補上。
  - 線上驗證（部署後）：Solana/Base 免費版都 200（Base 免費版當下 base_rpc 429、goplus no_data，已降級標明仍回 200）；兩個付費版未付款都 402，PAYMENT-REQUIRED header 解碼與 body accepts 一致（exact/eip155:8453/50000/Base USDC/payTo 正確、builder-code a=bc_avoov9dz）；假簽名都回 402 `invalid_exact_evm_payload_signature`、無 PAYMENT-RESPONSE、未結算未收費。
  - Builder Code 歸因實證（公開 Base RPC 查 tx）：Base 結算 tx `0x466444f373e81289216dcfc369412ecabc5794e6e19e37de977310b1aa204f52`（block 73649385，receipt 成功）calldata 尾段 ERC-8021 suffix 明文含 `bc_avoov9dz`（byte offset 296）與 facilitator 服務碼 `cdp_facil`，結尾是 `8021` 重複標記。對照組：第一筆 Solana 結算 tx（Builder Code 整合前）calldata 只有 `cdp_facil`、沒有我們的 code。結論：歸因真的在鏈上，不是只有 402 回應宣告。
  - awesome-x402 投稿：官方 GitHub 連接器 fork `xpaysh/awesome-x402` 被擋（403 Resource not accessible by integration）；改開 issue 投稿，送出時核准逾時未送出（approval_expired，動作未執行），需使用者核准後再送。草稿存 `awesome-x402-submission.md`（建議分類 Ecosystem Projects → DeFi & Finance）。
  - ERC-8004：只寫說明文件 `erc8004-registration.md`（官方 IdentityRegistry Base 主網 `0x8004A169FB4a3325136EB29fA0ceB6D2e539a432`、agentURI 已上線、使用者手機 BaseScan Write Contract 步驟），未代替簽名、未花錢。等使用者送出 register 交易後，Muse 補 registrations 並驗證。
- 階段 0、1 完成，免費簡版已上線：https://groundmemo-muse.lovekry19950411.workers.dev （2026-12-22）
- MCP 包裝已上線（2026-12-22，feature/mcp-wrapper 驗證後合併 main）：遠端 `POST /mcp`（JSON-RPC initialize/tools/list/tools/call，三個工具：免費查 Solana、免費查 Base、付費完整版 x402 說明），本機 stdio 版在 `mcp/server.mjs`、中文接法在 `mcp/README.md`。線上驗證：initialize/tools/list 正常、tools/call 查 Base USDC 回 memo、Solana/Base 免費版 200、Base 付費未付款 402。
- Base 版第一筆真實結算完成（2026-12-22）：代理錢包付 US$0.05 買 Base 完整版成功，tx 0x466444f373e81289216dcfc369412ecabc5794e6e19e37de977310b1aa204f52，結算 calldata 帶 Builder Code `bc_avoov9dz` 歸因 suffix，收款地址累計 0.1 USDC、代理錢包剩 0.9 USDC。CDP discovery 已索引 Base 資源 `/api/base/memo/full/:address`。中途一次全資料源 429 回 502 未結算未收費（正確行為），重試成功。
- 分店 1 Base 代幣盡調已上線（2026-12-22，feature/base-memo）：免費 `GET /api/base/memo/<合約地址>`、付費 `GET /api/base/memo/full/<合約地址>`（x402 US$0.05，收款地址不變）。驗證：Base USDC 免費 200 分數 0；未付款 402 金額/收款/builder-code 正確；假簽名 402 `invalid_exact_evm_payload_signature` 不結算；Solana 免費版 200 未受影響（中途修復一個路由 bug，見 commit 34fee64）。資料源 DexScreener+GoPlus EVM+Base RPC，GoPlus 從 Cloudflare 出口仍常回 no_data、DexScreener 偶爾 429，都已降級標明。
- 階段 2 收款已部署上線（2026-12-22）：付費版 status live。線上驗證：免費版 200；付費未付款 402 + PAYMENT-REQUIRED 正確；假簽名打線上回 `invalid_exact_evm_payload_signature`、未收費（證明 CDP JWT 被 facilitator 接受、key 有效）。真實結算已完成（2026-12-22）：使用者轉 1 USDC 到 Muse 代理錢包 0xF353ec94fA1d54B87df14D4F6b8767fD7Ae1D762，Muse 以 x402 付 US$0.05 買完整版成功，結算 tx 0xfecdd44f0f3bd9a1422a943b2ac4d081eb903bf917a4db9c883ba8fc5d7e8c4a，代理錢包剩 0.95 USDC。教訓：x402 買家是 AI 代理，不要讓使用者手動簽名測試；測試頁曾有 JS 字串換行 bug。Bazaar/Agentic.Market 已索引（2026-12-22 discovery search 查 groundmemo 有本服務，payTo 正確）。
- 使用者已把 `CDP_API_KEY_ID`、`CDP_API_KEY_SECRET` 兩個 Secret 貼進 Cloudflare `groundmemo-muse`（先加成 plain_text，2026-12-22 已改成 secret_text；值不可見，Worker 以 env 讀取）。

## 階段 2 已實作（worker/worker.js，單檔無依賴）
- 付費完整版：`GET /api/memo/full/<mint>`（或 `?mint=`）。未付款回 402 + `PAYMENT-REQUIRED` header（base64，x402Version 2，accepts: exact / eip155:8453 / amount 50000 / Base USDC 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913 / payTo 收款地址 / maxTimeoutSeconds 300 / extra {name:"USD Coin",version:"2"}），body 同步附 accepts 與用法，含 Bazaar discovery extension（info+schema，description 262 字元 <500 上限）。
- 付款流程：`PAYMENT-SIGNATURE`（v2）先檢查 accepted 與定價一致（不一致直接 402、不打 facilitator）→ CDP facilitator `/platform/v2/x402/verify` → 產生完整 memo（全源失敗回 502、不結算）→ `/settle` → 200 + `PAYMENT-RESPONSE`（附 v1 名 `X-PAYMENT-RESPONSE`）。verify/settle 失敗不交付、不重複結算。402 與付費回應 `cache-control: private, no-store`。
- v1 相容：接受 `X-PAYMENT` header，轉成 v2 payload 送 facilitator；402 的 accepts 只放 v2（v1 的 maxAmountRequired 格式會干擾 v2 client 選項與 facilitator 驗證，取捨見回報）。
- CDP JWT：Worker 內 WebCrypto Ed25519（EdDSA，kid/nonce header，sub/iss=cdp/aud=cdp_service/uri+uris 綁 method+host+path，120 秒）。Secret 支援 base64(seed||pub 64B)、32B seed、PKCS#8 DER、PEM 包裝。
- 完整版欄位：全部 red_flags（不截斷）、holder_concentration（top1/5/10% + top20）、lp_detail（markets 明細）、pools（DexScreener 全部池摘要）、token2022_checks、scoring_reasons、source_trace、degraded_sources。免費版與根路徑 paid 狀態改 live 並寫清用法。
- 本機驗證（mock 上游+mock facilitator，2026-12-22）：root/free 200；未付款 402 且 PAYMENT-REQUIRED 可解碼欄位正確；假簽名 verify 失敗回 402 且未呼叫 settle；好簽名 200 完整欄位齊、PAYMENT-RESPONSE 正確；JWT 簽章以公鑰驗證通過、claims 正確；v1 X-PAYMENT 可通；錯誤 payTo 在打 facilitator 前被擋。

## 部署（待使用者核准 Cloudflare 連接器後執行）
1. `node ~/workspace/groundmemo-build/deploy.mjs` 產生 /tmp/cf-deploy.json（腳本會先確認兩個 secret 名稱存在、PUT 時 keep_bindings secret_text/plain_text、部署後再確認 secret 還在，缺任一就中止報錯；只動 groundmemo-muse）。
2. `/opt/hatch/bin/cloudflare execute --arguments-json "$(cat /tmp/cf-deploy.json)"`
3. 部署後驗證：免費版 200；付費未付款 402 + 解碼 PAYMENT-REQUIRED；假簽名 402 且不結算（同時證明 CDP JWT 被 facilitator 接受＝回業務錯誤而非認證錯誤）。
4. Commit 進 groundmemo repo（github-pat helper put-file，逐檔：worker/worker.js、PROGRESS.md、deploy.mjs）。

## 下一步
1. 保持結算活躍（30 天無結算會被 Bazaar 目錄移除）；衝第一筆外部付費。
2. x402scan 上架：`/openapi.json` 與 `/.well-known/x402` 已上線（2026-12-22）；已註冊成功（2026-12-22，SIWX 以代理錢包簽名，resource id 4a4d4872-a31c-49f2-a1c7-2e305e7e7fd6，origin id 7c279e86-a379-43fa-b33f-c3ecc5e82515）。info.contact 未放私人信箱（用 GitHub 連結），待使用者決定是否公開信箱。
3. 分支策略自首次結算里程碑起生效：`main` 為已驗證版本，新功能走 `feature/*` 分支驗證後再合併（見 MILESTONES.md）。
4. GoPlus 從 Cloudflare 出口回 no_data，之後評估換源或加 key（完整版已標明降級）。

## 已完成
- 2026-12-22：GitHub 整理完成（刪 7 個空模板、封存 9 個半成品、建 growth-archive 索引與首頁展示）。
- 2026-12-22：使用者決策：x402 方向、定價 US$0.05、Base 收款地址、Cloudflare 部署、Worker 名稱 groundmemo-muse。
- 2026-12-22：三源 API 查證可用；免費簡版上線實測（USDC 分數 1 無紅旗、BONK 分數 7）。
- 2026-12-22：使用者申請 CDP key 並貼入 Worker secrets。
- 2026-12-22：補助門票 1+2：Builder Code 已註冊 `bc_avoov9dz`（api.base.dev 以收款地址註冊，免登入），整合進 402 回應 `extensions["builder-code"].info.a` 並由 server 強制帶入 facilitator payload，結算 calldata 由 facilitator 附 ERC-8021 Schema 2 suffix 歸因。新增 `/openapi.json`（x-payment-info）與 `/.well-known/x402`。Agentic.Market 已索引確認。
- 2026-12-22：第一次真實 x402 結算成功（US$0.05，tx 0xfecdd44f0f3bd9a1422a943b2ac4d081eb903bf917a4db9c883ba8fc5d7e8c4a），里程碑入檔 MILESTONES.md，之後新功能走 feature 分支。

## 待辦想法（先不要開坑）
- 錢包持倉風險掃描、B20 穩定幣（有收入後再評估）。

## Earn 檢查分店（2026-12-23 上線）
- 免費 `GET /api/earn/check`、付費 `GET /api/earn/check/full` US$0.01，Base Earn API + Merkl 獎勵（24h 平均慣例，不用 spot APR），付費帶 address+amount 回未簽名 deposit plan（Builder Code 歸因，用戶自簽，不保管，目前不收 referral fee 並揭露）。
- 部署 groundmemo-muse，secrets 保留；線上免費 200（steakUSDC APY 3.37%、TVL US$22、風險分 45、Merkl no_direct_campaign 誠實標明）、付費未付款 402。
- 代理錢包自付首筆結算 US$0.01 成功 tx 0x46f3b6376556c686708e624958747bc4ca4393d74a3fa15a056dd92710b3aa8d，收款累計 0.13 USDC，尚無外部付費。
- Morpho Actions key 已申請等回覆；CDP Onramp 入金→Earn 一條龍記為後續（台灣可用性/規則未查，先不做）。
- Earn 推廣盤點（2026-12-23）：Bazaar 已索引 Earn 付費資源；Agentic.Market 尚未同步 Earn（僅 Solana/Base 兩條）；x402scan checkDiscovery found、10 資源含 Earn；MCP Registry 尚未發布，已備 mcp/server.json 並通過官方 schema 驗證，待使用者 GitHub device login 後 publish。X 推文草稿待使用者確認未發。詳見 earn-promotion.md。
- Glama claim 調查（2026-12-23）：官方 Registry 發布後 Glama 每小時同步為 connector、免人工審核；公開搜尋尚查不到 GroundMemo 的 Glama 頁（站內 API 需登入 key，未登入查證）。claim 免費自助：使用者本人登入 Glama、連結 GitHub `lovekry19950411-wu`、按 Claim with GitHub 即可，不需 repo `glama.json`／badge。詳見 `glama-claim.md`。下一步：發布滿約 1 小時後查 Glama connectors 是否出現，再由使用者 claim。

## Earn 橋網頁前端＋追蹤器（2026-12-23 上線）
- 人類用戶入口 `GET /earn`：深色 fintech 手機 UI（照宣傳影片風格），連錢包/貼地址、Onramp 入金入口、免費 Earn 檢查、未簽名存款包（`POST /api/earn/deposit-plan`，逐筆在用戶錢包簽）、抽成揭露（目前不收 referral fee、Builder Code 只歸因、不保管不代簽、APY 浮動非投資建議）。
- Onramp：`POST /api/onramp/session` 骨架完成但預設關閉（`ONRAMP_ENABLED` 未設回 501 誠實標示未開通）；啟用前需確認 CDP 專案 Onramp 權限、Domain Allowlist/redirectUrl，並補錢包簽名驗證＋CORS 白名單（見 onramp-bridge.md 安全要求）。
- 追蹤器：`POST /api/track` 事件白名單計數（page_view/connect_wallet/earn_check/onramp_click/onramp_not_configured/deposit_plan/deposit_sign_click），存 KV `groundmemo-muse-tracker`（binding TRACKER），`GET /api/track` 看計數。不收個資、不放 cookie、不存 IP/UA/錢包地址。KV 最終一致性＋read-modify-write，計數為約略值。
- 部署 groundmemo-muse（只動它，CDP secrets 保留，deploy.mjs 新增 tracker KV find-or-create 與 binding）。線上驗證：/earn 200、tracker KV 計數增加、onramp 未開通 501、deposit-plan steakUSDC 2 calls、Earn 免費 200/付費未付款 402 未受影響。

## 交易安全三件套（2026-12-23 上線，專注 Base 不擴多鏈）
- 評估優先序：base-ai-functions-eval.md（P0 簽名解讀/模擬/allowance，P1 對手方/交易後驗證/gas/滑點，多鏈暫停）。
- 三店上線 groundmemo-muse（secrets 保留）：免費 `/api/sign/check`、`/api/simulate/check`、`/api/allowance/check`；付費 `/full` 各 US$0.01。discovery 更新 openapi 0.7.0 / well-known / llms / MCP（9 工具）。
- 修 Base RPC 限流：備援節點 + 循序呼叫 + 重試（先前付費模擬/allowance 回 502 未結算不收費，修後成功）。
- 代理錢包自付首筆結算各 US$0.01：sign tx 0x2a7ab02759c618e5cd6690a5c528b07f36fc67f8e9c60802cacf1da2580c1fa0、simulate tx 0xffd06f535efbf2d917166337815d5fa5358489dafa50c5edf81ae5c594c020d4、allowance tx 0x28850730b74be60e56b2f5e2ad0e5ae108ff4beb74191afde1b0b7f1ed187ca1。收款累計 0.16 USDC，尚無外部付費。
- 目錄：Bazaar 索引待結算後同步再查；Agentic.Market/x402scan 待同步。

## /earn 前端改版深藍星空（2026-12-23 上線）
- 使用者確認喜歡深藍宇宙風格：/earn 改深藍星空背景、星球+星座線、白圓角卡、優雅 serif 標題；保留信任元素（Vault 數據表、抽成/不保管揭露、FAQ、追蹤說明）。原 JS 功能（連錢包/入金/檢查/存款包/追蹤）不變。
- 部署 groundmemo-muse（只動它，CDP secrets 保留，核准通過）；線上驗證 /earn 200 新版（12038 bytes）、Earn 免費 API 200、付費未付款 402。

## /earn 連錢包沒反應修復＋質感加強（2026-12-23 上線）
- Bug：連接過程無狀態提示、切鏈 await 卡住按鈕更新、已授權錢包不自動填地址、多錢包擴充時 window.ethereum 可能指到不回應的錢包、簽名錯誤無提示，看起來像「連了底下沒反應」。
- 修復：EIP-6963 選錢包（MetaMask/Coinbase 優先）、連接狀態列即時提示＋45 秒逾時指引、地址自動填入、已授權錢包載入自動填、accountsChanged/chainChanged 跟隨、連接成功自動跑免費檢查；入金/檢查/存款包按鈕載入狀態＋輸入驗證＋結果捲動到可見處；簽名逐筆提示與錯誤訊息。
- 質感：對齊宣傳影片深藍星空——雙層星點閃爍、星球光暈/軌道環/浮動動畫、星座線描繪動畫＋星點脈動、白卡漸層與分層陰影、卡片依序浮現、serif 標題字距、按鈕 hover/按壓與輸入 focus 光圈、手機版與 reduced-motion 支援。
- 驗證：mock 錢包測試（連接填地址、自動檢查渲染、存款包、入金訊息、載入自動填）全過；部署 groundmemo-muse（只動它，ALCHEMY/CDP secrets 全保留，核准通過）；線上 /earn 200 新版、免費檢查 200、付費未付款 402、deposit-plan steakUSDC 2 calls。

## Coinbase for Agents 技能盤點（2026-12-23）
- 實查 https://www.coinbase.com/agents：官方範例含再平衡、市場感知 DCA、揭露交易提醒、持倉 X 光、晨間簡報、x402 付費數據深挖（US$1 以內）。方向與我們 x402 按次檢查一致。
- 盤點存 coinbase-agents-skills.md：安全檢查八店已齊，缺部位/市場/限額/交易後。P0 新店優先序：持倉 X 光、再平衡偏離、限額守門、報價滑點；P1 動能過熱、DCA 計畫包、交易後驗證、簡報打包、觀察清單快照；P2 股票/新聞/代客執行/多鏈先不做。未花錢、未開店，待決策後執行。

## P0 交易生命週期四店（2026-12-23 上線）
- 持倉 X 光 `/api/portfolio/check?address=`（ETH+USDC/WETH/cbETH/cbBTC+自訂 tokens，集中度/閒置 USDC）、再平衡偏離 `/api/rebalance/check?holdings=&targets=`、限額守門 `/api/guardrail/check?amount_usd=&single_limit_usd=&daily_limit_usd=`、報價滑點 `/api/quote/check?token_in=&token_out=&amount_in=`；免費簡版＋付費完整版各 US$0.01。discovery 更新 openapi 0.8.0（24 路徑）/ well-known（12 資源）/ llms / MCP（13 工具）。
- 部署 groundmemo-muse（只動它，ALCHEMY/CDP secrets 全保留，核准通過）；線上驗證四店免費 200、付費未付款 402 金額 10000/payTo/Builder Code 正確、假簽名 402 不結算、既有 Earn/allowance 免費 200 未受影響。
- 代理錢包自付首筆結算各 US$0.01：portfolio tx 0x0865561b7e5c7338bace568dfdec7bd796c8eb5c80839b4aea1d56b13e772cf0、rebalance tx 0xcf9fd8d7d057e875ec40845d933672d8c5a71bb757035dadf1f36a7c4c77a563、guardrail tx 0x648c1587b20572c2fb900371ab6da66fccacb0470456e1eead2da64d5f6ecdf9、quote tx 0x74e5c57a2bc2d1ed33839414812b9307232d49d326e9be72cbc66cfee4e5b99d。收款累計 0.20 USDC，尚無外部付費（皆自付，講實話）。
- 現在共十二間店；目錄索引待結算後同步再查。

## /earn UI 對齊星空海報＋中英雙版（2026-12-23 上線）
- 使用者嫌頁面質感跟影片有落差：照星空海報重做 hero——金色軌道 G 標誌、GroundMemo serif 大字、EARN·FINANCE·CLARITY 字距標籤、大星球（372px、邊緣光暈、城市燈火點、黃道環＋星座符號＋星座線）、白卡壓住星球（Check before you deposit、TODAY 膠囊、APY/RISK 大號 serif 數字、sparkline、風險滑桿）、發光膠囊 CTA「Explore your chart →」。檢查後 hero APY/RISK 即時更新真實數據。
- 英文版為預設，右上「中文/EN」切換全頁文案（含動態狀態訊息），localStorage 記住選擇。
- 部署 groundmemo-muse（只動它，ALCHEMY/CDP secrets 全保留，核准通過）；線上驗證 /earn 200 新版（34086 bytes，傳播延遲約數秒）、免費檢查 200（risk 45）、付費未付款 402。截圖需瀏覽器端確認（本機無 chromium）。

## CDP MCP（2026-12-23）
- CDP Docs MCP 已裝唯讀 custom.cdp-docs（https://docs.cdp.coinbase.com/mcp，免 key，白名單 search/filesystem，封鎖 submit_feedback），實測 search 正常。
- CDP CLI MCP 評估存 cdp-mcp.md：錢包/簽名/Policy/Onramp/x402 全套，值得裝但需使用者本人產生 wallet secret（不貼聊天）並先設限額 Policy；未裝、未花錢，待決策。

## /earn 特效 UI 對齊影片（2026-12-23 上線）
- 找到落差真因：上一版 hero 標記（gmark/wordmark/herocard/cta 等）已加進 HTML，但對應 CSS 整段缺失，畫面等於沒排版。
- 補全並升級特效：canvas 星空流動（星點上漂+閃爍+十字星芒+滑鼠視差）＋流星、星雲光暈漂移、大星球（372px、城市燈火點、邊緣光暈呼吸、黃道環 140 秒緩轉、星座線描繪）、白卡壓星球下緣浮現＋桌面 3D tilt、APY/RISK 數字滾動（count-up）、sparkline 描繪、風險滑桿動畫、CTA 發光脈動＋流光掃過、卡片捲動浮現（IntersectionObserver）、按鈕流光 hover；prefers-reduced-motion 關閉動畫。載入自動跑免費檢查，hero 數字即時滾動到真實值。中英雙版切換保留。
- 部署 groundmemo-muse（只動它，ALCHEMY_API_KEY＋CDP 兩把 secrets 部署前後都在，核准通過）。

## 協議對齊＋交易後驗證＋打包檢查（2026-12-23 上線，feature/protocol-tx-bundle）
- MCP x402 對齊：付費工具 `groundmemo_full_check`（kind+params，16 工具）；未付款回 isError＋structuredContent/content 同一份 PaymentRequired（bazaar input type=mcp、toolName），付款放 `params._meta["x402/payment"]`，收據回 `result._meta["x402/payment-response"]`。免費 tx/bundle 工具同步新增。MCP bundle 自付結算實測全 loop 通。
- payment-identifier optional：402 全店宣告；同 id＋同指紋（條款/資源/付款人）15 分鐘 KV 快取回播不重複結算（X-Idempotent-Replay），同 id 不同請求 409，格式錯誤 400，無 id 照常。實測：tx 自付→重播同 tx 不再扣→換 hash 同 id 回 409。
- 交易後驗證店：免費 `/api/tx/check?hash=`、付費 `/full` US$0.01；狀態/確認數/gas 費/Transfer+Approval 解碼/預期比對/verdict。首筆自付結算 tx 0x5591950786227c9336f25d0248c3edc42895542083190e968b7c0b69764b5eca。
- 打包檢查 bundle：免費 `/api/bundle/check?address=`、付費 `/full` US$0.03；portfolio+earn 必跑，allowance/guardrail/quote 選配，單段失敗降級標明、全段失敗才不結算，combined verdict。經 MCP 付費工具首筆自付結算 tx 0xe0a32c727f5f7afae2811df09045c807f934b913b1c52a3286771582a86010e3。
- discovery 更新 openapi 0.9.0（28 路徑）/well-known（14 資源）/llms/root；402 resource 補 tags/iconUrl；結算回應帶回 facilitator EXTENSION-RESPONSES（本次兩筆 bazaar status=processing）。
- 部署 groundmemo-muse（KV 分段 staging 組裝，因單參數 128k 上限；staging 已刪），ALCHEMY/CDP secrets 全保留，核准通過。線上驗證：tx/bundle 免費 200、付費未付款 402 金額正確、假簽名 402 invalid_exact_evm_payload_signature 不結算、MCP 16 工具與未付款挑戰形狀正確、/earn 200（前端未動）。
- 收款累計 0.24 USDC（實查收款地址餘額），全自付、尚無外部付費。現在共十四間店（十二間＋tx＋bundle）。
- 目錄同步實查（2026-12-23）：Bazaar search 目前只索引 Solana/Base/Earn 三資源；seller/package/sign/simulate/allowance/P0 四店/tx/bundle 尚未出現在 search（結算時 bazaar 回 processing，索引非同步，待再查）。Agentic.Market 公開搜尋查不到 GroundMemo 專頁、x402scan 公開搜尋查不到、Glama 公開搜尋仍查不到 groundmemo（claim 待同步出現後使用者本人登入）。保活：最近結算 2026-12-23，30 天移除風險暫無。

## P1 四店＋推廣包（2026-12-23 上線，feature/p1-shops-promotion）
- 新四店：動能過熱 `/api/momentum/check?token=`、DCA 計畫包 `/api/dca/check?amount_usd=&periods=&interval_days=`（amount_usd 為總預算）、簡報打包 `/api/briefing/check?address=`、觀察清單快照 `/api/watchlist/check?tokens=`；免費簡版＋付費完整版各 US$0.01。現在共十八間店。既有十四間＋新四間目錄描述全改「Use this when…」開頭＋agent/pre-trade/check before 關鍵字（353–423 字元）。
- discovery 更新 openapi 0.10.0（36 路徑）/well-known（18 資源）/llms/root；MCP 20 工具（新增四免費工具，full_check kind 擴至 18）。
- 部署 groundmemo-muse（KV 分段 staging 組裝，staging 已刪；核准卡已核准通過），ALCHEMY/CDP secrets 全保留。線上驗證：四店免費 200、付費未付款 402 金額 10000/payTo/Builder Code/payment-identifier/bazaar 齊全、假簽名 402 不結算、Earn 免費 200、/earn 200（前端未動）。
- 代理錢包自付首筆結算各 US$0.01：momentum tx 0x1a340e09c082c4183e0fa88d544a85b4fa46be55e859327605dbc9357e314a28、dca tx 0xfd23f8d874d603f4bd5dc510de62a4f752b69c5ce2fd17b9d5a51fb3c08618f6、briefing tx 0x01cec19a6f6f4206148ddd93c5a10008e0fc66e3feff1266f6827fb1f7dd2a80、watchlist tx 0x59fc7dc39d8e54c1fc3d1d5563e85acaac00f8414a416fd8161948544d8f96b1。收款累計 0.28 USDC（實查收款地址餘額），全自付、尚無外部付費。
- 推廣包 promotion-pack-2026-12-23.md：GitHub README 草稿（已更新十八間 live 並推上 repo，舊 hackathon 段保留）、X 三版草稿（不發等使用者確認）、awesome-x402 更新草稿（fork 403/issue 核准逾時，推薦手動 fork+PR）、目錄狀態清單與保活（30 天無結算移除，最近結算 2026-12-23）、MCP 描述優化候選。目錄索引待結算後同步再查，不宣稱已索引。

## 全權發布包（2026-12-23）
- 使用者全權：圖配文標記、該發發、該申請申請、免費就用。發布包存 publish-pack-2026-12-23.md（X 十八間英文/中英圖配文 tag @baseposting @CoinbaseDev @BaseAPAC、Office Hours 講稿、申請與目錄清單）。
- awesome-x402 issue 用 GitHub 連接器送出被擋 403 Resource not accessible by integration，未送出；需瀏覽器登入 GitHub 手動 fork+PR 或開 issue。
- X 發文、Base Office Hours/Builder Grant/Solana 表單、Glama claim 均需瀏覽器登入送出，子代理無法操作，交父代理瀏覽器任務執行。未花錢。

## 目錄同步＋Glama＋Office Hours＋awesome 實查（2026-12-23 晚間）
- Bazaar discovery search（公開免 key）仍只索引 3 資源：Base/Solana 代幣盡調（各 US$0.05）＋Earn（US$0.01）；其餘 15 間仍 processing 待同步，不宣稱 18 間已索引。保活死線約 2027-01-22，建議 2027-01-17 前檢查，自付保活需使用者點頭。
- Agentic.Market 專頁存在（agentic.market/?service=groundmemo-muse-lovekry19950411-workers-dev），公開頁看不到完整 endpoint 數，先前兩條紀錄維持待同步說法。
- x402scan id 核對：49f1 版頁面 Not Found（promotion-pack 筆誤），正確是 `4a4d4872-a31c-49f2-a1c7-2e305e7e7fd6`（200，資源數公開頁讀不到待瀏覽器確認）。
- Glama 已出現：glama.ai/mcp/connectors/io.github.lovekry19950411-wu/groundmemo，Healthy、uptime 100%、13 工具（Registry 0.6.1 舊版，線上已 20 工具，待發新版同步）、評分 4/5、4/5、5/5、4/5；未 claim，待使用者本人登入連結 GitHub claim（免費）。
- Office Hours：docs.base.org/get-started/builders 的 Book 指向 Google 表單 forms.gle/iG1oWfGkuMPAp8HX7，10 欄全必填、第一頁無選時段（每週五）、未送出；欄位值已備好，唯一卡點是必填 Loom 走查影片連結還沒有，錄好後交瀏覽器任務填送。
- awesome-x402：README 全文無 GroundMemo；分類 Ecosystem Projects → DeFi & Finance、格式與 PR 慣例已實查，18 live 版一行＋PR/issue 內文＋手動 fork+PR 步驟備好（連接器 403 不重試）。
- 細節與證據連結：directory-office-awesome-2026-12-23.md。未花錢、未登入、未送表單、前端未動；收款累計 0.28 USDC 全自付、尚無外部付費。

## 下一批四店 gas/contract/counterparty/rewards（2026-12-23，本機完成、待部署驗證）
- 評估：沿 Base 交易鏈、AI agent 會踩到、免費資料源現成，選送出前 gas、互動前 contract、轉帳前 counterparty、Earn 後 rewards 四間；橋前（多鏈/付費源）、launchpad 開店檢查（重疊 seller）、股票新聞、代客執行不做。現在共二十二間店（部署後）。
- 端點：免費 `/api/gas/check`、`/api/contract/check?address=`、`/api/counterparty/check?address=`、`/api/rewards/check?address=`；付費 `/full` 各 US$0.01（KIND_001、Builder Code、payment-identifier、bazaar Use this when… 388–418 字元）。discovery OpenAPI 0.11.0（44 路徑）/well-known（22 資源）/llms/root/agent-registration；MCP 24 工具（新增四免費工具，full_check kind 擴至 22）。前端 /earn 未動。
- 資料源實查：Sourcify v2 免 key 查 Base USDC 回 exact_match＋proxyResolution＋deployment；Merkl user rewards 免 key；Base RPC gas/feeHistory 可用。單源失敗降級標明；核心源全失敗免費版降級 200（分數 null）、付費版不結算。合約/對手方特別判讀 ERC-1967 proxy shell（智能錢包形狀，如收款地址本身）與 EIP-7702 委派，避免誤報。
- 本機驗證（node 直接呼叫 handler）：四店免費 200（gas 0.006 gwei、contract USDC exact_match proxy、counterparty 收款地址判 possible_smart_wallet_proxy 分數 0、rewards 零值 total 0）、壞輸入 400、四店付費未付款 402 金額 10000/payTo/Builder Code/bazaar/payment-identifier 齊全、假簽名本機無 CDP secret 回 502 facilitator_unavailable 未結算無收據（線上應回 invalid signature）、MCP 24 工具＋gas 免費工具＋full_check kind=contract 未付款挑戰正確、既有 earn/momentum 免費 200、watchlist/base 付費 402、/earn 200 未受影響。
- 本次不花錢：未做代理錢包自付結算。待辦：部署（核准卡需使用者點）→線上驗證（免費 200/未付款 402/假簽名 402 不結算/既有店抽查//earn 200，含 counterparty Alchemy transfers 線上是否可用）→首筆自付結算待使用者授權（目錄索引需結算觸發）→feature 分支合併 main。
- 部署卡點（2026-12-23）：KV 分段 staging 第 0 段已核准上傳（staging:deploy:20261223b:0 在 tracker KV，待部署完成後清理）；第 1 段核准卡逾時未執行，依指示不自行重試。線上仍是十八間店版本，新四店尚未上線、未合併 main。待使用者在場核准後：續傳 staging 第 1/2 段（或重傳三段）→final 組裝部署（sha256 驗證、secrets 前後檢查、staging 清理）→線上驗證→feature 分支合併 main。staging payload 產生方式見本段與 worker.js sha256 7df2aaa7a9587bb563ab9999bd2e358d8eed89b042db0e46bcbe9721cfac294f（541561 bytes）。

## 下一批四店部署＋首筆結算（2026-12-23 上線，二十二間）
- 使用者在場核准，KV 分段 staging（20261223c 三段）組裝部署 groundmemo-muse，sha256 7df2aaa7a9587bb563ab9999bd2e358d8eed89b042db0e46bcbe9721cfac294f 驗證通過，ALCHEMY/CDP secrets 部署前後全保留，staging 已清理（含舊 20261223b:0）。前端 /earn 未動（200）。
- 線上驗證（傳播約一分鐘內偶有舊版 404，之後穩定）：gas/contract/counterparty/rewards 免費全 200、付費未付款全 402（金額 10000、payTo 正確、bazaar/builder-code/payment-identifier 齊全）、假簽名 402 invalid_exact_evm_payload_signature 不結算、Earn 免費 200、openapi 0.11.0（44 路徑）、well-known 22 資源、MCP 24 工具。
- 代理錢包自付首筆結算各 US$0.01：gas tx 0x89ffdd9bbc386159d489cce74a974ae90816998535be5f70d045a402a636232e、contract tx 0x2ca9ee7fc091f740c1581ec81d38b881beb74106e962633938acce2b935f5e96、counterparty tx 0x7ac38c182c1968d77e29dd47d9bf1d05e8e1fc89b8506df3e29ce0aec8b4dfb9、rewards tx 0xed64f393f18d33659cbc866b076e555652dc7ff762a766a9179e3f5be88ea31b。收款累計 0.32 USDC（實查）、代理錢包剩 0.68 USDC，全自付、尚無外部付費。
- 目錄索引待結算後同步再查，不宣稱已索引。

## 2026-12-23 需求實查（demand.md）
- Bazaar 24 類查詢去重 317 資源：真需求在 US$0.001–0.002 高頻資料（天氣 23人/2384次、Gas 25人、網頁爬取 17人、代幣價格 12人、圖片 27人）；檢查類單家付款者多半 1–6 人。
- 我們 22 間只有 4 間進 Bazaar 搜尋（Base/Solana memo、Earn、gas 新索引），沒被買主因是找不到+太貴（US$0.01 為高頻中位數 5 倍、memo US$0.05 為 25 倍）+低頻。
- 缺口建議：gas 降 US$0.002、補代幣價格/天氣/預測市場高頻店（免費資料源），待使用者決策。尚無外部付費。
