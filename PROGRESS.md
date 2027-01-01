# 進度（PROGRESS）

## 現在在哪
- /grant-gmemo 連接層修復已部署（2026-12-24）：查證管理員 0xc977…f8b 是智慧帳戶（鏈上有 proxy code），舊頁只靠 window.ethereum 在 Base App 按了沒反應。新版主按鈕 Connect to Base（Coinbase Wallet SDK 4.3.0，smartWalletOnly，appChainIds [8453]，esm.sh 主載＋jsdelivr 備援，頁面載入即預載保留點擊手勢），次按鈕 App 內錢包（EIP-6963＋window.ethereum）；診斷欄常駐顯示 SDK/App內錢包/路線/帳戶，每次點擊立即回饋、逾時明示；hasRole/模擬/receipt 改走公開 Base RPC。部署 groundmemo-muse（KV 分 4 段 staging:grantSdk20261224 組裝、chunk 已刪、sha256 49d43a0f…a3eb0c、ALCHEMY/CDP secrets 全保留、核准卡 5 張使用者點過）。線上驗證：/grant-gmemo 200 含 Connect to Base/smartWalletOnly、gas/earn/mint 200、supply 仍 0。待使用者用手機一般瀏覽器開頁按 Connect to Base（同 passkey）→確認授權；授權成功後代理代鑄 1 億到管理員、驗證、renounce 還權。未實測真機 passkey 連接，不宣稱已通；失敗一次就停、看診斷欄截圖。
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

## GMEMO B20 建幣包（2026-12-24）
- 未簽名包備好存 gmemo-issue.md：B20 Asset、GroundMemo/GMEMO/18、cap 10億、admin 收款地址、MINT/PAUSE/UNPAUSE/METADATA 給 admin、不授權 SEIZE_ROLE、未 mint（supply 0）。
- 模擬驗證：eth_call 成功預測地址 0xb200000000000000000000b9a231e6299d24b51c、estimateGas 311,805。未簽名未送出，待使用者自簽後回報 tx hash 再驗證。

## 2026-12-24 GMEMO 一鍵簽名頁上線
- `/issue-gmemo` 已部署 groundmemo-muse：https://groundmemo-muse.lovekry19950411.workers.dev/issue-gmemo （noindex）。連錢包（EIP-6963）→檢查帳戶=管理員 0xc977…f8b、Base 鏈（自動切換）→eth_call 模擬成功才開放「確認發行」→eth_sendTransaction（to B20 Factory、value 0、calldata 與 gmemo-issue.md 逐字一致，已驗證）→顯示 tx＋Basescan 連結並輪詢 receipt。帳戶/鏈/模擬任一不對都擋下不送。
- 部署注意：worker 已 588KB，deploy.mjs 的 --arguments-json 超過參數長度上限（Argument list too long）。本次改 gzip+base64 分 3 段存 tracker KV（gmemo-deploy-chunk-*）再組裝部署，部署後已刪 chunk、secrets 三個都在（ALCHEMY/CDP×2）。之後部署都要用分段法或先瘦身。
- 驗證：/issue-gmemo 200、health 200、/earn 200、gas 免費 200、price 付費未付 402。
- 尚未發行：等使用者手機錢包（內建瀏覽器）開頁按確認；成功後驗證代幣地址 0xb200…4b51c、cap、角色、無 seizer、supply 0。

## 2026-12-24 /issue-gmemo Base App 相容修復
- window.ethereum（Coinbase/Base）優先、coinbaseWalletExtension、載入偵測輪詢提示、eth_accounts 先行、Coinbase Wallet SDK fallback。已部署驗證 200，secrets 保留。待使用者 Base App 重新整理再按連接。

## 2026-12-24 代理發行 GMEMO 卡 gas
- 使用者授權代理錢包發行、管理員/收款仍使用者地址。模擬 from 代理錢包成功，預測代幣地址改為 0xb200000000000000000000d4ed7f7c4ee59f9b7d（sender 不同），gas 311,293、估約 0.0000019 ETH。
- 代理錢包 Base ETH 餘額 0（只有 USDC），無法付 gas，未送出、未發行。需使用者轉極小額 Base ETH（建議 0.0001 ETH）到代理錢包 0xF353ec94fA1d54B87df14D4F6b8767fD7Ae1D762 後再送。

## 2026-12-24 GMEMO 已發行（代理錢包代送，使用者授權）
- 使用者轉 0.0001 ETH 到代理錢包後送出，tx 0x9f1ceb411b0c4c979877d52435e8682e13bd1b845ed5bad8f22ab4027e485740，區塊 74269675，gasUsed 307,684，status success。
- 代幣地址 0xb200000000000000000000d4ed7f7c4ee59f9b7d（sender 為代理錢包故與原預測不同），GroundMemo/GMEMO/18，totalSupply 0，supplyCap 10 億顆。
- 角色驗證：管理員 0xc97785f7eeabaffde32436842ad4824cb4141f8b 持有 DEFAULT_ADMIN/MINT/PAUSE/UNPAUSE/METADATA；SEIZE_ROLE 管理員與代理錢包皆無；代理錢包無任何角色。
- 下一步：mint 分配、流動性、空投、圖示上架，逐項決策；不承諾收益。

## 2026-12-24 白皮書 0.2 補紕漏
- whitepaper.md 更新：GMEMO 已發行地址/tx/supply0、mint 分配順序、持幣門票、裂變分潤 30%、流動性換回誠實揭露、admin 可調 cap/seizer 揭露。
- 新增 whitepaper-en.md 英文版，數字一致。
- PDF 以 artifact groundmemo-whitepaper 更新中。

## 2026-12-24 /issue-gmemo 移除 Coinbase SDK fallback
- 使用者按連接跳預設瀏覽器：移除 @coinbase/wallet-sdk smartWalletOnly fallback 與 EIP-6963/coinbaseWalletExtension 偵測，pickProvider 只回 window.ethereum，沒偵測到就提示留在 Base App 重新整理，不跳外部瀏覽器。
- 已部署 groundmemo-muse（KV 分 5 段組裝、chunk 已刪、sha256 157dee4e…8803、ALCHEMY/CDP secrets 保留）。線上驗證：/issue-gmemo 200、gas 免費 200、線上 worker 無 sdkFallback/wallet-sdk。
- 待使用者 Base App 重新整理再按連接；若仍沒偵測到錢包，截圖頁面訊息回報（代表 Base App 未注入 window.ethereum，需換開法）。

## 2026-12-24 GMEMO referral 30% + 持幣折扣 + AI 搜尋優化上線
- referral 記帳實作：付費端點加 ?ref=<推薦錢包>，結算成功後記 30% 到 tracker KV 帳本（ref:<addr>），自薦/自付錢包/失敗/replay 不記；免費查 GET /api/referral/check?address=。撥付批次 USDC/GMEMO，只分真外部付費。
- 持幣查詢 GET /api/gmemo/check?address=（餘額/supply/級距 10k=10%、100k=30%、1M=50% off）；折扣啟用條件 mint+流動性後，文案誠實標示，USDC 按次永遠開放。
- llms.txt 新增 flywheel 段（Discover→Hold→Pay→Refer）；openapi 0.13.0 description/x-guidance 加 GMEMO+referral 關鍵字。
- mint 分配準備存 gmemo-mint-referral-plan.md（50/30/10/5/5，建議首批只鑄空投+流動性 1 億）；mint 角色在管理員，尚未執行、supply 仍 0。
- 部署 groundmemo-muse（KV 分 3 段組裝、chunk 已刪、secrets 三個保留、sha256 075654c9…）。線上驗證：gmemo/referral/gas/earn 200、付費未付 402、llms flywheel 段在、openapi 0.13.0（快取傳播後）。
- X 英文飛輪推文草稿+配圖備好在 gmemo-mint-referral-plan.md，待瀏覽器任務用 @OpenBotHQ 發（generic subagent 不能開瀏覽器）。

## 2026-12-24 /mint-gmemo 一鍵鑄造頁（本機完成、部署卡核准逾時）
- 新增 `/mint-gmemo`：連錢包（只用 window.ethereum，不跳瀏覽器）→檢查帳戶=管理員 0xc977…f8b、Base 鏈、totalSupply 仍 0（非 0 擋下防重複）→eth_call 模擬 mint 成功才開放「確認鑄造 1 億 GMEMO」→eth_sendTransaction 到代幣 0xb200000000000000000000d4ed7f7c4ee59f9b7d、value 0、mint(管理員, 1億顆) calldata 0x40c10f19…，顯示 tx+Basescan 並輪詢 receipt。
- 模擬驗證（公開 Base RPC）：supply 0、eth_call mint 成功、estimateGas 0x12cd7（77,015）。node --check 通過，worker sha256 9db07feaf97ca17150ae011cdcc085b71b9b26718a3f48329cedf25e0e7fd6fa（605,260 bytes）。
- 部署未完成：KV 分段上傳第 0 段核准卡逾時（approval_expired，未執行），依指示不自行重試。待使用者在場核准後：續傳 4 段（/tmp/chunk*.json + /tmp/final.json，sha 驗證、secrets 檢查、chunk 清理）→線上驗證 /mint-gmemo 200。網址（部署後）：https://groundmemo-muse.lovekry19950411.workers.dev/mint-gmemo ，部署前不要給使用者開（會 404）。

## 2026-12-24 /mint-gmemo 部署完成（續傳）
- 使用者在場核准，KV 分 4 段（staging:mint20261224）組裝部署 groundmemo-muse，sha256 9db07fea…d6fa 驗證通過，ALCHEMY/CDP secrets 部署前後全保留，chunk 已刪。
- 線上驗證：/mint-gmemo 200（含「確認鑄造 1 億 GMEMO」、window.ethereum）、gas 免費 200、/earn 200。
- 網址：https://groundmemo-muse.lovekry19950411.workers.dev/mint-gmemo ，待使用者 Base App 開頁連錢包按確認鑄造 1 億（空投 5,000 萬＋流動性 5,000 萬，mint 到管理員地址）。尚未 mint、supply 仍 0。

## 2026-12-24 /grant-gmemo 授權頁上線
- 使用者 /mint-gmemo 按了沒反應，改授權代理暫時當管理代鑄、鑄完還權。新增 `/grant-gmemo`：連錢包（只用 window.ethereum）→檢查帳戶=管理員 0xc977…f8b、Base 鏈、代理尚無 MINT_ROLE（hasRole 已有就擋）→eth_call 模擬 grantRole 成功才開放「確認授權代理鑄造」→eth_sendTransaction 到代幣 0xb200000000000000000000d4ed7f7c4ee59f9b7d、value 0、grantRole(MINT_ROLE 0x154c…3686, 代理 0xF353…1D762) calldata 0x2f2ff15d…，顯示 tx+Basescan 並輪詢 receipt。頁面明示授權期間代理可鑄（cap 10 億內）、鑄 1 億到管理員地址後放棄權限、管理員隨時可收回、不承諾收益，noindex。
- 鏈上驗證（公開 Base RPC）：管理員持有 MINT_ROLE、代理尚無；grantRole eth_call 模擬成功、estimateGas 0xcf7c（53,116）。node --check 通過，本機 handler /grant-gmemo 200。
- 部署 groundmemo-muse（KV 分 4 段 staging:grant20261224 組裝，使用者在場核准 5 張卡全 approved，sha256 07ff3dc8…9f7 驗證通過，ALCHEMY/CDP secrets 部署前後全保留，chunk 已刪）。
- 線上驗證：/grant-gmemo 200（含「確認授權代理鑄造」與 grant calldata）、/mint-gmemo 200、gas 免費 200、/earn 200。
- 網址：https://groundmemo-muse.lovekry19950411.workers.dev/grant-gmemo ，待使用者 Base App 開頁連錢包按確認授權；授權成功回報 tx 後，代理代鑄 1 億到管理員地址、驗證 supply/餘額、再 renounceRole 還權並驗證代理無 MINT_ROLE。尚未授權、supply 仍 0。

## 2026-12-24 Bazaar 索引實查（5/25）
- 公開免 key API 交叉核對：discovery search `query=GroundMemo&limit=20`（partialResults=false）與 merchant `payTo=0xc97785f7eeabaffde32436842ad4824cb4141f8b`（pagination total=5）回同一集合，25 間中已索引 5 間：prediction（US$0.002，近30天 2 呼叫／2 付款者）、gas（US$0.002，2／1）、Earn（US$0.01，1／1）、Base 代幣（US$0.05，1／1）、Solana 代幣（US$0.05，1／1）。其餘 20 間（seller/package/sign/simulate/allowance/portfolio/rebalance/guardrail/quote/tx/bundle/momentum/dca/briefing/watchlist/contract/counterparty/rewards/price/weather）未出現在本次結果，不宣稱已索引。細節存 `bazaar-index-2026-12-24.md`，未花錢。
- 注意：prediction 顯示 2 位付款者，與只記代理錢包自付 1 筆不一致；未核對收款地址轉入紀錄前，不宣稱已有外部付費收入，待查第二位付款者。

## 2026-12-24 GMEMO 首批 mint 完成 + 代理還權
- 使用者經 /grant-gmemo（Coinbase Wallet SDK Connect to Base 修復版）授權代理 MINT_ROLE；鏈上實查 hasRole 代理=true、管理員=true、supply 0。
- 代理代鑄 1 億 GMEMO（空投 5,000 萬＋流動性 5,000 萬份額）到管理員 0xc97785f7eeabaffde32436842ad4824cb4141f8b：tx 0x20f0d57fe98a418a31e5a68fbd5b1672f181ab86f53083b8febd4589b9549aff，block 74414995，gasUsed 76,130，status success。腳本 ~/workspace/agent-wallet/mint-gmemo.mjs（模擬先行、supply 非 0 擋下）。
- 代理隨即 renounceRole 還權：tx 0xbf073725b1406c1aa412d684d2fbb3979829c49e7847546df2faefeb7d16a164，block 74415000，gasUsed 24,125，status success。
- 驗證：totalSupply=100,000,000 GMEMO、管理員餘額=100,000,000、hasRole 代理=false、管理員=true；/api/gmemo/check 回 balance/supply 1 億、status live、whale 50% 級距。尚無流動性池、不可宣稱可換回；折扣實際啟用仍待流動性。

## 2026-12-24 第 26 間小白一鍵授權助手（本機完成、部署卡核准逾時）
- 使用者拍板先發 X 鑄造公告、接著開第 26 間。賣 GMEMO 實證痛點：Base 智慧帳戶 admin 暫時授權 agent 角色（B20 MINT_ROLE）時 Basescan Write 組不出 calldata、裸 window.ethereum 靜默沒反應、智慧帳戶進不了 MetaMask。
- 端點：免費 `GET /api/grant/check?admin=&token=&agent=[&role=MINT_ROLE|DEFAULT_ADMIN_ROLE|0x<64hex>]` 診斷 admin 智慧帳戶/EOA、角色持有者、role-admin、admin 能否授權、agent 是否已授權、B20 precompile 偵測、verdict+白話下一步；付費 `/full` US$0.01（KIND_001、Builder Code、payment-identifier、bazaar Use this when…）給 eth_call 模擬+gas 估算、未簽名 grant/revoke/renounce 交易包、Connect to Base smartWalletOnly 一鍵頁配方+診斷欄、小白死路警告、GMEMO 實證 tx。不保管、不代簽，admin 只確認一次、可隨時 revoke。
- discovery 同步：openapi 0.14.0（52 路徑）、well-known 26 資源/52 endpoints、llms 26 間+GMEMO supply 改 100M 已鑄、root 清單、MCP 28 工具（新增 groundmemo_grant_check 免費工具，full_check kind=grant、paid info enum 同步，serverInfo 0.14.0）。
- 本機驗證（node 直接呼叫 handler，鏈上真值 GMEMO）：免費 200 verdict=ready_one_confirmation、admin_type=smart_account_or_contract、agent_has_role=false（已還權）、admin_has_role=true、admin_can_grant=true、likely_b20=true、simulation_ok=true、supply 1 億；壞輸入/壞 role 400；未付 402 金額 10000/payTo/Builder Code/bazaar/payment-identifier 齊全；假簽名本機無 CDP secret 回 502 facilitator_unavailable 未結算（線上應回 402 invalid signature）；openapi/well-known/llms/root/既有 gas 免費/price 未付 402//earn 全正常；MCP tools/list 28、免費 grant 工具 verdict 正確、付費 kind=grant 挑戰金額 10000。worker sha256 7f88029219b6dac6b06e0b70e59bcd4b6a6639c3be9464d38dc9d9d94dd11fb5（654,117 bytes），node --check 通過。
- 部署未完成：KV 分 4 段 staging:grant26-20261224，chunk 0/1/2 已核准上傳成功，chunk 3 核准卡逾時未執行，依規則不自行重試。線上仍是 25 間版本，/api/grant/check 尚未上線、未做代理自付結算。待使用者在場核准後：續傳 chunk 3（/tmp/chunk3.json）→final 組裝部署（/tmp/final.json，sha256 驗證、secrets 前後檢查、chunk 清理）→線上驗證（免費 200 verdict、未付 402、假簽名 402 不結算、discovery/MCP 計數、既有店抽查、/earn 200）→首筆自付結算 US$0.01（目錄索引需結算觸發，代理錢包餘額先查）。

## 2026-12-24 第 26 間部署完成（續傳 chunk 2/3/final）
- 使用者在場核准 3 張卡（chunk 2、chunk 3 上傳＋final 組裝部署）全 approved；/tmp 分段檔已不在，重新產生（gzip+base64 213,436 字元分 4 段、每段 53,359，與先前一致）。
- 部署 groundmemo-muse，sha256 7f88029219b6dac6b06e0b70e59bcd4b6a6639c3be9464d38dc9d9d94dd11fb5 組裝驗證通過，ALCHEMY/CDP 三個 secrets 部署前後全保留（未讀值），staging chunk 已刪。
- 線上驗證：免費 /api/grant/check 200 verdict=ready_one_confirmation、admin 智慧帳戶、agent_has_role=false、admin_can_grant=true、simulation_ok=true；付費 /full 未付 402 金額 10000/payTo 正確/bazaar+builder-code+payment-identifier 齊全；openapi 0.14.0（52 路徑）、well-known 26 資源/52 endpoints、MCP 28 工具含 groundmemo_grant_check；gas 免費 200、/earn 200，舊服務沒壞。現在共二十六間店。
- 尚未做首筆代理自付結算 US$0.01（目錄索引需結算觸發）；尚無外部付費，不可宣稱已索引。

## 2026-12-24 GMEMO 空投 opt-in 表單上線
- Google Forms 未連接，改自家 Worker 免費表單：https://groundmemo-muse.lovekry19950411.workers.dev/airdrop（英文，追蹤/點讚/轉發後填信箱+X+Base錢包+身分+轉發證明，開發者選填 endpoint，知情同意必填，不收私鑰/助記詞）。
- POST /api/airdrop/apply 存 TRACKER KV（airdrop:entry:<wallet>，wallet/email/X 三重去重 409），不直接送 69 個 Bazaar 錢包，有來要才給。
- 部署 groundmemo-muse sha256 dbc1828fa8963745db24441ec31a64ce587f205bb5461ec2401bd38ae336ec95，核准卡 5 張全 approved，secrets 保留，staging 已刪。本機 page 200/apply 201/duplicate 409；線上 /airdrop?v=1 200、壞輸入 400、gas/earn/grant 200。裸 /airdrop 可能短暫吃到部署前 404 快取（max-age=300），立即發 X 用 /airdrop?v=1。
- X 英文空投文尚未發（子代理無瀏覽器），文案在 gmemo-x-airdrop-campaign.md，父代理填表單連結後用 @OpenBotHQ 發。尚未送任何幣。

## 2026-12-24 首批外部用戶空投 88,888（待部署核准＋使用者一次確認）
- 使用者拍板：今天 3 個外部付費地址各發 88,888 GMEMO 附 memo，發 X 宣傳。地址鏈上實查：0xc9c7…1670（02:02）、0x35fe…c030（17:21）、0xa1d1…1978（21:20），各付 0.002 USDC。明細與 X 英文文案在 gmemo-first-airdrop-88888.md。
- 授權頁 /airdrop-88888 本機完成：Connect to Base smartWalletOnly＋診斷欄＋餘額/防重送檢查＋三筆 transferWithMemo（memo `GMEMO-airdrop:refer30%`）模擬全成功（gas ~57,536/筆，收款方餘額皆 0，管理員 1 億），一次 wallet_sendCalls 原子批量確認。node --check 通過，worker sha256 33f8fa3f…91b7。
- 部署卡 Cloudflare 核准逾時（chunk 0 未執行），線上 /airdrop-88888 仍 404，尚未送幣、尚未發 X。使用者在場核准 5 張卡（4 chunk＋final，.scratch/ 已備）部署驗證後，給他網址一次確認；送出驗證後才發 X。

## 2026-12-24 首批空投 88,888 授權頁部署完成
- 使用者在場核准，4 chunk 上傳＋final 組裝部署 groundmemo-muse，sha256 33f8fa3f…91b7 驗證通過，ALCHEMY/CDP 三 secrets 保留，staging chunk 已刪。（final 腳本 KEY/SHA 字串替換 bug 已修：ALCHEMY_API_KEY、digest SHA-256。）
- 線上驗證：/airdrop-88888 200（含 88,888、Connect to Base、smartWalletOnly、wallet_sendCalls、memo）、gas/earn/airdrop 200，舊服務沒壞。
- 待使用者開 https://groundmemo-muse.lovekry19950411.workers.dev/airdrop-88888 一次確認送 3×88,888 GMEMO 附 memo；送出驗證到帳後才發 X。尚未送幣、尚未發 X。

## 2026-12-24 首批空投 88,888 已送出並驗證到帳
- 使用者一次確認送出，tx 0xb7dc15eab2095ea94d80b6963d03490ca15c3b30f84e6f4a0677baaa14764774，block 74687643，status success。
- 鏈上驗證：3 筆 Transfer 各 88,888 GMEMO 到 0xc9c7…1670、0x35fe…c030、0xa1d1…1978，各附 Memo 事件 `GMEMO-airdrop:refer30%`；三地址餘額各 88,888，管理員餘額 99,733,336（共送 266,664）。
- X 英文宣傳文待父代理瀏覽器發布（文案 gmemo-first-airdrop-88888.md，加 tx 連結）。誠實 no pool／不承諾收益。

## 2026-12-24 第 27-29 間 prediction 流程店上線 + 空投申請檢查
- 使用者拍板照 prediction-axis 報告開流程: 第27間賠率異動 `GET /api/prediction/move/check?slug=`(或?q=) 免費現價/24h變化pp/方向/spike分級, 付費/full US$0.002 給1h/6h/24h/7d變化+最大單步+序列摘要; 第28間流動性滑點 `/api/prediction/liquidity/check?slug=&amount_usd=100` 免費best bid/ask+spread+verdict, 付費 US$0.005 給深度分層+走ask book估計成交均價/滑點+薄市場旗標; 第29間倉位守門 `/api/prediction/size/check?probability=&price=&bankroll_usd=&max_loss_pct=2` 免費保守上限/最大虧損/verdict, 付費 US$0.01 給分數Kelly情境(guardrail封頂)+曝險headroom+連敗情境。純計算/公開資料, 不給方向、不下單、不保管, 附非投資建議聲明。
- 資料源: Polymarket Gamma + CLOB book 免key; CLOB prices-history 已退役(410), 改 Data API v2 `data-api.polymarket.com/v2/prices-history?token_id=&interval=1w&bucketSeconds=3600` 實測通。prediction 免費/付費回應加 machine-readable next_actions 指向三間新店(帶slug)。
- discovery同步: openapi 0.15.0(58路徑)、well-known 29資源/58 endpoints、llms 29間、root清單、MCP 31工具(新增3免費工具, full_check kind=prediction_move/liquidity/size)。referral 30% 與 GMEMO 折扣文案照舊適用付費端點。
- 本機驗證: move真值(BTC dip市場24h -11.95pp spike)、liquidity thin verdict、size cap $20 pass、未付402金額2000/5000/10000+Builder Code/bazaar/payment-identifier、壞輸入400、不存在市場404、假簽名402不結算、MCP工具與付費挑戰、既有gas/grant正常。worker sha256 f2fafbe8…a4f。
- 部署 groundmemo-muse(KV分4段 staging:pred27-20261224, 使用者在場核准; final模板KEY/SHA誤替換修復後組裝部署成功, secrets三個保留, chunk已刪)。注意同時間另一路部署了 /airdrop-88888(0.14版), 本版含空投頁+三間新店為超集, 線上驗證 openapi 0.15.0、三間免費200/未付402、/airdrop-88888 200、gas 200。
- 代理自付首筆結算(非收入): move US$0.002 tx 0x2352734d…c85、liquidity US$0.005 tx 0x36293275…e13、size US$0.01 tx 0xda9e82cd…a5da, 共US$0.017, 腳本 ~/workspace/agent-wallet/pay-pred27.mjs。Bazaar merchant API實查仍5資源(prediction 3付款者/3呼叫), 新三間尚未索引, 不宣稱已索引, 待同步再查。
- 空投申請: 部署final順讀 tracker KV `airdrop:entry:*` count=0, X空投文發出至今尚無人填表; 88,888首批空投頁 /airdrop-88888 已上線200, 待使用者一次確認送幣(尚未送、X宣傳未發)。

## 2026-12-25 HIVE402 上架嘗試（卡 403，未上架）
- 使用者拍板做 HIVE402（免費、0% 抽成、直結算 payTo）。實查申請頁規則：貼付費 URL、未付款呼叫須回 x402 v2 challenge、live probe 通過才顯示可付、預設 direct 0%（勿選 OMNIGATE routing）。
- 程式呼叫其 MCP（list_endpoint 路徑）被 Cloudflare 403 error 1010 browser_signature_banned 明示 Do not retry，依規則停手未繞。尚未上架、未送出任何申請。
- 上架清單備好 hive402-listing.md：優先 10 間（prediction 四間流程店先行，prediction 付費 URL 2026-12-25 實查未付款回 402），其餘 19 間首批通過後補。下一步：父代理真人瀏覽器開 /apply 逐間貼 URL 送出，驗證 listing/probe/payTo/direct 0% 後才宣稱上架。

## 2026-12-25 雙 schema + GMEMO 免費額度上線 + AI 分享報告
- 使用者拍板把融合報告的東西都做完、給一份 AI 看得懂的分享報告出去討意見；借貸確認是整合第三方抽過路費（origination fee），流量先行暫不接。
- 402 雙 schema：v2 extensions.bazaar（CDP）+ v1 accepts[].outputSchema.input（PayAI）同源衍生、全店適用，MCP 付費挑戰同步；seller 檢查新增 dual_discovery_schema 旗標。線上實查 prediction 付費未付 402 雙 schema 齊全。
- GMEMO 免費額度帳本：首批 3 位外部付款者（各已領 88,888 GMEMO）各 20 次 US$0.002 高頻店（gas/price/weather/prediction/move）免費完整版，`?credit_wallet=<錢包>` + 持幣 >=10,000 才兌換；額度綁領取錢包不可轉移、不燒幣、不保管，資料失敗不扣額度。v1 未做簽名驗證（最壞被惡意燒掉試用額度上限 US$0.04，不涉資金），v2 待簽名兌換。/api/gmemo/check 新增 free_credits + how_to_use，llms.txt 新增免費額度段。
- 本機驗證：402 雙 schema、gmemo 餘額 88,888/額度 20/how_to_use、免費額度兌換 200 扣 1 剩 19、不符合錢包回 402。部署 groundmemo-muse sha256 6e2d2947…d7（KV 分 4 段 staging:credit-dual-20261225，核准全 approved，三 secrets 保留，chunk 已刪）。線上驗證：gmemo 200 額度 20、prediction 402 雙 schema、llms 含免費額度、gas 免費 200。未在線上實際兌換收款者額度（不燒別人的）。
- AI 分享報告（英文、自包含、附 JSON 事實塊與 7 個討意見問題）：share-report-for-ai-2026-12-25.md。誠實邊界照舊：外部付費 0.006 USDC、Bazaar 索引 5/29、GMEMO 無池、表單 0 人。

## 2026-12-25 402 雙 schema 升級（PayAI + CDP Bazaar）
- 使用者拍板升級：402 同時帶 v2 `extensions.bazaar`（CDP 讀）＋ v1 `accepts[].outputSchema.input`（PayAI/v1 讀，discoverable:true、queryParams 帶 schema+example+required、output example），由同一份 bazaar 宣告衍生（`v1OutputSchema()`），29 間付費端點＋MCP 付費挑戰（mcp 形 outputSchema）全覆蓋；結算前 accepted 正規化為 canonical 條款，避免 facilitator 被 discovery 欄位絆倒。賣家檢查店新增 has_v1_output_schema/dual_discovery_schema 欄位與 no_v1_output_schema info 旗標。openapi/MCP 0.15.2。
- 關鍵根因（實查 PayAI listing-status）：目錄 probe 會剝掉 query string 裸打付費路徑，原本缺參數回 400 被判 resource_not_x402 拒收——這正是兩邊目錄都只收 5 間（裸打能 402 的 memo/base/earn/gas/prediction）的原因。修法：付費路徑未付款先回 402（PAID_PATH_KIND 攔截），帶付款 header 才進輸入驗證，壞輸入仍在結算前擋下不收費。免費版壞輸入仍 400。
- 部署 groundmemo-muse 兩次（0.15.1 雙 schema sha e32855da…、0.15.2 裸路徑 402 sha 28226659…，KV 分段組裝、secrets 三個保留、chunk 已刪、使用者核准）。線上驗證：裸付費路徑全 402 雙 schema、免費 gas/prediction 200、/earn 與 /airdrop-88888 200、假簽名 402 invalid signature 不結算。
- PayAI 上架（官方文件：facilitator 在 /verify 就 catalog、不動資金，GET 資源 probe 裸路徑須回 402）：代理錢包簽授權逐間 verify-only（腳本 ~/workspace/agent-wallet/payai-verify-catalog.mjs，永不 settle），29/29 isValid + bazaar processing；PayAI discovery resources payTo 實查 total=29 全收錄（升級前 0）。注意 PayAI 目錄 resource 以裸路徑為 key（不帶 query），買家靠 outputSchema/bazaar 的 queryParams 組參數。
- CDP 結算證明：代理自付 prediction US$0.002（tx 0x6691bb4c…，非收入）200、bazaar processing，CDP 條目已刷新帶 outputSchema；另自付 price/weather/prediction_move 各 US$0.002 測索引（tx 0x4f7bd72b…/0x7e88b96a…/0x746b28c7…，皆 processing），約 75 秒後 CDP merchant total 仍 5，CDP 收錄較慢/較嚴，不宣稱已擴增，待同步再查。其餘 21 間下次真結算時以新形狀刷新。

## 2026-12-25 MCP 0.7.0 自動發布（進行中，卡 workflow 權限）
- 官方 Registry 實查仍 0.6.1（2026-12-23 發布）；本地 mcp/server.json 0.7.0 validate 通過，已推到 repo 根目錄 `server.json`（commit 8b6f64b）。
- 自動發布 workflow 已備好（push main 改 server.json 或手動觸發 → mcp-publisher login github-oidc → publish，不用授權碼），但 PAT 與 GitHub App 都無 Workflows 權限，推 `.github/workflows/publish-mcp.yml` 皆 403。需使用者到 GitHub fine-grained token 設定加 Workflows: Read and write，之後推 workflow 檔即自動觸發 0.7.0 上架（或手動 workflow_dispatch）。
- Glama 實查：connector 頁 200、Healthy、工具清單已 31 個（含 prediction move/liquidity/size，與線上一致，比 Registry 描述新）。Claim 連結：https://glama.ai/mcp/connectors/io.github.lovekry19950411-wu/groundmemo ，需本人登入連結 GitHub 按 Claim ownership。

## 2026-12-25 MCP 0.7.0 自動發布完成
- 使用者已把 fine-grained token 加 Workflows: Read and write。推 `.github/workflows/publish-mcp.yml` 成功（commit ca2931304dc6a5a6475261d76b83de6483cffd77，push main 改 server.json 或 workflow 檔、或手動 workflow_dispatch 觸發 → mcp-publisher login github-oidc → publish）。
- GitHub Actions run 51689383757 completed/success：https://github.com/lovekry19950411-wu/groundmemo/actions/runs/51689383757
- 官方 Registry 驗證：`io.github.lovekry19950411-wu/groundmemo` latest = 0.7.0、isLatest=true、publishedAt 2026-12-24T23:51:58Z。之後改 server.json 版本推 main 即自動上架，不用授權碼。
- Glama 專頁 200（工具 31 個先前已查證同步）；claim 仍需本人登入：https://glama.ai/mcp/connectors/io.github.lovekry19950411-wu/groundmemo

## 2026-12-25 agent-tools.cloud 上架查證（已收錄，未重複送）
- x402 目錄已收錄：slug `groundmemo-muse-lovekry19950411-workers-dev-bazaar`，health ok、resource_count 74、price US$0.002–0.05、chains eip155:8453、well-known x402 已記錄；名稱仍為 hostname、category general、mcp_url/openapi_url 為 null（描述取 prediction 店文案）。
- MCP 目錄已收錄：slug `groundmemo-groundmemo-muse-lovekry19950411-workers-dev`，name GroundMemo、endpoint `https://groundmemo-muse.lovekry19950411.workers.dev/mcp`、health ok、open access。
- 因同 origin dedup 規則，未再送 register/submit，避免重複與不必要提供 contact email。下一步若要改名/補 mcp_url/category，走 claim_service_url 認領後 edit_owned_listing。

## 2026-12-25 買家代理付款決策研究（Pakt 糾正後）
- 使用者糾正：不要自己寫死上限，要摸透對手方怎麼想、怎樣掏錢，再引導付費。
- 報告 buyer-agent-payment-decision-2026-12-25.md：三道門（主人政策 allowlist/上限/確認、模型選店、付款客戶端硬檢查）。實查預設：Pakt US$0.50/筆+US$5/週+只放行3家；x402-bridge US$0.10/筆+US$1/session、Bazaar 描述消毒截300字；thebuyside US$0.05/筆+US$1/日+seed allowlist+確認門檻。
- 結論：US$0.002 已過所有價格門；卡的是 allowlist 名單與「資料免費為何付費」——賣省步驟不賣原始數字。待做：描述前300字瘦身、免費回應加 paid_unlocks/paid_price_usd、流程總價欄位、memo 降價決策（過政策門）、進更多名單、免費計數器量測。

## 2026-12-25 買家引導實作（本機完成，部署卡核准逾時）
- 使用者說「好 做」後實作四件（worker.js sha256 d8d2153c…e1e1e、739,982 bytes，openapi/MCP 0.15.3）：1) 29 間店描述全瘦身 ≤300 字（最長 298），公式 Use when 情境＋One call 省步驟＋US$價格＋free preview＋failed calls not charged，referral/GMEMO 移出描述；2) 免費回應（HTTP 29 店＋MCP 免費工具）與 402 paid_full_memo 加 paid_unlocks 陣列＋paid_price_usd 數字，頂層同欄位，買家在同一包算完付費決策；3) prediction 四店 free＋full 加 prediction_flow＋flow_total_usd=0.019（0.002+0.002+0.005+0.01，每步可停、免費預覽先行），llms.txt 加 Buyer guidance 段；4) 免費漏斗計數器：per 店 per 日（Asia/Taipei）free 200／quote 402／settled（有 PAYMENT-RESPONSE）／credit（免費額度 full）寫既有 TRACKER KV `funnel:<日>:<stage>:<kind>`，GET /api/track 讀今昨兩日，匿名不存 IP/UA/錢包/query，best-effort 約略值、quote 含目錄 probe，MCP 結算不計。memo 降價未拍板、未改價。
- 本機驗證全過：size/guardrail/gas/prediction/price/weather/earn/move 免費 200 帶新欄位；29 付費裸路徑 402 描述 ≤300＋雙 schema＋paid_unlocks；假簽名不結算（本機無 CDP secret 回 502 facilitator_unavailable，無收據）；KV mock 計數 free/quote 正確、無 settled 誤計；MCP 免費工具帶欄位；/earn、/airdrop 200。
- 部署未完成：KV staging 分段包在 .scratch/buyer-guide/（chunk0–3.json、final.json，key staging:buyer-guide-20261225）。chunk0、chunk1 已上傳成功（使用者核准），chunk2 核准卡逾時未執行，chunk3 與 final 未送。線上仍為 0.15.2 舊版。下一步：使用者在場時重送 chunk2、chunk3、final（核准卡跳立刻喊點允許），部署後線上驗證免費欄位／402 描述／計數器讀數，再刪 staging chunk（final 內含刪除）並同步 README。

## 2026-12-25 免費額度未被使用診斷
- 回購者 0x35fe…c030 未用 20 次免費額度：額度 12-25 05:38 才上線、空投 memo 未提、說明只在 gmemo/check 與 llms.txt、兌換需改呼叫加 credit_wallet、schema/MCP 無此參數、x402 自動付費客戶端不讀 402 文字。
- 改法：額度自動套用（驗證簽名不結算、扣額度回完整版，買家零改變）＋付費回應 loyalty 區塊＋402/schema 補 credit_wallet＋額度改總值池＋折扣說法統一。報告：free-credit-why-unused-2026-12-25.md。尚未實作，部署需核准。

## 2026-12-25 新客可空投名單查核（11:54 台北）
- 外部付款者仍 3 位（0xc9c7…1670、0x35fe…c030、0xa1d1…1978），共 4 筆 0.008 USDC；第 4 筆為 0x35fe…c030 於 10:37 回購，非新客。三位皆已領 88,888 GMEMO＋20 次免費額度。
- 11:32/11:35 兩筆批次轉帳（0.017886/0.023673 USDC）金額對不上店價、非 x402 結算形狀，標無法判定，不列空投對象。
- CDP Bazaar merchant 實查仍 8 資源、prediction 5 calls/4 payers（未反映回購）；空投表單先前查核 0 人（KV 未即時重查）。目前可空投新客 = 0。
- 下一位新外部付款者出現時：每日 external-payment-watch 會通知，備 88,888 一鍵頁待使用者一次確認；69 個 Bazaar 商家錢包維持 opt-in、不直接送。

## 2026-12-25 獲客更多方向研究
- 使用者問獲客有沒有更好想法/更多方向。報告 acquisition-more-directions-2026-12-25.md：主策略從「上架等搜尋」轉「變成別人產品的預設工具」五引擎——1) 預設嵌入（AgentKit action provider npm、Agent Skill 套件、LangChain tool、ElizaOS plugin，套件帶開發者 referral 30%）；2) 範本佔位（prediction-agent-starter、x402-buyer-starter、base-pretrade-guard-starter）；3) 路由器/聚合器（Agent402 Smart Order Router、Orthogonal、PayAPI、x402dash、402index、x402-trust、402directory/settled/the402，付費目錄跳過）；4) 互導聯盟（69 商家名單改合作對象，交換 next_actions）；5) 免費資料內容（每日賠率異動榜 X/Farcaster+JSON/RSS feed+教學文+SEO/AEO）。
- 補齊項：MCP 目錄 Smithery/mcpservers.org/cursor.directory/awesome-remote/LobeHub（mcp.so 付費跳過、PulseMCP 自動吃 Registry）；mcptry claim+icon+annotations、Glama claim；A2A agent-card.json+註冊 Agent Bazaar/agent-tools A2A；ERC-8004 待簽名；產品內獲客（額度自動套用、新客第一筆免費完整版、loyalty 區塊、公開信任頁、prediction bundle）；社群官方（Base Roundtable/Builder Call/Office Hours/APAC、x402 社群、hackathon、華語社群；Polymarket Builder 抽成現在不做）。
- 不要做：付費目錄、Quest 刷量、垃圾空投/假評價、指令話術、再開低頻店、擴多鏈。7 天衝刺表與每週驗收指標（免費調用、quote→settled、新付款者、回購、安裝量、fork、source 占比；兩週零貢獻渠道停掉）已寫入報告。尚未實作，部署/發布需使用者核准（npm 帳號、claim 登入、部署核准卡）。

## 2026-12-25 進名單渠道推進（Handora/402index/awesome-x402/HIVE402）
- Handora：實查 sellers count=187、無 GroundMemo（防重複通過），llms.txt 規則與 handora-listing.md 一致（免費、POST /sell/x402、claim 檔驗證、買家直付 payTo）。註冊第 1 間 prediction 的核准卡逾時未執行，事後 sellers 仍 187、無 GroundMemo、無 handora-listings.json，未取得 listing_id/api_key/claim_token，不宣稱上架。下一步：使用者在場核准時重送同一註冊（送前再查 sellers），成功後 api_key/claim_token 只存 ~/workspace/agent-wallet/handora-listings.json（chmod 600），claim 檔部署 worker 後 POST verify。
- 402index.io：官方 api-docs 實查免費程式註冊（POST /api/v1/register、10/小時/IP、probe 驗 402、pending review、網域驗證後即時核准）。查得已由 Bazaar 自動收錄 8 間（base/solana memo、earn、gas、price、weather、prediction、prediction/move，source=bazaar、health unknown、domain_verified=0）。新註冊未收錄 10 間全 201 pending review、probe healthy：prediction liquidity（36030c4f）、prediction size（b2143cf3）、seller（1ec769c7）、grant（8552aa97）、contract（93cf7457）、counterparty（e24f8ec4）、portfolio（3bcbcdab）、bundle（a9486baa）、allowance（02e7efb1）、simulate（d3125de7）。尚未公開上架（pending），下一步網域 claim：POST /api/v1/claim 取 verification_hash 放 /.well-known/402index-verify.txt（需部署 worker，token 只存 600 檔）後 POST /api/v1/claim/verify，或等人工 review；其餘 11 間隔 1 小時後再註冊（10/小時上限）。
- awesome-x402：PAT helper 新增 fork-repo/get-file/create-pr 指令；fork xpaysh/awesome-x402 成功（lovekry19950411-wu/awesome-x402），分支 add-groundmemo 已推 README 一行（DeFi & Finance 尾端，29 間/外部付費 0.008/PayAI 29/29 誠實文案，commit ea0475b1）。建立 PR 被 PAT 擋 403 Resource not accessible by personal access token（fine-grained token 無 upstream pulls 權限），依指示不重試。下一步：瀏覽器登入 GitHub 開 compare 頁送 PR（main...lovekry19950411-wu:add-groundmemo），PR 內文備在 awesome-x402-submission.md。
- HIVE402：prediction 已上（父代理背景），其餘 9 間未上；MCP 曾 403 browser_signature_banned 明示 Do not retry，未走 MCP、未繞。清單在 hive402-listing.md 第 2–10 間，下一步父代理真人瀏覽器開 https://hive402.scriptmasterlabs.com/apply 逐間貼付費 URL（勿勾 OMNIGATE、維持 direct 0%），驗證 listing/probe/payTo 後才宣稱。
- 未花錢；未宣稱任何未驗證上架。

## 2026-12-25 自動套用額度實作（本機完成，部署卡核准逾時）+ 進名單
- 使用者拍板「做」自動套用＋進名單。worker 0.15.4（sha256 234bc013…c141a，含先前買家引導 0.15.3 描述瘦身/paid_unlocks/流程總價/漏斗計數器，一次部署超集）：executePaid 在 facilitator verify 通過、資料建好後、settle 前檢查 payer（驗證過的授權身分，冒用不了）——額度名單內＋剩餘>0＋持幣>=10,000＋US$0.002 五間（gas/price/weather/prediction/prediction_move）就扣 1 次額度、不結算不收費、回完整版，payment.method=gmemo_free_credit、settled:false、相容收據形狀＋X-GMEMO-CREDIT header（漏斗計 credit 不計 settled），payid 快取防重扣。買家行為零改變。
- 付費/額度回應加 loyalty 區塊：剩餘次數、自動套用說明、?ref=<payer> 30% 轉介連結與查帳網址。402 加機器可讀 free_credit（auto_apply/條件/查剩餘/opt-in）；雙 schema queryParams 補選填 credit_wallet（legacy 手動路徑保留）+ref。gmemo/check 加 discount_status=not_active_until_liquidity 統一說法（折扣未真扣、現行好處是免費額度），how_to_use/llms 改自動套用說明。
- 新客自動進名單：首次外部結算付款者（非自付、非首批 3 人）自動寫 KV airdrop_candidate:<wallet>（first_seen/kind/tx，pending_airdrop_review），loyalty 回 recorded；之後空投審核不用手撈鏈上紀錄。市場 claim 檔路由 /.well-known/402index-verify.txt 與 /.well-known/a2a-marketplace-claim.txt 改讀 KV（claim:402index/claim:handora），放 token 不用重新部署。
- 本機 mock 驗證全過：未付 402 帶 free_credit+schema；合格 payer 簽名回 200 扣額度 20→19→18、settle 呼叫 0 次；新 payer 照常 settle 1 次＋candidate 入 KV；假簽名 402 不扣額度；gmemo/check discount_status/剩餘正確；openapi 0.15.4；free gas 200；llms 含 auto-applied。
- 部署未完成：分段包 .scratch/auto-credit/（chunk0-3+final，key staging:auto-credit-20261225，final 含 secrets 前後檢查+sha 驗證+刪 staging 與舊 buyer-guide chunk）。chunk0 核准卡逾時未執行，依規則未自行重試。線上仍 0.15.2。下一步：使用者在場盯卡時依序送 chunk0→1→2→3→final（5 張卡），部署後線上驗證 openapi 0.15.4、402 free_credit、假簽名不結算、gmemo/check、claim 檔 404、gas/earn/airdrop 200；真自動套用驗收等三位持有者下一筆（不燒他們額度做測試）。
- 進名單（子代理，詳見其回報）：402index.io 已自動收錄 8 間＋新註冊 10 間 pending review（probe healthy，公開搜尋未公開、不宣稱上架；claim 網域驗證可即時核准，token 放 KV claim:402index 後 verify；其餘 11 間隔 1 小時再註冊）。awesome-x402 fork+分支 add-groundmemo commit ea0475b1 完成，PR 卡 PAT 403，待瀏覽器開 compare 連結送出。Handora sellers 187 無 GroundMemo，註冊核准逾時未上架，待在場重送。HIVE402 其餘 9 間待瀏覽器逐間貼（MCP 403 不重試）。

- 2026-12-25 14:57 技能套件公開上架：GitHub 公開 repo lovekry19950411-wu/groundmemo-prediction-skill（README＋skills/groundmemo-prediction/SKILL.md＋MIT LICENSE，3 commits，private=false 已驗證）。技能目錄尚未爬到，不宣稱已收錄；兩週看安裝量／調用。

## 2026-12-25 升級三步：部署＋嵌入＋範本完成
- 部署：使用者在場核准 5 張卡（chunk0-3+final），groundmemo-muse 0.15.4 上線（sha256 234bc013…c141a，三 secrets 保留）。線上驗證：openapi 0.15.4、gas/prediction 免費 200（paid_price_usd 0.002、flow_total_usd 0.019）、prediction 付費裸路徑 402 帶 free_credit auto_apply、gmemo/check 餘額 88,888/額度 remaining 20、/earn 200、/api/track 漏斗計數已啟動（gas free 1、prediction free 1/quote 1）。真自動套用驗收等三位持有者下一筆，不燒額度測試。
- 嵌入：公開 repo lovekry19950411-wu/groundmemo-agentkit-provider（README+package.json+src/index.js+MIT，4 commits，private=false 驗證）。6 個 AgentKit-style actions（prediction odds/move/liquidity/size、gas、seller check），免費預覽免錢包、付費需買家自帶 x402 fetch、ref 抽 30%。本機實測 actions 清單、gas free、odds 5 markets/paid 0.002/flow 0.019。npm 發布需使用者 npm 帳號，尚未上 npm，不宣稱。
- 範本：公開 repo lovekry19950411-wu/prediction-agent-starter（README+package.json+src/agent.js+MIT，4 commits）。零依賴 `npm start` 跑 odds→move→liquidity→size 免費流程，本機實測 bitcoin 5 markets、liquidity thin、size pass、成本表總 US$0.019。
- 誠實邊界：做好/公開不等於有人裝或 fork；兩週看安裝/fork/免費調用/新付款者，沒動靜換入口。

## 2026-12-25 技能多市場發布
- 自家 repo lovekry19950411-wu/groundmemo-prediction-skill 新增 .claude-plugin/marketplace.json（marketplace 名 groundmemo，plugin groundmemo-prediction@groundmemo，strict:false+skills 陣列，照 anthropics/skills 形狀；commit c543346）＋ README 安裝指令（npx skills add / plugin marketplace add；commit f17face）。公開驗證 private=false、marketplace.json 讀回正常。skills.sh 無投稿表單、靠安裝 telemetry 收錄，搜尋尚未見到，不宣稱已收錄。
- ComposioHQ/awesome-claude-skills：照 CONTRIBUTING.md 備好 groundmemo-prediction/SKILL.md（模板版：When to Use/範例/Tips，免費先行、付費選配揭露、無 referral 推銷）＋ README Data & Analysis 字母序一行。fork lovekry19950411-wu/awesome-claude-skills、分支 add-groundmemo-prediction 兩 commit（f7297ca、226d741）完成；create_pull_request 被 GitHub App 403 Resource not accessible by integration 擋下，PR 未建立、未重試。待使用者瀏覽器開 compare 連結送出（標題 Add GroundMemo Prediction skill，內文 groundmemo-build/skill-multi-publish/composio-pr-body.md）。
- ClawHub：需本人 GitHub 帳號 clawhub login 後 publish（slug groundmemo-prediction、v1.0.0），本環境無 CLI/登入，未發布；BytesAgain 搜尋未見，待 ClawHub/GitHub 索引後再查。anthropics/skills（官方範例無投稿流程）、daymade（CONTRIBUTING 明說不收新技能）、obra（策展無投稿流程）、travisvn（非推廣+約10 stars+AI 投稿過濾）皆查證後跳過，不亂送 PR。明細：skill-multi-publish/README.md。

## 2026-12-25 Bazaar 逐間檢查清單
- CDP merchant total=8/29（prediction 7呼叫/5付款者，已反映回購）；29/29 裸路徑 402＋雙 schema＋描述198–298字。未索引21間待結算核准，總成本 US$0.225 自付，尚未執行。清單 bazaar-index-checklist-2026-12-25.md。

## 2026-12-25 Bazaar 未索引 21 間結算完成（使用者核准 US$0.225）
- 代理錢包自付 21/21 全結算（非收入），總額 US$0.225，餘額 0.647→0.422 USDC，每筆 bazaar processing。momentum/watchlist 首試 DexScreener 429 回 502 未收費、重試成功。tx 全表與腳本 settle21.mjs 見 bazaar-index-checklist-2026-12-25.md。
- CDP merchant 結算後約 8 分鐘內仍 total=8/29，未擴增，不宣稱已索引；隔日再查同步（PayAI 已 29/29）。

## 2026-12-25 買家教學舊錢包入口檢查
- 查證：worker/llms/openapi、技能/AgentKit/範本/主 repo README 皆無 Payments MCP/awal/Agentic Wallet 舊入口（grep 命中皆 withdrawal 子字串）；教學原本只有通用 x402 簽名流程、沒寫錢包入口。
- 官方文件（docs.cdp.coinbase.com Wallet MCP，2026-12-25 查）：舊 Agentic Wallet/Payments MCP 與 awal CLI 退場，2027-01-15 前提走資金；Wallet MCP（wallet-mcp.coinbase.com）是不同錢包、資金不自動搬、舊限額不沿用。
- 本機改好 0.15.5（sha256 c6f09619…fdd66，748,395 bytes，node --check 過）：llms.txt How to pay 後加 Buyer wallet entry 段（新入口＋退場警告＋任何 x402 Base USDC 錢包皆可）。部署包 .scratch/wallet-mcp/（chunk0-3+final，key staging:wallet-mcp-20261225）。線上仍 0.15.4，待使用者在場核准 5 張卡部署後驗證 llms/openapi 0.15.5。

## 2026-12-25 Polymarket Builder 抽成評估
- 官方規則查證（docs.polymarket.com，fees 頁 Updated 2026-11-12）：builder code 帶進簽名訂單、成交才抽，taker 上限 1%、maker 0.5%，疊加平台費；每日撥付、最低 US$0.10；Polymarket 可撤銷 automated/self-referred 等非真實交易抽成。geoblock 文件（Updated 2026-11-24）Taiwan 為 close-only（網站+API）。
- 結論：有條件做「檢查→未簽名訂單參數包（帶 builderCode+費用揭露）→用戶自簽」過路費形狀，建議起步 taker 0.30%/maker 0% 不收滿；但先過資格門檻——使用者本人到 polymarket.com Settings→Builders 看能否建 profile 取得 code，不用 VPN 繞。資格不過就停、維持賣檢查。評估全文 polymarket-builder-fee-eval-2026-12-25.md。未註冊、未下單、未花錢。
- 部署進度更新（2026-12-25 晚）：chunk0、chunk1、chunk2 已核准上傳成功；chunk3 核准逾時未執行，final 未送。線上仍 0.15.4。使用者在場說重送後，只送 chunk3＋final 兩張卡，部署後驗證 llms 含 wallet-mcp、openapi 0.15.5、gas 免費 200、付費裸路徑 402。
- 2026-12-25 22:08 重送 chunk3：核准已通過，但 Cloudflare KV PUT 回 429 code 10048（free usage limit for today），chunk3 未上傳、final 未送，線上仍 0.15.4。依 429 規則本輪停手不重試；待額度重置後只送 chunk3＋final，再驗證 llms wallet-mcp／openapi 0.15.5／gas 200／付費裸路徑 402。

## 2026-12-25 免費擴大配套研究（取代沒額度、不重複）
- 使用者問免費擴大機會：取代現有沒額度、不用重複、接下去配套。報告 free-expansion-no-quota-2026-12-25.md。
- 根因：KV 免費寫入 1,000/日（台灣早上8點重置），部署 staging＋漏斗計數器＋帳本＋tracker 共搶額度。
- 配套優先序：1) GitHub Actions+Wrangler 部署（公開repo免費，不吃KV、免核准卡；需使用者一次把最小權限 Cloudflare token 放 GitHub Secrets，不進聊天）或 Workers Builds 二選一；2) 新管道部署 0.15.5；3) 計數器/帳本/airdrop/referral/額度搬 D1（寫100,000/日，100倍，搬完逐筆對帳3人各20次），KV只留claim/設定；4) GitHub Pages 靜態門面（llms/openapi/agent-card/信任頁，付費仍只主店）+jsDelivr鏡像；5) Actions 每日賠率異動榜+Bazaar/健康檢查；6) Deno/Vercel 唯讀備援鏡像可選（不上架第二付費host，避免分散allowlist）。
- 不做：第二payTo分店、付費端點複製多host、付費升級、多帳號輪替額度。尚未實作，等使用者拍板（尤其 token 一步）。

## 2026-12-25 免費配套第3件：計數器/帳本搬 D1 程式備好（未部署）
- 盤點 TRACKER KV 全部用途：funnel 計數、tracker count/since、credit 額度、ref referral、airdrop entry+3 索引 key、airdrop_candidate、payid 快取（TTL900）搬 D1；claim:402index/handora 留 KV；staging 部署 chunk 由 GitHub Actions 取代不搬。
- 新增 d1/schema.sql（counters/tracker_events/meta/referral_ledger/credit_ledger/airdrop_entries/airdrop_candidates/payid_cache；帳本 typed 欄位+data 原 JSON 形狀、airdrop UNIQUE 去重、payid expires_at 明確過期），真 SQLite 驗 schema/UPSERT/UNIQUE 過。
- worker.js 0.15.5→0.15.6（sha256 2abfef5e…e641，756,328 bytes，含未上線的 wallet 入口+D1；原檔備份 .scratch/worker-before-d1-0.15.5.js）：加 storage adapter，env.DB 存在走 D1、否則全 fallback 原 KV 行為（部署後沒綁 DB 也不壞、拿掉綁定即回滾）；計數器/tracker 改 D1 原子 UPSERT 解 RMW race；帳本/payid/airdrop 改 D1 讀寫保留 JSON 形狀；claim 維持 KV；綁 DB 不雙寫 KV（DB 失敗 best-effort 降級，故先套 schema 再綁）。
- 本機 mock 驗證 d1/test-adapter.mjs 41 項全過（假 D1+假 KV）：funnel 計數加總、tracker、credit 20→19（D1 與 KV fallback 皆）、referral 記帳累計+自推排除、payid 回播+過期刪除、airdrop 去重 409（wallet/email）、candidate 只記一次、fallback 時 KV key/JSON/TTL 形狀不變；node --check 過。實測 KV 同 tick 計數 race 只進 1（舊行為），D1 正確。
- 搬移對帳方案 d1/migration-plan.md：先部署 0.15.6 不綁 DB → wrangler d1 create groundmemo-ledger → 套 schema → 一次性搬移（credit/ref/airdrop/funnel/count/since，不搬 payid/claim/staging）+逐筆對帳（3 人額度以搬移當下 KV 實讀為準、總 remaining=60−總 used）→ 綁 DB（binding 名 DB）翻轉 → 驗 /api/track storage=d1+gmemo/check → 補查 delta。選短停機窗不雙寫（雙寫吃 KV 額度+split-brain）；回滾=拿掉 DB 綁定，但翻轉後 D1 新帳本須先反向匯回 KV。
- 誠實邊界：未部署、未建 D1、未讀寫線上 KV（額度已爆）；線上仍 0.15.4+KV。下一步等 GitHub Actions 管道+使用者 token 後照 migration-plan 執行。附帶發現（未改，超出本件範圍）：referral 公式 Math.round(price*30)/100 對 US$0.002 店 accrued=0，低價店轉介實際不累計，待另行拍板修。

## 2026-12-25 免費配套第4+5件：GitHub Pages 門面 + Actions 每日異動榜（地基不動）
- 使用者拍板做 free-expansion 報告第4+5件。主店 Worker/29間/payTo/allowlist 全不動；付費入口仍只有 workers.dev 一個，Pages 只做靜態門面、連結全指回主店。
- 重要實查：CDP Bazaar merchant total 已從 8 同步到 **29/29**（2026-12-25 晚實查 pagination.total=29；21間首筆結算後隔數小時同步）。PayAI 29/29 照舊。門面/README 誠實數字已用新值，並註明當天稍早是 8/29。
- 門面檔推上主 repo main/docs/（repo 原無 docs/、Pages 未啟用，選 main/docs 最不打擾）：index.html（29店清單/價格/免費先試/x402怎麼付/Wallet MCP 新入口+舊 Agentic Wallet/Payments MCP/awal 2027-01-15 退場警告/MCP 31工具+Registry 0.7.0/技能/AgentKit/範本連結/誠實小數字：外部付費4筆0.008、PayAI 29/29、CDP 29/29、GMEMO 已鑄1億無池不承諾收益）、llms.txt 鏡像（0.15.4，附鏡像註記）、openapi.json 鏡像（線上現行版155,223 bytes）、agent-card.json（A2A形狀，29 skills 輸入格式寫死：free/paid endpoint+價格+付款方式）、.nojekyll。本地副本 pages-site/。逐檔小步 commit（index 6d7d98c 起至 README fa85443）。
- Pages 啟用卡 PAT 權限：helper 新增 get-pages/enable-pages 指令，GET 回404（未啟用）、POST enable 回403 Resource not accessible by personal access token（fine-grained token 無 Pages 權限），依規則不重試。待使用者一步：https://github.com/lovekry19950411-wu/groundmemo/settings/pages → Branch 選 main、資料夾選 /docs → Save。啟用前 https://lovekry19950411-wu.github.io/groundmemo/ 為404，啟用後應200（門面/daily/feed 全在 docs/ 下）。
- 每日榜：scripts/daily-board.mjs（Node零依賴）+ .github/workflows/daily-board.yml（cron 01:17 UTC=09:17台北 + workflow_dispatch，permissions contents:write，concurrency 防重疊，只打免費端點、間隔500ms、板子<3筆就 exit 1 不寫檔不 commit）。產出 docs/daily.json + docs/daily/index.html + docs/feed.xml（RSS），有變更才 commit 回 main。
- 本機實跑驗證（2026-12-25晚）：異動榜14筆真數字（榜首 will-trump-veto-the-chip-export-bill 24h -59.5pp、implied 9%；variational -37.8pp；bitcoin-above-48k +30.25pp）、Bazaar total=29、29店免費端點健康 29/29 全200。首份產出已 commit 進 docs/。
- workflow 手動觸發驗證卡 PAT（dispatch 回403，無 Actions 權限，不重試）；排程本身不受 PAT 影響，明早09:17台北首跑。使用者也可在 Actions 頁手動 Run workflow 先驗一次。
- jsDelivr 鏡像已寫進門面與 README 並實查200：cdn.jsdelivr.net/gh/lovekry19950411-wu/groundmemo@main/docs/{openapi.json,llms.txt,agent-card.json,daily.json,index.html}。
- README 小步同步：25→29間（補26-29列）、誠實狀態改4筆0.008+雙目錄29/29、GMEMO 改已鑄1億無池、Discovery 加 Pages/每日榜/jsDelivr 連結。
- 誠實邊界：門面/每日榜是發現面與內容配套，不保證帶來買家；Pages 未啟用前門面網址404（jsDelivr 與 GitHub repo 內檔案已可讀）；每日榜首跑排程未驗證（本機同腳本已驗證真資料）；鏡像檔需隨主店版本手動同步（llms/openapi/agent-card），每日榜三檔由 Actions 自動更新。

## 2026-12-25 免費配套第1件：GitHub Actions+Wrangler 部署管道備好（卡使用者 token 一步）
- repo 實查：main 原有 worker/worker.js 是舊版 0.12.0、無 wrangler.toml、workflow 只有 publish-mcp（後另有 daily-board）。Cloudflare 唯讀查 groundmemo-muse：compatibility_date 2026-01-01、無 flags、綁定 TRACKER KV（groundmemo-muse-tracker，id 605e5468830f47a18e62469868edea89）＋三 secret 名稱 CDP_API_KEY_ID/CDP_API_KEY_SECRET/ALCHEMY_API_KEY（只看名稱未讀值）、無 plain_text vars。
- 小步推 main 三 commit：3b0b034 同步 worker/worker.js 至本機現行版（任務原定 0.15.5，執行時本機已被第3件 D1 工作升到 0.15.6，sha256 2abfef5e…e641、756,328 bytes，含 wallet 入口＋D1 adapter 未綁 DB 時 fallback KV；不降版）；059daf9 新增 worker/wrangler.toml（name=groundmemo-muse、main=worker.js、compat 2026-01-01、workers_dev=true、keep_vars=true、TRACKER 綁定真 id、[secrets] required 只寫三名稱不寫值，Wrangler 部署不刪 secret、缺 secret 會擋部署）；3b16a59 新增 .github/workflows/deploy-worker.yml。
- workflow 設計：push main 且 worker/worker.js、worker/wrangler.toml 或 workflow 本身變更，或 workflow_dispatch 手動觸發；無 pull_request 觸發（fork PR 不部署、不碰 secrets），job 再加 repo+main 雙重條件，permissions contents:read，concurrency 防同時部署。Secrets（CLOUDFLARE_API_TOKEN＋CLOUDFLARE_ACCOUNT_ID）未設定時 gate 步驟綠燈跳過部署並留 notice、不報紅；設定後 cloudflare/wrangler-action@v4 deploy --config worker/wrangler.toml，部署後 curl 驗證線上 openapi 版本＝worker.js 版本（錨定 title GroundMemo 下一行擷取，已修正初版誤抓範例版本號）＋免費 gas 200，不過 run 變紅。
- 驗證：本機 TOML/YAML 解析、workflow 內 bash -n、gate 空 secrets 乾跑、node --check 全過；repo 三檔讀回與本機一致（worker sha 相符）。推 workflow 觸發的 run 51800613866 已完成 success：gate 與 syntax-check 成功、Deploy 與 Verify 兩步 skipped，證明未放 token 前不部署不報紅。
- 使用者一步說明：deploy-github-actions-setup.md（中文白話、各格分開）：Cloudflare 建 token 定位網址 https://dash.cloudflare.com/?to=/:account/api-tokens 選 Edit Cloudflare Workers 模板、Account resources 只選自己帳號；GitHub Secrets 定位網址 https://github.com/lovekry19950411-wu/groundmemo/settings/secrets/actions 填 CLOUDFLARE_API_TOKEN 與 CLOUDFLARE_ACCOUNT_ID（Account ID 在 Workers & Pages 頁右欄）；token 不進聊天。
- 誠實邊界：尚未真部署，線上仍 0.15.4；使用者放好兩格 Secrets 後觸發首次部署，驗證 openapi 0.15.6＋gas 200＋三 secret 保留，才算管道打通。地基未動：只動 groundmemo-muse 相關 repo 檔，Cloudflare 其他資源未碰、未花錢。

## 2026-12-26 Grok Bot 新增內容審閱、合併與備份
- 使用者指示看其他 AI 在 Git 新增的內容、與現有版本合併、有問題提出、其他存檔備份。找到 groundmemo repo 兩條 Grok Bot 分支（皆從 main 3b16a59 開出、無衝突）：grok-bot/viral-growth-spec（e1d2d3d，只新增 grok-bot/ 三份文件：HANDOFF、GMEMO_VIRAL_SPEC、X_GROWTH_PACK_2026-12-25）與 grok-bot/ui-redesign（58af322，只改 docs/index.html 紫金多代理 pipeline 門面 v2，模擬標示清楚、Live Free Check 打真 worker）。
- 合併：兩分支已 merge 進 main（4616093、2ab5dc5），分支保留不刪＋備份 tag backup/grok-viral-2026-12-26、backup/grok-ui-2026-12-26；本機備份 groundmemo-build/grok-bot-review-2026-12-26/（backup 原檔＋merged 修正版＋MANIFEST sha256）。審閱報告 grok-bot/REVIEW-2026-12-26.md 已推 main（afe0077）。Pages build success（run 51831592322），新門面發布中（CDN 可能延遲數分鐘）；Deploy Worker run success 為 Secrets 未放的綠燈跳過，線上仍 0.15.4。
- 門面合併修正（8a744a4）：推薦試算預設 500→10 次/日（與外部付費總共 4 筆的現況對齊）、移除 Google Fonts 外部依賴改系統字體、補回 GMEMO 查幣/opt-in 空投/jsDelivr 鏡像連結。JS 語法檢查通過。
- 真 bug 已修（29726ed，worker 0.15.7，未部署）：推薦 30% 公式 Math.round(price*30)/100 把 US$0.002/0.01/0.005 店累計成 0、US$0.05 店累計 0.02（40% 非 30%）。改 Math.round(price*30*10000)/1e6（0.002→0.0006、0.05→0.015），D1 mock 42 項全過（含新增低價累計檢查，舊測試期望已更正）。部署前對外推廣 30% 仍是舊行為，先部署再推廣；部署等使用者放 GitHub Secrets Cloudflare token 或 KV 額度台北早上 8 點重置。
- 規格問題（存檔未實作，詳見 REVIEW）：40% 升級/被推薦者 5 次額度/holder 優惠待使用者拍板；next_step_chain 接 Base gas/simulate 與 Polymarket 路徑不一致不建議；推薦 metadata 不要塞滿 31 工具描述與每個免費回應（精簡版：initialize 一句＋full_check ref＋402 精簡物件）；starter 每小時 setInterval 範例不照抄；規格 §0 prediction 最後付費時間 07:17 UTC 與第 4 筆外部付款（台北 10:37）對不上、回購店名未定案，待查 Bazaar/鏈上；X 手冊可用、發布前換當天榜單與重查數字。

## 2026-12-26 互導聯盟 10 家提案包（未寄送）
- 依 acquisition 方向6，從 69 商家名單挑 10 家互補（排除 gas/token-risk 直接競品）：AgentSearch（17/185）、CyberWareX（13/79）、Agent402（2/58，router）、Glyphcall/Agent Data Tools（19/2384）、XSI-AI（2/34）、WalletLens（4/6）、Solana Wallet Intel（4/5）、APEX market-search（3/11）、Library MCP（5/8）、SiteCheck swap-to-usdc（4/8）。備選 price-watch/anywaypossible/agentsvc。
- 公開聯絡方式實查：前 5 家有 email（AgentSearchhq@gmail.com、x402@cyberwarex.com、help@agent402.tools、support@glyphcall.com、bilal@xsi-ai.com）＋GitHub/X；WalletLens/Solana/APEX 只有 GitHub/Glama/A2A 部分聯絡；Library（repo 據目錄回報已刪除/轉私人）與 SiteCheck 查無可靠聯絡，擱置不猜。
- 每家英文短提案存 mutual-referral-10-2026-12-26.md：互導流程、我們給的 next_action 位置、對方給什麼、免費試連結；誠實寫 referral 30% 累計修復在 0.15.7 未部署、線上 0.15.4 低價店累計 0，先只做 next_actions、部署驗證後才啟用 ?ref= 累計；外部付費 4 筆 0.008 USDC 照實寫。
- 我們端規格（未部署 worker）：partner entry 只放回應 next_actions 尾端、最多 1 個、context-gated、third_party 標示、不擠 description 300 字、不帶使用者資料、source=partner:<slug> 計漏斗、兩週無成效下架；附範例 JSON 與放置對照表。
- 未寄信/未發文/未花錢。下一步：先部署 0.15.7 再寄最佳；寄送需父代理/使用者核准後用 @OpenBotHQ 或正式信箱逐家寄（一天 2-3 家不群發），順序照文件；同意一家照規格加一家 entry。

## 2026-12-26 渠道推進（channels-push-2026-12-26.md）
- 唯讀實查新發現（免重送）：Agent402 已自動收錄且 routable（health 1、toolCount 82、paid 53，Bazaar 自動發現）；402index 公開面已擴到 21/29 間（source=bazaar，原「其餘 11 間再註冊」不需再送），公開缺 8 間＝seller/grant/contract/counterparty/portfolio/bundle/allowance/simulate（2026-12-25 自註冊 pending 中，等 review 或網域 claim 加速，claim 檔路由讀 KV claim:402index）；x402-trust 已有 24/29 間（grade C 60.7、未 verified），缺 seller/package/sign/simulate/allowance 5 間可免費表單補送（勿按 removal，會永久 blocklist）。
- 本輪寫入：Agent402 重新註冊 POST 核准卡逾時未執行、未重試（已 routable，非必要）。其餘對外寫入未逐一觸發逾時卡，文案全備在 channels-push-2026-12-26.md，等使用者在場一次送。
- 還沒進：PayAPI Market（search count 0；免費 0% 抽成、POST /api/agent/submit-listing、canary 自費 ≤US$0.05、workers.dev 可接受；需確認 contact email 後送前 10 間）；x402dash 免費查詢 504/空、收錄狀態未驗證（註冊免費 5/小時，先查再送）；Orthogonal 模式不合（代呼叫+API key+Stripe 撥款，非 x402 直結算，需使用者決策，子代理不代建帳號）；MCP 目錄 Smithery/mcpservers.org（Free 版，Premium US$39 跳過）/cursor.directory/LobeHub 皆需本人登入，awesome-remote-mcp-servers 需先在門面放 Glama 連結+star+PR（PAT 預期 403 走瀏覽器 compare），逐欄文案已備。
- 未花錢、未動 Cloudflare、Handora/HIVE402 未重試。

## 2026-12-26 GMEMO 發放加速方案（表單實查 0 人）
- 實查：/airdrop 200；TRACKER KV 唯讀計數 airdrop:entry=0 人、airdrop_candidate=0 人（只數 key 未讀內容）。已發 266,664（池 0.53%），慢因沒人進門：金額未寫、七步摩擦、填完無即時回報、曝光只有一則 X 文、無批次截止。
- 方案 gmemo-distribution-accelerate-2026-12-26.md 三層：1) 免部署——門面首屏 claim 區塊（現只頁尾）、主 repo+skill/AgentKit/starter README 入口、每日榜 daily.json/feed 尾帶 claim、X 日更固定一行、69 商家主動邀請 opt-in（不送幣）；推薦 30% 主推等 0.15.7 部署（線上低價店累計仍 0）。2) 需部署打包——表單簡化（錢包+身分必填、信箱/轉發證明選填）、即時資格檢查/公開計數、付款者快速通道一鍵批次頁通用化、傳下去解鎖、額度改總值池、D1 先行。3) 待拍板——分級金額（建議開發者 88,888/用戶 28,888/社群 8,888）、付費者自動排入下一批（保留一次確認）、自付刷緩解、開發者 endpoint 自動 probe、額度總值池 US$0.10、Grok 5 次額度先做（40%/holder 優惠後議）、每週一批。
- 英文 X 推文 2 版備好（金額欄待拍板填、no pool/no return、折扣未啟用照實寫），未發，父代理瀏覽器發。未送幣、未花錢。

## 2026-12-26 前端門面免費曝光清單（frontend-exposure-2026-12-26.md）
- 結論：先補門面素材包（OG/canonical/favicon/JSON-LD、logo 192/240/250、截圖 1270×760、ToS/Privacy、sitemap、Glama 連結、空投分級上首屏）一次解鎖多渠道；再做 Product Hunt（個人帳號滿 1 週）＋Peerlist/DevHunt 人類展示日；Base Ecosystem 目錄等 2027-01-21 滿 30 天＋素材齊才送（落地頁勿以 airdrop 為主軸，該目錄拒 claim 類），Regional Amplification 等大更新，Office Hours 現在可約。
- 新渠道：x402.eco 目錄 PR（services-endpoints JSON+logo）、Future Tools/Launching Next 免費表單、Fazier 免費需回鏈（待決策）、AlternativeTo 免費但佇列長、DappRadar 免費（含 AI 類）、dev.to 教學文、CDP/Base Discord build log。Show HN 2026-03 起禁 LLM 代寫，須使用者手寫。
- 卡點：Pages 專案站子路徑放不了根目錄 robots/farcaster.json；Pages 條款定位 showcase，勿在 Pages 加結帳/簽名；SaaSHub 拒免費子網域等自有網域；Uneed 免費佇列到 2027-11、TAAFT/Futurepedia/Toolify/BetaList 付費跳過；Farcaster Mini App 等自有網域；DefiLlama 無 TVL 不符合。
- 未送出任何申請/發文、未花錢；文案（tagline/Base 200 字/DappRadar 160/PH 500）已備在報告。

## 2026-12-26 未申請補助盤點
- 報告 grants-unapplied-2026-12-26.md：現在可送＝16VC（最高 US$10k 現金、2027-01-04 截止剩約 9 天可能提早關）、CDP Paymaster（最高 US$15k 額度、卡 Project ID）、Sentient 開源 AI 補助【新】（rolling、申請 US$10k 檔）、Regional Amplification/曝光；差一步＝Base Builder Grant Round 3 仍未開（備 Loom+GTM）、Office Hours 卡 Loom、Ecosystem 目錄等 2027-01-21+ToS/Privacy/logo、Solana convertible rolling、Circle Arc 補助【新】US$10k–100k 需先做 Arc 整合且與專注 Base 衝突待拍板、Colosseum Eternal【新】US$25k（2027-03-20 前開 sprint）、SparkLabs Taiwan【新】US$100k/7% 股權、AWS/Cloudflare/Google 卡帳號或網域信箱；現在不符合＝Prezenti Celo（12/29 截止但要 Celo 部署）、Gitcoin/Optimism/Octant/ESP/x402 Foundation 無開放輪次、Microsoft/NVIDIA/GitHub/Vercel/OpenAI/Anthropic 卡公司或 VC、SIIR（2027-01-27 截止）/SBIR 卡設立公司。未送出任何申請、未花錢。

## 2026-12-26 補助申請包備好（未送出）
- 產出 grants-submit-pack-2026-12-26.md：四件逐欄英文照貼文案——1)16VC Tally 申請 US$5,000（預算明細加總 5,000、90 天可量測目標、2027-01-04 截止最急）；2)Sentient US$10k grant track（官方入口 sentient.foundation/grants、Typeform form.typeform.com/to/IRj7WaKH 送前須從官方頁確認落點、三開源 repo 清單）；3)CDP Paymaster 逐欄（embedded wallets No、Base Accounts Yes、誠實揭露已申請 Founders Fuel＋Paymaster 尚未整合）；4)Regional Amplification APAC 表單＋Baseposting/Builder Call 文案。
- 誠實數字全件一致：29 店、CDP+PayAI 29/29、外部付費 4 筆 0.008 USDC、3 人 1 回購；未編造電話/LinkedIn/學歷。
- 卡點：16VC/Sentient 卡使用者姓名英文拼法確認（及表單必填個資）；CDP 卡使用者給 Project ID（portal.cdp.coinbase.com 專案設定頁，只給 ID 不給 secret）；Regional 卡使用者確認 @OpenBotHQ 發文（每月一次）。未送出任何外部表單、未花錢，父代理用瀏覽器送。

## 2026-12-26 免費曝光送件包（exposure-submit-pack-2026-12-26.md）
- 逐渠道送件包備好：x402.eco PR、Future Tools、Launching Next、DevHunt、AlternativeTo、DappRadar、dev.to 教學文大綱、X 門面帖（tag @baseposting @buildonbase @CoinbaseDev）、CDP/Base Discord build log、Product Hunt/Peerlist 養號與文案、Fazier 回鏈待決策。每渠道含送出 URL、逐欄英文文案（誠實 29 店/雙 Bazaar 29/29/外部 4 筆 0.008/GMEMO 無池）、本人登入標記與建議順序。
- x402.eco 已用 GitHub helper 完成 fork（lovekry19950411-wu/x402eco-website）＋分支 add-groundmemo＋groundmemo.json（c23a3cf，讀回一致）＋public/logos/groundmemo.png（616f124，gmemo-256）；PR 未開，父代理瀏覽器開 compare 連結送出（連結在送件包 §1）。
- 其餘渠道未送出任何表單/發文、未花錢。卡點：截圖 1270×760/OG 圖素材包未備（PH/Peerlist launch 前置）；DevHunt/AlternativeTo/DappRadar/dev.to/Discord/PH/Peerlist 需使用者本人帳號；Fazier 回鏈待決策。

## 2026-12-26 前端門面素材包完成並上線（main/docs）
- 依 frontend-exposure-2026-12-26.md A1–A6，使用者授權免費工作執行。改前先從 repo 拉 docs/index.html 與本機 pages-site 比對 sha256 一致（Grok 紫金 UI 已同步），只加素材不覆蓋 UI，Builder Code bc_avoov9dz、payTo、空投連結保留。
- index.html head 新增 canonical、favicon（64px）+apple-touch-icon（logo-192）、OG/Twitter summary_large_image 卡、JSON-LD SoftwareApplication（免費預覽 US$0＋全檢 US$0.002 起、sameAs GitHub/Glama/X）；OG 描述誠實數字：29 店、CDP/PayAI Bazaar 29/29、外部付費 4 筆共 0.008 USDC、非投資建議。
- docs/og.png 1200×630 品牌圖（紫金門面風格＋GMEMO 金 G 圖示，圖上標示 Brand image · not a screenshot，未冒充截圖）；logo-192/240/250/1024.png 由 gmemo-listing/gmemo-1024.png 縮放（250 版 48.7KB，DappRadar ≤150KB 內）；favicon.png。
- docs/terms.html＋docs/privacy.html 英文上線：非投資建議、不保管資金/私鑰、不代簽使用者自簽、資料來源降級標明、GMEMO 無池不承諾收益、空投 opt-in 資料用途（只用於資格審核/發放/防重複、可要求刪除）、聯絡 lovekry19950411@gmail.com。
- docs/sitemap.xml（首頁/daily/terms/privacy）；頁尾加 Glama 連結（https://glama.ai/mcp/connectors/io.github.lovekry19950411-wu/groundmemo，解 awesome-remote-mcp-servers 前置）＋Terms/Privacy 連結。
- 空投分級上首屏 hero claim 區塊：開發者 88,888／agent 用戶 28,888／社群 8,888 GMEMO，opt-in only、no liquidity pool yet、no promised return，連結主店 /airdrop。
- 小步 commit 推 main 共 10 個：og 4cb68de、logo192 3e213d6、logo240 769870a、logo250 89f201f、logo1024 4037f0c、favicon 8169576、terms c6162d7、privacy 9f57d62、sitemap 72737f9、index df1917e。
- 驗證：repo 讀回 6 檔 sha256 與本機一致；Pages build and deployment 對 df1917e success（中間 commit 的 build 被後續取消屬正常）；線上門面與 og/logo×4/favicon/terms/privacy/sitemap 全 200，live HTML 含新 OG/canonical/JSON-LD/分級金額/Glama/Builder Code。
- 未做：1270×760 真截圖組（Product Hunt gallery）無法真截圖、未假造，待瀏覽器截圖；素材包解鎖的送件（Base 目錄等 2027-01-21 滿 30 天、PH/Peerlist 需本人帳號、x402.eco PR）照 frontend-exposure 清單後續推進。本機副本 pages-site/docs 已同步。

## 2026-12-26 補助送件前置資料已齊（待瀏覽器送出）
- 使用者已確認英文姓名拼法照護照、並提供 CDP Project ID（值不寫入文件/commit，父代理送表單時填入）。16VC、CDP Paymaster、Sentient 三件逐欄文案在 grants-submit-pack-2026-12-26.md，送出順序 16VC → CDP → Sentient；表單若必填電話/LinkedIn 由使用者本人填，選填留空，不編造。
- 本子代理無瀏覽器操作權限，未送出任何表單、未花錢；需父代理派瀏覽器任務逐件填送並截成功頁，送出後回填本檔日期與確認畫面。

## Telegram 客服傳呼機器人（2026-12-26，本機完成未上線）
- 使用者指示 TG 做客服機器人當傳呼機：Muse 在線可代答、訪客找真人就傳呼老闆回應。程式在 `telegram-bot/`（telegram-bot.mjs 零依賴、setup-webhook.mjs、README 中文步驟），測試 6/6 過（FAQ 中英自動答、找真人建工單傳呼、老闆回覆轉發、/online /offline 在線狀態、/close、/announce 發頻道、Muse 管理 API 讀工單代答標 AI assistant、webhook secret 驗證）。
- 設計：掛現有 Worker `groundmemo-muse` 的 `/telegram/*` 路由，免費；工單存現有 KV `tg:*`（FAQ 不寫入省額度，之後搬 D1）；不問助記詞/私鑰，空投回答揭露無池不承諾收益。
- 卡老闆本人一步：@BotFather /newbot 建機器人（建議 GroundMemoHQBot），token 直接放 Cloudflare Worker Secret（TELEGRAM_BOT_TOKEN 等 5 個，名稱與位置在 telegram-bot/README.md），不進聊天/repo。放好後 Muse 併入 worker.js 跟 0.15.7 一起部署、跑 setup-webhook、實測傳呼全流程才宣稱上線。未建機器人、未部署、未宣稱上線。

## Telegram 機器人頻道上線（2026-12-26 06:49，部署包備好卡 KV 額度）
- 使用者已建機器人、token 放 Cloudflare（實查只有 TELEGRAM_BOT_TOKEN）、邀進頻道升管理員，要求名稱/介面/圖像全部上。程式改只靠 token：bootstrap 一次性設 webhook/名稱/簡介/指令/選單、/claim 認領老闆、頻道自動記住+/setchannel、/channelinfo 套頻道名稱簡介頭像、/postwelcome 開台文置頂；測試 7/7。已併入 worker.js 跟 0.15.7 一起（sha256 270c145f…854f）。
- chunk0 部署回 KV 429 code 10048（免費寫入額度未重置），台北 08:00 後送 .scratch/telegram/ chunk0-3+final＋bootstrap＋health/傳呼實測。機器人頭像需 BotFather /setuserpic 上傳 telegram-bot/bot-profile-logo-1024.png。未上線不宣稱。

## 2026-12-26 部署 0.15.7 + TG 上線
- KV 寫入額度仍爆（429），改 D1 分段暫存部署；建 D1 `groundmemo-muse-ledger`，套 schema，搬 credit 帳本 2 筆（各剩 20，used 0），無 ref/airdrop 列。
- TG 狀態改走 D1 meta；部署綁 DB+TRACKER，secrets 保留。線上 openapi 0.15.7、gas 200、付費裸路徑 402、/api/track storage d1。
- TG bootstrap 成功 bot @groundmemo_bot，health bootstrapped true；owner 未 claim、channel 未知，待使用者 /claim + /setchannel。
- GitHub main commit 747b26c（worker.js）。

## 2026-12-26 TG 頻道綁定修復（@Memo 綁錯）
- 根因：使用者頻道「Memo」是私人頻道、沒有公開 @名稱；`/setchannel @Memo` 綁到別人的公開頻道（機器人非管理員），所以 /channelinfo、/postwelcome 全失敗。且機器人是在 webhook bootstrap 前被邀進頻道，my_chat_member 事件被 drop_pending_updates 丟掉，自動記住沒發生。先前叫使用者改頻道名是錯的，不用改。
- 修復（telegram-bot.mjs + worker.js 同步，測試 8/8）：只用數字頻道 ID 綁定；新增 channel_post/edited_channel_post 捕捉、老闆轉發頻道文捕捉、my_chat_member 只認 administrator；捕捉時驗證機器人是管理員、自動套名稱/簡介/頭像、發開台文置頂、通知老闆；綁定鎖定，別的頻道不能劫持；/setchannel 驗證 type=channel＋機器人管理員才綁、失敗不覆蓋；新增 /fixchannel；失敗訊息帶 Telegram 原始錯誤；health 加 channel_bound_numeric/channel_setup_done。deploy.mjs 補 DB 綁定（舊版部署會弄丟 D1 綁定）。
- 部署：KV 寫入額度仍 429，改 D1 分段暫存（.scratch/tgfix/）部署成功，secrets 4 個保留，線上 gas 免費 200、付費裸路徑 402。POST /telegram/repair-channel 一次性修復已執行：cleared_bad_channel=true（清掉 @Memo）、webhook 更新含 channel_post、已傳訊息給老闆。
- 待使用者一步（無法代做：Bot API 沒有列出機器人所在頻道的接口，私人頻道 ID 只能由事件取得）：到 Memo 頻道隨便發一句話，機器人自動綁定＋套設定＋開台文。之後 health channel_bound_numeric=true 才算完成；/announce 即可發頻道。

## 2026-12-26 快速擴散執行（使用者授權，每 25% 回報）
- 25%：aiagents.org POST /api/submit 送 GroundMemo tool listing，HTTP 202 queued for editorial review（未上線，不宣稱）。
- 50%：新渠道 YourAITools（youraitools.co/for-agents，免費 0%）送 x402 listing；首送 prediction 路徑少 /check 被 health check 拒（404），以 openapi 實查正確路徑 prediction/{move,liquidity,size}/check/full（裸打皆 402）修正重送 sub_tkuniba2qw，checks passed → pending_review（人工審核，未上線）。
- 75%：YourAITools 再送 GroundMemo MCP（/mcp，31 tools）sub_tzejm5pbem screening；x402-list.com 實查未收錄，但 workers.dev 送件收 US$1，依不花錢原則跳過。
- 100%：互導 5 家 email 因 Gmail 未連線未寄；awesome-x402 / x402.eco PR 待瀏覽器 compare 送出（PAT 403 不重試）；PayAPI/x402-trust/x402dash 待父代理在場核准後送（本輪未送）。補助等結果。

## 2026-12-26 上架尾巴免費送件（子代理）
- x402-trust：唯讀實查 total=31（含 base/solana memo 範例地址重複 2 筆），原缺 seller/package/sign/simulate/allowance 5 間已全數自動收錄，即 29/29，不重送、不按 removal。
- x402dash：送前 providers?q=groundmemo count=0；免費 POST /v1/register 送 5 間（prediction、prediction/move、prediction/liquidity、prediction/size、gas，皆 /check/full 正確路徑），逐間 HTTP 201 registered+verified=true；送後 providers 實查 endpoint_count=5。免費額度 5/小時已用滿本輪，其餘 24 間隔 1 小時後可再分批送（未送）。
- PayAPI Market：search count=0（catalogue partial 註記）；官方 llms 明寫 submit-listing 必填 contact_email，屬把個人信箱給第三方，依既有紀錄「未放私人信箱、待使用者決定」未送，標需核准（確認用哪個信箱後一次送前 10 間/urls 批次，文案在 channels-push-2026-12-26.md §1）。
- Regional Amplification：文案已備（grants-submit-pack-2026-12-26.md §4，數字 29 店/雙目錄 29/29/4 筆 0.008/3 人 1 回購仍一致）；每月限送一次＋需使用者確認 @OpenBotHQ 發文與門面截圖，未送，標需核准/瀏覽器送 Google 表單 https://forms.gle/q852YTA83eUTFyz37 。
- 402index 公開面仍 21/29（缺 8 pending review）；claim 需寫 KV 驗證檔，標需核准，未動。
- 付費一律跳過：mcpservers Premium US$39、x402-list workers.dev US$1、Launching Next US$99、DevHunt US$49、Fazier US$29 等皆不選。MCP 目錄（Smithery/cursor/LobeHub/mcpservers）與 awesome-x402/x402.eco PR、Handora/HIVE402 其餘、Orthogonal 模式決策，皆需登入/核准/決策，未送，文案已備在 channels-push/exposure-submit-pack。
- 未花錢；未動 Cloudflare；未給第三方個人信箱。

- 2026-12-26 mcptry（89/100，Crypto #487/3164，信 12/25 08:28）：server.json 加 icon（Pages logo-192/1024，實查 200）＋描述更新 31 工具/29 店、版號 0.7.1；worker MCP_TOOLS 全加 annotations（免費 readOnlyHint=true，付費 full_check=false），node --check 過。未部署、未 push registry、未 claim：claim 需本人 GitHub 登入 https://mcptry.com/claim/io.github.lovekry19950411-wu/groundmemo （+5），icon +4 需 push server.json 觸發 registry publish，annotations +2 需部署 worker 後 mcptry 重查。預估全做 89→100 上限內（claim/icon/annotations 合計 +11）。

## 2026-12-26 狀態視窗 + Solana 擴鏈 pilot（本機完成、未部署）
- 使用者給 Solana 收款公開地址 9EsvfmCkDDq3XYbx7D4oxmRDiM7UcH8qkJgnYRUQe2e3（BTC/World 地址先存檔未接，順序 Sol→Polygon→TON）。東西不變、多一條收款軌：同 Worker/同店/同價，402 accepts 第二項 Solana USDC。
- worker 0.16.0：SOL_PILOT_KINDS=prediction 四店+Solana 代幣店；feePayer 由 CDP /supported（JWT）取得、isolate 快取 10 分鐘，抓不到 402 只回 Base 不掛；executePaid rail-aware（Sol 保留買家簽名 accepted/feePayer、strip outputSchema、Builder Code 只掛 Base、receipt/body rail+asset/pay_to 用實際 rail、payment-identifier 指紋含 Sol transaction）；GMEMO 免費額度仍 Base-only（Sol payer 不自動套，文案誠實）；referral 仍 ?ref=Base 錢包記帳。
- 狀態視窗：worker 新增 GET /status（繁中頁：進行中/等結果/下一步+即時載入）與 GET /api/status（version/shops/rails/fee_payer_ready/外部收入/補助清單）。本機副本 status-window.html。
- 本機驗證：node --check 過；/api/status 200（0.16.0、fee_payer_ready=false 因本機無 CDP secret）、/status 200、prediction 未付 402 Base-only（無 secret 時正確降級）、Sol 條款正確 fake payload 進到 facilitator 階段回 502 facilitator_unavailable（本機無 creds、未結算）、Sol 錯 payTo 回 402、gas 非 pilot 402 單軌。
- 未部署：單參數部署 Argument list too long；KV 寫入額度今日已爆（使用者收到超額信、12/27 台北 08:00 重置）。部署需使用者在場核准分段法（D1 staging chunk0-4+final 共約 6 張卡）或等 KV 重置。線上仍 0.15.7，/status 線上尚不存在，不宣稱 Sol 已上線。
- 未驗：Solana 收款 ATA 是否存在（公開 RPC 查詢逾時未重試）、CDP /supported 線上 feePayer、首筆 Sol 自付結算（需代理 Sol USDC float+使用者核准金額，pilot US$0.002，管線測試非收入）、Bazaar Sol 收錄。Git 同步待部署驗證後推 main（main 只放已驗證版）。

## 2026-12-26 Sol pilot 部署上線（0.16.0）
- 使用者同意後 D1 分段部署（chunk0-4+final，使用者在場點核准；final 前兩次因 digest 算法/字串長度驗證失敗未部署，修正後成功）。put_success true，secrets 4 個保留（CDP_API_KEY_ID/CDP_API_KEY_SECRET/ALCHEMY_API_KEY/TELEGRAM_BOT_TOKEN，只看名稱）。
- 線上驗證：openapi 0.16.0、/status 200、/api/status 200（fee_payer_ready=true，CDP /supported 線上取得）、gas 免費 200、TG health 全 true。
- 402 雙軌實查：prediction full 未付 402，accepts 兩項同價 2000（US$0.002）——Base eip155:8453 payTo 0xc977…f8b ＋ Solana solana:5eykt… payTo 9EsvfmCkDDq3XYbx7D4oxmRDiM7UcH8qkJgnYRUQe2e3、asset EPjFWdd5…、extra.feePayer 有值；gas full 非 pilot 仍單軌 Base 402。
- Solana 收款 ATA 實查（公開 RPC getTokenAccountsByOwner，USDC mint）：value=[]，ATA 不存在。首筆 Sol 付款前須先建 ATA（需小額 SOL rent 押金，使用者錢包操作或先收極小 USDC 觸發建立，待使用者一步）；ATA 建好前不宣稱 Sol 可收款、不做首筆自付結算。
- 未驗：首筆 Sol 自付結算 US$0.002（需 ATA＋代理 Sol USDC float＋使用者核准，管線測試非收入）、Bazaar Sol 收錄。GMEMO 額度仍 Base-only。
- Git 同步：worker/worker.js 已推 main commit 0885adb09b714502944c7f19376c62212079c8f3（Sol pilot 0.16.0 已驗證版）。

## 2026-12-26 prediction 一條龍方案 + 空投第二批準備 + X 週報草稿
- 使用者問 prediction 功能/一條龍機會、發代幣給 2 位新客並讓他們知道一條龍、發 X 一週週報（今天星期六，明天星期日，文案寫 Week 1）。
- 報告 prediction-onestop-plan-2026-12-26.md：外部 6 筆 0.012 USDC 5 人全買 prediction；一條龍 4 步已上線（賠率 0.002→異動 0.002→流動性 0.005→倉位 0.01，全走 0.019，單客 9.5 倍），next_actions/flow_total 已內建，4 步皆 Sol pilot 雙軌。方案三件：1) 機器可讀通知現有客人（空投 memo+loyalty+gmemo/check+X，無聯絡方式無法私訊錢包）2) 第 30 間 resolution 結算驗證 0.002 補閉環 3) 一鍵 flow bundle 建議 0.015。兩週驗收 attach rate/回購/額度使用，停損條件已寫。
- 空投第二批準備 gmemo-airdrop-batch2-prep-2026-12-26.md：2 位新客 0x8ec9…9d15（12/25 15:17）、0x73cc…b1ea4（12/26 06:21）實查 GMEMO 餘額 0、額度 eligible=false；各 88,888 共 177,776，memo `GMEMO:prediction-flow+refer30`，transferWithMemo 打包一次確認，發後管理員應剩 99,555,560。關鍵前置：額度名單只種首批 3 人，須先/同時寫 D1 credit_ledger 兩列各 20 次（建議）並對帳首批 3 人額度列（搬 D1 時只見 2 筆），gmemo/check remaining=20 才算完成。未送出，需使用者一次確認。
- X 週報草稿 x-week1-2026-12-26.md：英文單則+串文 4 則，誠實數字（29 店/雙 Bazaar 29/29/外部 6 筆 0.012/5 人/GMEMO 首批空投/Sol pilot/補助 6 件 in review），附發文前檢查（空投未發不寫、Sol 不寫已有客人、補助不寫核准、配真圖）。未發，父代理瀏覽器發。
- 未送幣、未發文、未部署、未花錢。

## 2026-12-26 prediction 差異化升級研究
- 使用者問一條龍內容後要求專研更專業差異化升級。報告 prediction-differentiation-upgrade-2026-12-26.md。
- 競品實查：PayAPI prediction x402 清單 156 家、最低 US$0.001，原始賠率紅海；判斷/風險型競品 US$0.005–0.03。結論不拚資料廣度（16 平台/歷史簿），定位交易前檢查。
- 升級三層（全免費源）：1) 現有四步做深——費用後 breakeven（Polymarket 拋物線 taker 費 c·p·(1-p)）、出場滑點、盤面失衡/microprice、異動品質分級、賠率可信度標籤；2) 補缺口——resolution 結算/UMA 爭議風險 US$0.002（第 30 間）＋事件組合相關風險 US$0.01 新店（NegRisk 完整集只當風險旗標不賣套利訊號）；3) bundle 升級下單前體檢 US$0.015 總 verdict。校準 Brier 資料資產列第二階段。
- 不做：套利/方向訊號、Kalshi 轉售、歷史簿廣度、賠率降價、跟單敘事。單客全走完 0.031（15.5 倍）為情境數學非預測；兩週 attach rate 驗收、停損條件已寫。
- 未部署、未開新店、未花錢；下一步待使用者拍板先做第 1 層 1–3 項。

## 2026-12-26 prediction 差異化升級第 1 層部署（0.16.1，雙鏈同步）
- 使用者拍板「做~同步兩條鏈」：照 prediction-differentiation-upgrade-2026-12-26.md 第 1 層全做（1–5 項），不開新店、不降價、不賣套利/方向訊號。四店同店同價，402 同步 Base＋Solana USDC 雙軌；GMEMO 免費額度仍 Base-only。
- 內容：賠率店 quote_quality（tight_active/moderate/wide_thin/stale）＋付費版每 outcome taker_fee_per_share/breakeven_probability；異動店 movement_quality（confirmed/thin_noise/reversed/unconfirmed/no_material_move，24h 回吐＋量窗 proxy 明說）；流動性店出場滑點（exit_estimate/exit_verdict/round_trip_cost）＋費用後 breakeven（帶 probability 算 edge_after_fees_pp）＋盤面失衡/microprice/book_pressure；倉位店 fee_rate/entry_slippage_bps/days_to_resolution，breakeven/edge/Kelly 全費用後，未給 fee_rate 給 0/0.01/0.05 情境、Kelly 用最差 0.05 旗標。
- 費用公式 taker = shares*rate*p*(1-p)、maker 0；rate 讀 Gamma 每市場 feeSchedule 即時值，feesEnabled=false 為 0，缺 schedule 為 unknown（null＋degraded，不假裝 0）。描述前段/MCP/llms guidance 同步寫 fee-adjusted breakeven、exit slippage、Base or Solana USDC。
- 本機驗證 test-prediction-upgrade.mjs 全過（size 手算 p=0.6/price=0.5/fee=0.05 → breakeven 0.5125、edge_after 8.75pp；四店免費 200 新欄位；未付 402 金額正確；假簽名不結算；gas 非 pilot 單軌）。
- 部署：D1 分段 staging:predup chunk0-4＋final（使用者在場核准），put_success true，secrets 4 個保留，sha256 aaf7476c…f022，staging 已清。final 首送因 JS 字串長度（UTF-16）驗證失敗未部署，修正後成功。
- 線上驗證全過：/api/status 0.16.1 fee_payer_ready=true、openapi 0.16.1、四店免費新欄位（quote_quality=tight_active、movement_quality=confirmed、liquidity exit_ok/balanced/breakeven 0.180341、size breakeven 0.5125）、四店未付 402 雙軌同價（Base eip155:8453＋Solana solana:5eykt…、feePayer 有值、金額 2000/2000/5000/10000）、gas 單軌、TG health 全 true、假簽名 402 invalid_exact_evm_payload_signature 不結算。
- 未做/未驗：Sol 首筆自付結算照使用者拍板先不結算（ATA 已建可收款、等外部 Sol 客或 Bazaar 需要）；Bazaar Sol 收錄未驗；resolution 第 30 間/bundle 體檢/事件組合風險照順序下一步；兩週看 attach rate（賠率買家買第 2 步、liquidity/size/bundle 首筆外部付費）停損。

## 2026-12-26 跨鏈橋整合研究
- 使用者問整合誰的橋、具體怎麼做、成為一條龍優勢；Sol 用戶 GMEMO 怎麼發。
- 報告 crosschain-bridge-integration-2026-12-26.md（延伸 bridge-fee-plan-2026-12-26.md）：分清用戶資金跨鏈（整合別人抽過路費）vs GMEMO 代幣跨鏈（發行問題）。
- 主整合 Relay appFees（已實證 0.10 Base→Sol 到帳 0.022246 ATA 自動建、100 USDC 報價 25bps app fee 0.25）；起步 10bps、報價免費、recipient 用使用者 Base 收款地址（智慧錢包 EIP-1271 claim）；LI.FI 備援比價（portal 先設、另收 service fee）；deBridge 固定費高/Across 要申請/CCTP 無抽成要自己當橋/Squid Sol closed beta，皆不選。
- 產品：bridge_quote+bridge_status 只開 USDC Base↔Sol，gasless permit+ATA 自動建+地址/假幣檢查+到帳驗證，next_actions 串 prediction 一條龍；小額警告不逐筆 0.002 橋、定位 top-up $5–100。
- GMEMO 給 Sol 用戶：現在帳本額度 solana:<addr> 自動套用+簽名證明領 Base 真幣；SPL 版（鎖倉背書）等 Sol 外部客 10+ 再提案；Wormhole NTT/OFT 長期，B20 相容性未驗、現在過度工程。
- 未部署、未送錢；下一步待使用者拍板做 bridge_quote 本機+報價實測。

## 2026-12-26 跨鏈橋工具上線 + SOL GMEMO 製作方案（0.16.2）
- 使用者拍板「做」bridge，並質疑帳本額度兩邊不一樣、AI 沒幣可持有使用。回應分兩件：橋現在做、SPL 幣給正式製作方案（帳本只當發行前過渡）。
- bridge_quote/bridge_status 部署上線（D1 分段、使用者在場核准，put_success true、secrets 4 個保留、sha256 2b8383fa…b97f）：免費報價 USDC Base↔Solana 白名單、Relay appFees 10bps recipient=PAY_TO 全揭露、未簽名 steps 買家自簽、小額 <US$5 警告、next_actions 串 prediction 一條龍；MCP 新增 2 工具共 33、llms/openapi/status 同步。
- 實測：本機雙向 $10 報價 app fee 各約 $0.01、status waiting、錯輸入 400、MCP 33、prediction 402 回歸、假簽名不結算全過（test-bridge-sol.mjs）。線上 /api/status 0.16.2/33/bridge、gmemo Sol check not_issued、TG health 全 true、prediction 402 雙軌。
- 卡點：Relay 無 API key 報價被節流（quote/v2 無 key 自 12/11 節流、v3 需 key），線上 bridge_quote 間歇 429→502，後又實查成功（Sol→Base $100 到帳 99.856865、app fee $0.099986、總成本 14bps）。程式已支援 RELAY_API_KEY secret 走 quote/v3＋requests/v3 查 app fee actual；待使用者在 Relay Dashboard 免費建 API key 放 Worker Secret（名稱 RELAY_API_KEY，不進聊天/repo），放好前不宣稱橋報價穩定可用、不宣稱已收到 app fee。
- Sol 用戶同等待遇先通：credit_ledger `solana:<addr>`、Sol payer prediction/prediction_move 額度自動套用（驗簽後不結算）、loyalty/airdrop_candidate 記 Sol payer、gmemo/check 支援 Sol 地址誠實 not_issued、SPL 餘額查詢預埋（填 mint 生效）、credit receipt 改 rail-aware。
- SPL GMEMO 方案 sol-gmemo-token-plan-2026-12-26.md＋sol-gmemo/metadata.json＋發行指令包：classic SPL+Metaplex、9 decimals、freeze 不設、mint authority 使用者 Sol 錢包、首批鑄 500 萬從 Base 空投池切分等量鎖倉 1:1 背書、88,888+20 次同 Base、官方 mint 公布防假幣。成本約 0.0132 SOL（主網租金實查：mint 0.00054+ATA 0.00075+metadata 0.00189+Metaplex 費 0.01）。
- 未發行卡點：使用者 Sol 收款錢包 0 SOL（USDC ATA 已建、0.022246 USDC）。需先進約 0.02 SOL（交易所提領/bridge USDC→SOL/等收入，使用者拍板）＋錢包簽名才鑄；不自己橋錢、Sol 首筆結算先不結算拍板不變。未宣稱 Sol 版幣已發行/有池/可換回。

## 2026-12-26 拉客+X日更+空投第二批執行包
- 使用者拍板執行好方案；執行包 growth-execution-2026-12-26.md。
- 線上實查：0.16.2/29店/33工具、relay_api_key_set=true（使用者已放 RELAY_API_KEY，橋報價卡點解除，仍無成交不宣稱 app fee 已收）、外部仍 6 筆 0.012 USDC 5 人、空投第二批 2 人餘額 0 額度未開。
- X 改日更：今天第一則英文文案+接下來 6 天主題備好（誠實數字、免費入口、# @、不寫未發空投/Sol客/補助核准）；發文需父代理瀏覽器 @OpenBotHQ，未發。
- 拉客：互導前 3 封（AgentSearch/CyberWareX/Agent402）數字更新版備到可核准（6筆/referral已上線/bridge新流程）；寄出需使用者核准收件主旨內容，未寄。
- 空投第二批差兩步：D1 credit_ledger 兩列各20次+首批對帳（需核准寫入）→一鍵發放頁部署+本人一次確認發 88,888x2；未送幣。
- Gemini Directives 採納決策規則/誠實降級/referral非強制/引用格式，結算改雙軌寫法，Store Contribution 列第二階段；下次部署打包進 llms，不單獨部署。
- 線性釋放定調：已鑄1億不動不回賣，空投池分批只給真用戶（首+二批不到池1%）、流動性份額等收入、9億未鑄；Sol SPL同規則鎖倉背書。

## 2026-12-26 Sol GMEMO 鑄造一鍵頁備好（0.16.3 本機，未部署未鑄）
- 使用者轉入 0.116 SOL 到收款錢包 9Esv…Qe2e3（實查 116,049,600 lamports），拍板「操作吧 跟BASE一樣」。
- 跟 Base 同模式：助理備好一鍵頁、使用者連自己 Sol 錢包確認一次、私鑰不碰。新增 worker 路由 `/mint-sol-gmemo`（noindex）：連 Phantom/Solflare 等→驗帳戶=收款錢包、餘額>=0.02、gmemo/check mint 仍 null 未鑄過→主網模擬成功才開放按鈕→一筆交易建 classic SPL mint（9 decimals、freeze 不設、mint authority=使用者錢包）+ATA+鑄 500 萬+Metaplex metadata（GroundMemo/GMEMO）。頁面源檔 sol-gmemo/mint-sol-gmemo.html。
- metadata 改由 worker `/gmemo-sol-metadata.json` 直接供應（免等 Pages push；pages-site/docs 也放了一份待同步），圖用既有 logo-1024。
- 驗證：devnet 水龍頭已關無法演練；改主網 simulateTransaction（sigVerify=false、未送出未花錢）整筆成功 err=null、54,647 CU，五指令全 success。本地 test-mint-sol-gmemo.mjs 全過（頁面/metadata/status 0.16.3/mint 仍 null/prediction 未付 402）。
- 下一步（需使用者在場）：部署 0.16.3（D1 分段核准卡）→使用者開 https://groundmemo-muse.lovekry19950411.workers.dev/mint-sol-gmemo 連錢包確認一次（約 0.0132 SOL）→截圖回報 mint+tx→鏈上驗 supply 500 萬/authority/freeze=None/餘額→worker 填 GMEMO_SOL_MINT 再部署公布官方 mint+llms/openapi/X 公告→Base 等量 500 萬鎖倉（使用者 Base 錢包另一次確認，儲備地址待定案公布）。鑄成前不宣稱 Sol GMEMO 已發行。

## 2026-12-26 Sol GMEMO 鑄造一鍵頁部署上線（0.16.3）
- D1 分段 staging:mint163 chunk0-4+final 部署 groundmemo-muse（使用者在場核准 6 張卡），put_success true，sha256 6933ae4c…a1ce6，secrets 5 個全保留（ALCHEMY/CDP×2/TELEGRAM_BOT_TOKEN/RELAY_API_KEY，只看名稱），staging 已清。
- 線上驗證：/api/status 0.16.3/29店/33工具/fee_payer_ready=true/gmemo_spl_mint=null；/mint-sol-gmemo 200（14,309 bytes，含 Phantom/收款錢包/5000000）；/gmemo-sol-metadata.json 200；gmemo/check Sol 誠實 not_issued_yet；gas 免費 200；prediction 未付 402；TG health 全 true。
- 下一步：使用者開 https://groundmemo-muse.lovekry19950411.workers.dev/mint-sol-gmemo ，用裝有該 Sol 錢包（0.116 SOL）的 App 內瀏覽器或 Phantom 擴充連錢包→模擬成功→確認鑄造一次（約 0.0132 SOL）→截圖回報 mint+tx。失敗一次就停、截圖診斷，不要反覆試。鑄成後鏈上驗 supply 500 萬/authority/freeze=None→填 GMEMO_SOL_MINT 再部署公布→Base 等量鎖倉。鑄成前不宣稱 Sol GMEMO 已發行。

## 2026-12-26 Sol 鑄造頁改 Base App 連接並部署（0.16.4）
- 使用者指出 Sol 錢包是 Base App 裡升級來的，原頁只支援 Phantom/Solflare injected provider 連不到。已改主路線：Coinbase Wallet SDK 4.4.0 `preference:{options:"all"}`（不可用 smartWalletOnly，passkey Smart Wallet 只支援 EVM、沒有 Solana）+ Wallet Standard 發現 Solana 帳戶；次按鈕保留其他 Solana 錢包。頁面明示選 Coinbase Wallet/Base App、不要選 Smart Wallet，診斷欄顯示 SDK 狀態、Solana 錢包名單、路線與帳戶。
- 安全不變：帳戶必須等於 9Esv…Qe2e3、餘額與未鑄檢查、主網模擬成功才開放；簽名優先 solana:signTransaction，送出前比對交易 message 未被錢包改動並驗簽名，之後才 broadcast。
- 本機 test-mint-sol-gmemo.mjs 全過（Base App 路線/SDK/Wallet Standard/message guard/status 0.16.4/mint null/prediction 402）。D1 分段 staging:baseapp164 chunk0-4+final 部署 groundmemo-muse（使用者在場核准），put_success true，sha256 9e88683f…ae7，secrets 5 個全保留（ALCHEMY/CDP×2/RELAY_API_KEY/TELEGRAM_BOT_TOKEN，只看名稱），staging 已清。
- 線上驗證：/api/status 0.16.4/29店/33工具/fee_payer_ready=true/gmemo_spl_mint=null；/mint-sol-gmemo 200（24,754 bytes，含 Base App 按鈕+SDK 4.4.0+Wallet Standard）；/gmemo-sol-metadata.json 200；gmemo/check Sol not_issued_yet；gas 免費 200；prediction 免費 200、未付 402；TG health 全 true。尚未鑄造，不宣稱 Sol GMEMO 已發行。
- 下一步：使用者手機一般瀏覽器開 https://groundmemo-muse.lovekry19950411.workers.dev/mint-sol-gmemo →按「用 Base App 連接 Solana」同帳號登入（選 Coinbase Wallet/Base App，不選 Smart Wallet）→連到 9Esv…Qe2e3 且模擬成功→確認鑄造一次（約 0.0132 SOL）。失敗一次就停、截圖含診斷欄，不要反覆試。

## 2026-12-26 一鍵發幣排入一條龍 + 60 秒開發者推廣影片
- 使用者拍板：發幣頁變成一條龍服務的一環、用 AI 視角安排、做約一分鐘影片推廣給開發者。定位文件 agent-ready-launch-onestop-2026-12-26.md：不單賣發幣（免費競品多），賣小白一鍵確認＋簽名前檢查＋MCP/x402 AI 入口＋官方 mint 登記/跨鏈供應量對帳＋發完後檢查/空投/推薦/bridge/prediction 一條龍；prediction 仍是專精主軸，發幣是帶客入口。鎖倉只稱供應量對帳、不稱資產背書。
- 誠實狀態：現行 /mint-sol-gmemo 是 GMEMO 專用頁（參數寫死）、Sol GMEMO 尚未鑄造（線上 0.16.4、gmemo_spl_mint=null 實查）；通用可賣版需先鑄完自己的、再參數化頁面＋launch_preflight 工具＋登記格式，未部署新服務、未花錢。
- 影片：~/workspace/video-projects/groundmemo-agent-ready-launch-2026-12-26/groundmemo-agent-ready-launch.mp4，60.0 秒、1280x720、621KB、英文燒錄字幕、操作演示動畫（游標移動、節點依序亮、打字效果），非靜態圖、非真錄屏、片尾明示 animated demo/pilot。腳本 video-script-en.md、產生器 make_video.py、檢查幀 check-*.png 已目視驗證。

## 2026-12-26 Sol 鑄造頁 RPC 403 修復部署（0.16.5）
- 使用者手機實測：Base App 連接成功、帳戶 9Esv…Qe2e3 正確，但查 SOL 餘額被公開 RPC api.mainnet-beta.solana.com 回 403 Access forbidden，鑄造按鈕未開放、未送出任何交易。
- 根因：公開 mainnet-beta RPC 擋瀏覽器呼叫（帶 Origin 實測同樣 403）。候選節點實測：solana-rpc.publicnode.com 200（餘額 116,049,600 lamports＝0.1160496 SOL）；drpc 免費方案不含 Solana、ankr 403、1rpc unknown network、Alchemy demo 429，皆不選。
- 修復：鑄造頁（worker.js＋sol-gmemo/mint-sol-gmemo.html 同步）改 RPCS 備援清單 publicnode 優先、mainnet-beta 備援，403/429/網路錯誤自動換下一個；餘額/租金/blockhash/模擬/送出/確認查詢全走備援。安全檢查不變：帳戶必須等於收款錢包、餘額>=0.02、未鑄過、模擬成功才開放按鈕。伺服器端 SPL 餘額查詢同步改備援，RPC 全失敗回 null 不假裝 0。
- 驗證：test-mint-sol-gmemo.mjs 全過（含 RPC 備援斷言、status 0.16.5、mint 仍 null、prediction 未付 402）。D1 分段 staging:rpc165 chunk0-4+final 部署 groundmemo-muse（使用者在場核准），put_success true，sha256 94576481…6d2，secrets 5 個全保留，staging 已清。線上 /mint-sol-gmemo 200 含新 RPCS、/api/status 0.16.5、gas 200、prediction 未付 402。
- 下一步：使用者重新整理 https://groundmemo-muse.lovekry19950411.workers.dev/mint-sol-gmemo →按「用 Base App 連接 Solana」→檢查與模擬通過後確認鑄造一次（約 0.0132 SOL）。失敗一次就停、截圖診斷欄，不要連續重按。鑄成前不宣稱 Sol GMEMO 已發行。

## 2026-12-26 Sol GMEMO 鑄造成功 + 官方 mint 接入（0.16.6）
- 使用者 21:29 台北用 Base App 連 Solana 錢包一鍵確認鑄造成功（截圖回報）：mint `7CKWFKcYvmT7iLNp5H8NRSQaXo2gbV67UpVQgSvsvznN`、tx `4A4xnXwx619GtMqbA1WzBLRjCQYBRJipcXDq3i7ZLSPoJHYUuNovGT2BCXofakotuEw5v7vHJWv94ktMk69vZKVP`。
- 鏈上唯讀驗證（publicnode）：tx err=null、slot 486213953、2026-12-26 21:29:24 台北、fee 10,000 lamports、fee payer=收款錢包；mint account classic SPL、decimals 9、supply 5,000,000、mint authority=9Esv…Qe2e3、freeze authority=null；owner ATA 7tLDB5iN6FF7zJ79P4ST6Q2BUF41NBssG1pMh6gQYH2F 餘額 5,000,000；Metaplex metadata PDA F3xFTJ4Dn6t1NCKeU7GJ2sr29BTZGw5M25sgekKc1gZt、name GroundMemo、symbol GMEMO、sellerFee 0；owner SOL 剩 0.10285175（花費約 0.0132）。全部符合規格、無落差。
- 接入：worker GMEMO_SOL_MINT 填官方 mint、版號 0.16.6；status/llms/openapi/gmemo-check/loyalty 文案改 live＋公布 mint 防假幣；「背書」用詞全改供應量對帳（accounting only, not asset backing），含 metadata JSON（worker/sol-gmemo/pages 三份同步）與鑄造頁（頁面已有防重鑄：gmemo/check mint 非空即擋、不要再鑄）。額度自動套用自此需持有 >=10,000 SPL GMEMO（照 SPEC 設計）；SPL 餘額查詢 publicnode indexed 方法被擋、mainnet-beta 伺服器端實查可通，備援順序不變、全失敗回 null 不假裝 0。
- 本機 test-mint-sol-gmemo.mjs 全過（含 status 0.16.6、official mint、gmemo/check owner 餘額 5,000,000、prediction 未付 402）。
- 待辦/需使用者決定：Base 等量 500 萬公開儲備地址鎖倉（供應量對帳落實、需使用者 Base 錢包另一次確認＋儲備地址定案）；Sol 空投發放（88,888/人從 owner 錢包送、需使用者簽名批次）；X 公告文案待父代理瀏覽器發；Sol 首筆 x402 自付結算照拍板先不結算、Bazaar Sol 收錄未驗。無池、不宣稱可換回/有市場/收益。
- 部署後實查發現 gmemo/check Sol 餘額回 null（免費 RPC indexed getTokenAccountsByOwner 從 Worker 出口被擋/限流）；改推導 owner ATA（PDA）+ getAccountInfo 查詢、indexed 掃描保留備援、全失敗仍回 null 不假裝 0。重部署 0.16.6（D1 分段 staging:gmemo166、put_success true、secrets 5 個保留、sha256 4a23364d…a568e、staging 已清）。線上驗證：/api/status 0.16.6＋official mint、gmemo/check owner 餘額 5,000,000 tier whale、llms/openapi 含 mint、metadata supply_reconciliation、gas 200、prediction 未付 402。無 ATA 的空錢包餘額回 null（indexed 被擋、誠實未知不假裝 0）。

## 2026-12-26 Sol GMEMO 代幣頭像/介紹顯示排查
- 使用者在 Base App 看得到 500 萬 GMEMO 但無頭像/介紹。實查：metadata JSON 線上 200（name/symbol/description/image/external_url 齊全）、logo 1024x1024 PNG 319KB 規格合格；Birdeye 已自動索引並顯示名稱+logo（價格/流動性空白，因無池）；Solscan 已顯示名稱/符號/supply/decimals 但 logo 為 fallback 佔位（新幣 Unclassified 信譽等級，logo/social 隱藏）；Solana Explorer 標題已顯示 GroundMemo。
- 補強：metadata 加 extensions（website/X @OpenBotHQ/Telegram @groundmemo_bot）+ properties.files，三份同步（worker/sol-gmemo/pages-site），本機 test 全過。worker 部署需 D1 分段核准卡，待下次部署批次一起上（非壞掉、只是補強，線上舊版仍完整）。
- 免費路線結論：Jupiter 免費 Standard 驗證需 X 登入送件（verified.jup.ag/tokens/submit），評分看市值/有機交易/持有人/流動性，無池大概率不過，建議有池後再送；Solscan Token Update 免費 Standard 需登入 Solscan 帳號送表單；DexScreener/GeckoTerminal/Birdeye 皆需流動性池+交易才自動索引（Birdeye 例外已先索引到名稱/logo），DexScreener 頭像介紹 Enhanced US$299 付費跳過、Birdeye 資訊更新 US$200-300 付費跳過；CoinGecko 免費但需在追蹤交易所實際交易，無池自動失敗；solana-labs token-list 已封存棄用。
- 結論：頭像介紹資料已齊，空白是各平台未索引/信譽等級未過；有池+交易後多數自動出現。不宣稱價格/市場/收益。

## 2026-12-26 分發尾巴清理（無瀏覽器可做部分）
- x402dash：5→10/29。免費 POST /v1/register 本批 5 間（price、weather、seller、earn、base memo）逐間 HTTP 201 registered+verified=true；providers 實查 endpoint_count=10。免費額度 5/小時用滿，剩 19 間隔 1 小時分批（清單見 distribution-tail-2026-12-26.md）。
- MCP Registry / mcptry：server.json 0.7.1（icon logo-192/1024 實查 200、描述更新 33 工具/29 店）推 main commit 3ce8d72，workflow 自動發布，Registry 實查 0.7.1 isLatest=true。線上 MCP tools/list 33 工具全帶 annotations（0.16.6 已部署，不需再部署）。mcptry icon/annotations 分待其重查；claim +5 需使用者本人 GitHub 登入 https://mcptry.com/claim/io.github.lovekry19950411-wu/groundmemo ，未 claim 不宣稱 100 分。
- awesome-x402 / x402.eco PR：fork 分支 add-groundmemo 兩邊實查都在（awesome README GroundMemo 一行、eco groundmemo.json 讀回一致）；以 PAT create-pr 各試一次皆 403 Resource not accessible by personal access token（與先前紀錄一致），停手不重試。待瀏覽器登入 GitHub 開 compare 連結按 Create pull request（連結與內文在 distribution-tail-2026-12-26.md）。
- HIVE402：prediction 已上、其餘 9 間未上（清單 hive402-listing.md 第 2–10 間）；MCP 先前 403 browser_signature_banned 明示 Do not retry，未重試；/apply 表單需真人瀏覽器逐間貼付費 URL（勿勾 OMNIGATE、維持 direct 0%）。
- aiagents.org / YourAITools：公開搜尋仍查不到 GroundMemo，維持 pending_review / queued for editorial review，未上線不宣稱。402index 公開面實查仍 21/29（缺 8 pending review），無變化。
- Handora：照指示跳過（需使用者在場核准），sellers 先前 187 無 GroundMemo，計畫在 handora-listing.md。
- 未花錢、未簽名、未動 Cloudflare；worker 線上 0.16.6、29 店、外部收入 6 筆 0.012 USDC 不變。

## 2026-12-26 預設嵌入稽核+修復（skill / AgentKit provider / starter）
- 稽核結論：三 repo 皆 public、0 stars/forks（安裝量未知、不宣稱有人裝）。缺口：provider 未上 npm 卻叫人 import 套件名（安裝路徑斷）、actions 永遠只跑免費版（paid 參數沒露出來、ref 永不結算）、starter 的 ref 只在 README 一句話（程式沒接、--paid 不存在、move verdict 欄位讀錯）、skill 付費 URL 沒帶 ref（複製就漏、ref 埋在文末 opt-in）。
- provider 0.2.0（5 commits 至 bba2b9e）：安裝改 `npm install github:lovekry19950411-wu/groundmemo-agentkit-provider`（實測 5 秒裝好可 import）；GROUNDMEMO_REF 環境變數設定一次、付費呼叫自動帶 ref、格式錯直接 throw 不靜默；有 paidFetch 時付費 /full 預設開（paid=false 或 paidByDefault:false 可關）；新增 predictionFlow 一次跑四步回四 verdict + flow action 排第一；examples/flow.mjs + test/smoke.mjs（mock 驗證預設 paid+ref、免費覆寫、壞 ref 擋下）。真實免費 flow 實測 bitcoin 四 verdict 正常。
- starter 0.2.0（4 commits 至 0456293）：README 一行 clone+run、.env.example；agent.js 接 GROUNDMEMO_REF（佔位常數+未設警告）、--paid 走 /full 帶 ref、未接 x402 fetch 時印 402 報價乾淨結束不 crash；move 改讀 movement_quality。乾淨 clone 實測 npm start 四步正常。
- skill（2 commits 至 bc7c9f4，本機鏡像 embed-template/prediction-skill/）：SKILL.md 開頭 set-once <REF>、每步付費 URL 預帶 &ref=<REF>、預設跑滿四步（有 owner 上限才付費、沒上限停在 402 問 owner）、範例 agent flow；README 30 秒 curl 試用 + 2 步安裝（npx skills add → 換 <REF>）。
- 剩餘摩擦：provider 未上 npm（需使用者 npm 帳號，GitHub 安裝是現行路徑）；starter repo 未設 GitHub Template（helper 無此指令、需瀏覽器 Settings 勾 Template repository）；skill 未上 ClawHub/skills.sh 未見收錄（同前）；付費結算仍需買家自帶 x402 fetch+錢包（設計如此、不代簽）。未花錢、未簽名、未動 worker。

## 2026-12-26 互導聯盟第一批寄出（3 封）
- 使用者 21:54 台北核准深化真付費使用；Gmail 逐封核准卡通過，寄件備份實查 3 封。
- 22:01:47 AgentSearch <AgentSearchhq@gmail.com>（官網核實）「Mutual next_actions: your search results to prediction odds check (free to try)」
- 22:01:59 CyberWareX <x402@cyberwarex.com>（官網 llms.txt 核實）「Mutual next_actions: your search/read to odds-movement check」
- 22:02:12 Agent402 <help@agent402.tools>（官網 company/support 核實）「Mutual next_actions: prediction flow + bridge top-up in your router」
- 文案誠實數字：29 店 Base+Solana、prediction US$0.002 起、referral 30% 真外部結算已上線、GMEMO 雙鏈、外部 6 筆 0.012 USDC 明寫 early stage；ask 為 next_actions 互導＋2 週試跑互報 click/settled。逐家客製非群發，未花錢未簽名。
- 紀錄：outreach-log.md。明日佇列 Glyphcall（support@glyphcall.com）→ XSI-AI（bilal@/contact@xsi-ai.com）→ WalletLens（無 email 走 GitHub），寄前再核實；Library/SiteCheck 無可靠聯絡擱置不猜。

## 2026-12-26 縮編計畫（減少 0 元店）+ 0.16.7 漏出修復
- 使用者更正：「減少 0 元」= 沒人付費的店慢慢放掉、邊擴鏈邊縮編，免費預覽瘦身次要、今晚不部署預覽變更。稽核與計畫存 shrink-zero-revenue-shops-2026-12-26.md；免費曝光稽核存 reduce-zero-fee-audit-2026-12-26.md（提案未執行）。
- 逐店外部收入（排除代理自付）：只有 prediction 賠率店 6 筆/0.012 USDC/5 人，其餘 28 店全 0。處置：KEEP 核心 prediction/move/liquidity/size + bridge；KEEP-B 策略保留 seller/gas/price/base memo/solana memo/earn/grant（不主推、凍結）；DEPRECATE 波1 13 店（weather/package/momentum/watchlist/briefing/dca/rebalance/guardrail/portfolio/quote/contract/counterparty/rewards）、波2 5 店（sign/simulate/allowance/tx/bundle）。做法：先停推廣→門面降級（下次部署順帶）→功能凍結、不自付保活沒人買的店→30–60 天仍 0 再批次退場；endpoint/host/payTo 今晚全不動，Bazaar/PayAI 保活不破。擴鏈只擴核心（Solana 已通，Polygon→TON 只帶 prediction 4 店+bridge）。
- 指標快照（21:55 台北）：今日漏斗 free 86（move 16/gas 13/prediction 12）、quote 6,881（含目錄探測）、settled 2（prediction，近似計數）、credit 0；空投表單 0 筆、candidates 2、額度剩 40 已用 0；目錄 CDP+PayAI 29/29、x402-trust 29/29、402index 21/29、x402dash 10/29、HIVE402 1/29。
- 例外揭露：更正到達前已部署 0.16.7（prediction 免費版剝除誤露的 taker_fee/breakeven，SPEC 明定付費版才有；D1 分段 staging:zerofee167、sha256 0695c673…f9、secrets 5 個保留、staging 已清）。線上驗證 version 0.16.7、prediction 免費 200 欄位已剝除、payTo 不變。未刪店/endpoint、未改價；是否回滾待使用者決定，建議保留。

## Prediction 一條龍 workflow 套餐（2026-12-26 晚，本機完成、未部署、定價待拍板）
- 使用者方向：專精有真付費客群（prediction 6 筆/0.012 USDC/5 人、全在賠率店）、賣一條龍工作流不賣單次店；零收入店縮編另案並行。
- 本機實作 worker.js：新端點免費 `/api/prediction/workflow/check?slug=|q=[&amount_usd=&probability=&bankroll_usd=&max_loss_pct=]`＋付費 `/full`，並行跑賠率＋異動品質＋流動性/出場＋倉位守門，回單一 verdict（proceed_with_caution/caution/avoid_thin/no_edge_after_fees）＋單一 next_action＋summary＋quote；probability 可選（未給只給 cap、edge 標 needs_probability），fee_rate/滑點/到期天數自動補齊；單段失敗標 degraded、全段失敗付費不結算、查無 404、壞輸入 400 附 usage。kind=prediction_workflow 已接雙軌（SOL_PILOT）、PAID/FREE 路徑、funnel、referral 30% 既有記帳、MCP 免費工具（共 34）＋full_check kind、openapi 路徑、well-known 資源；llms/openapi x-guidance 開頭主推 ONE CALL BEFORE YOU TRADE。host/payTo 不變。
- 定價未拍板故未部署：程式常數 WORKFLOW_PRICE_USD 先寫等值 0.019（四步總和）；建議套餐價 0.015（−21%、省 3 次往返），拍板後改兩行常數再部署。GMEMO 額度現只涵蓋 0.002 店；workflow 扣額度建議 10 次換 1 次，屬條款變更待拍板、未實作。持幣折扣仍未啟用不宣稱。
- 測試 test-prediction-workflow.mjs 全過：免費 200（verdict=caution、degraded=[]）、未付 402 金額 19000/payTo 不變/bazaar+builder-code、裸路徑 402、假簽名不結算無收據、錯金額 402、未知 slug 404、MCP 免費＋未付挑戰、既有 odds/gas 402 未受影響。延遲 workflow 653–1250ms vs 四步依序 3062ms。0.16.7 備份 /tmp/worker-0.16.7-backup.js（sha256 0695c673…）。
- 文件：prediction-workflow-package-2026-12-26.md（客群證據、定價數學、launch 次入口、推銷一句）；SPEC 已加 workflow 段。下一步：使用者拍板價格（0.015/0.019）＋額度條款 → 改常數部署 → 線上驗證 → 查目錄收錄 → starter/skill 改主推 workflow；兩週看 attach 停損。

## 橋/錢流變現場景+解析修復+workflow 導流（2026-12-26 晚，本機完成、未部署）
- 使用者語音澄清原意：賺錢流過鏈手續費、檢查是入口漏斗。橋已上線（0.16.2、Relay 10bps 揭露、買家自簽、不保管），今晚不重建、補場景與導流。
- 線上實測抓 bug（100 USDC Base→Sol 免費 quote、未動錢）：net 99.849961、minimum 97.852962、total cost 0.150039、app fee formatted 0.1，但 amount_usd=null 觸發誤報 app_fee_not_collected 警告、request_id=null 使 status 連結空。根因 Relay v3 fees 省略 amountUsd、steps 為 flat step.check（舊碼只讀 v2 items[]）。本機修復：feeUsd fallback amountFormatted、flat+nested 掃 requestId。
- workflow 資金腿接線：funds_chain/trade_chain/sender/recipient/bridge_amount_usd 可選參數（all-or-none 驗證、錯鏈 400）；錢在錯鏈且 verdict 未拒絕時 next_action=bridge_usdc_to_trade_chain（預填報價 URL、10bps+recipient 揭露、after_bridge 回原下一步）；avoid_thin/no_edge 不推橋只給 bridge_note。MCP schema/參數透傳同步。
- 測試 test-bridge-flow.mjs 全過：live quote 100 app fee 0.09998（formatted 0.1）、net 99.84994、無誤報、request_id 正常、未簽名 steps；壞輸入 400×4；workflow 導流/同鏈不推/partial 400/原行為不變；MCP schema；prediction 402 未受影響。test-prediction-workflow.mjs 仍全過。備份 /tmp/worker-pre-bridgeflow-20261226.js。
- 文件 bridge-flow-scenario-2026-12-26.md：英文場景文案、10bps 數學（$100/$1k/$10k=$0.10/$1/$10 vs 檢查 $0.002–0.019）、vs Relay 直連誠實比較（檢查把關/白名單驗證/ATA+permit steps/status 輪詢/next_action 鏈；橋 referral 分潤未實作不宣稱）、部署步驟、outreach 一句。SPEC 已加場景段。
- 未部署、未對外宣傳、未花錢未簽名。待使用者確認：10bps 對外主推（DECISIONS 12-26 已拍板 10bps，照今晚指示主推前再確認）＋workflow 定價 0.015 同批部署（D1 分段、secrets 保留）→線上驗證 quote 解析/workflow 導流/402→首筆真 app fee 用 Relay /requests/v3 與 balances 驗收。groundmemo-build 無本機 git repo，今晚未建 feature 分支/commit，檔案在本機待部署批次一起進 repo。

## 2026-12-27 workflow 套餐+橋修復部署（0.16.8，使用者拍板 B＋可以＋保留）
- 拍板內容：workflow 套餐價 US$0.015、GMEMO 額度 10 次換 1 次 workflow、橋 10bps 對外主推、0.16.7 保留不回滾。
- 本機改動：WORKFLOW 0.019→0.015（15000 atomic）、creditCost（workflow 扣 10、其餘扣 1，不足不扣）、llms Core 排前＋legacy 標記（endpoint/host/payTo 不動）、openapi guidance 價格/legacy、metadata extensions 社群欄位隨批上線、status mcp_tools 34。test-prediction-workflow + test-bridge-flow 全過。
- 部署：KV 免費額度當日用滿（429），改 D1 meta 分段 staging:workflow168 chunk0-4＋final 組裝部署 groundmemo-muse，put_success true、sha256 02ecc9dd…b2e5、secrets 5 個全保留、staging 已清。核准卡使用者點過。
- 線上驗證：/api/status 0.16.8/29店/34工具；workflow 未付 402 雙軌 Base+Solana 皆 15000、free_credit credits_cost_this_call=10；prediction 賠率仍 2000 雙軌；gas 免費 200；bridge quote 100 USDC Base→Sol amount_out 99.849924、app fee amount_usd 0.1/10bps/recipient 揭露、warnings 空、request_id 正常；gmemo/check Sol 重查 balance 5,000,000 tier whale（免費 RPC 偶爾限流回 null、誠實未知不假裝 0）；metadata extensions 已上線；llms 開頭 ONE CALL + Core 段。
- 未自付結算（未付 402+免費報價已足驗證，不花錢）。下一步：x402dash 下一批、互導第二批、兩週看 workflow attach 與橋真 app fee。
- 同批分發：互導第二批寄出 Glyphcall、XSI-AI（逐家客製、誠實數字、賣 workflow+bridge+30% referral），WalletLens 無可靠聯絡 blocked 未誤寄（紀錄 outreach-log.md）；x402dash 10→16 verified（15 店＋workflow）（本批 solana memo/grant/sign/simulate/allowance，未送 DEPRECATE 波1；核心 prediction 付費端點已在既有收錄，workflow 免費端點不適用註冊）。

## 2026-12-27 Polygon 第三軌上線（0.17.0）
- 查證：CDP x402 facilitator 已支援 Polygon（eip155:137 exact、gas sponsorship），不用 OMS/KYC、不用新錢包；使用者原 EVM 收款地址 0xc977…f8b 直接收 Polygon 原生 USDC 0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359（鏈上驗 name=USD Coin/version=2，USDC.e 明確拒收）。
- 實作：prediction 5 店（odds/move/liquidity/size/workflow）402 accepts 三軌同價 Base+Solana+Polygon；executePaid 驗 Polygon terms（network/asset/payTo/amount）、rail=polygon、Builder Code 只掛 Base；GMEMO 未在 Polygon 發行，額度/referral 以同 EVM 地址記（Base GMEMO 查餘額）；bridge 路線擴 base/solana/polygon 任兩鏈（Relay 137、10bps 揭露）。
- 修復：三軌各帶 outputSchema 使 PAYMENT-REQUIRED header 過大、workflow 連線被重置；改 outputSchema 只放第一軌（Base），重部署後 workflow 402 三軌 15000 正常。
- 部署：D1 分段 staging:polygon170 chunk0-4+final（兩次，使用者在場核准），put_success true、sha256 f01cea14…ccbf2、secrets 5 個保留、staging 已清。線上驗證：/api/status 0.17.0 rails base/solana/polygon/bridge；prediction 402 三軌 2000；workflow 402 三軌 15000；Polygon 假簽名 CDP 回 invalid_exact_evm_payload_signature 不結算；bridge Polygon->Solana 100 USDC quote 到帳 99.849907、app fee 0.1 揭露；gas 免費 200、TG health 全 true。測試 test-polygon-rail.mjs 全過。
- 誠實狀態：Polygon 首筆真結算尚未驗（等外部客，不自付橋錢）；路線圖 roadmap-2026-12-27.png。下一步：拉客（互導/X 日更/目錄）、兩週看 workflow attach/bridge app fee/Polygon 外部結算、零收入店縮編、TON 最後評估。

## 2026-12-27 Arbitrum+World 第四/五軌上線（0.18.0）+太陽圖
- 使用者拍板：WLD/ARB 跟 Polygon 一樣簡單就先擴、先不發幣（有真實需求再發也來得及）、先把路鋪起來，之後慢慢調整；路線圖改太陽線圖（以我們為中心搭橋到各鏈）。
- 查證：CDP facilitator 支援 Arbitrum eip155:42161 與 World eip155:480 exact（官方文件）；原生 USDC 鏈上驗 name/version/decimals：Arbitrum 0xaf88…5831 = USD Coin/2/6，World 0x79A0…24D1 = USDC/2/6（name 與其他鏈不同，已分開寫死並註明不可統一）。
- 實作：prediction 5 店 402 accepts 五軌同價（Base/Solana/Polygon/Arbitrum/World）；Arbitrum payTo 同 Base EVM 地址，World payTo 用 DECISIONS 預留 World 地址 0x8bfe…042f；executePaid 驗兩鏈 terms、rail=arbitrum/world、Builder Code 只掛 Base；GMEMO 兩鏈皆未發行；bridge 五鏈任兩鏈互轉（Relay 42161/480、10bps 揭露），MCP/openapi/llms/workflow funding 鏈清單同步；描述縮短為 Pay USDC on Base/Solana/Polygon/Arbitrum/World。
- 部署：D1 分段 staging:wldarb180 chunk0-4+final（使用者在場核准），put_success true、sha256 3c6f47b8…3d13d、secrets 5 個保留、staging 已清。測試 test-wld-arb-rails.mjs 全過（本機 bridge arbitrum->world 100 到帳 99.86981、world->base 99.779363、app fee 約 0.1）。
- 線上驗證：/api/status 0.18.0 rails base/solana/polygon/arbitrum/world/bridge；prediction 402 五軌 2000、workflow 五軌 15000；Arbitrum 與 World 假簽名 CDP 皆回 invalid_exact_evm_payload_signature 不結算（證明 facilitator 真驗兩鏈）；bridge world->arbitrum 100 USDC 到帳 99.778103、app fee 0.1 揭露；gas 免費 200、TG health 全 true。
- 誠實狀態：Arbitrum/World 首筆真結算尚未驗（等外部客，不自付）；GMEMO 只在 Base+Solana，兩新鏈不發幣。太陽圖 roadmap-sun-2026-12-27.png（中心 GroundMemo、五鏈放射、bridge 環、TON 虛線待評估）。下一步：拉客、兩週看各鏈首筆外部結算/workflow attach/bridge 真 app fee、零收入店縮編、TON 最後評估；GitHub push 待補（worker.js/PROGRESS/SPEC/test-wld-arb-rails.mjs/太陽圖）。

## 2026-12-27 五鏈補助盤點（使用者問：這麼多鏈補助都申請了嗎）
- 答案：新鏈還沒。逐鏈查官方（2026-12-27）：Solana Foundation Convertible 開放 rolling（建議 US$25,000 里程碑、申請包已備，待瀏覽器照貼送出）；Colosseum Eternal US$25k 開放但要帳號+4週sprint（待使用者決定）；Superteam 暫停。Polygon 無開放窗口（S2 已截止/S3 轉投資/2026 新制未徵案），Polymarket Builders 開放但台灣 close-only+看送單量，先不送。Arbitrum Foundation/DAO/Trailblazer 全 Inactive，Open House Online Buildathon 報名開放（2027-02、總池 US$100K、可 solo，報名包已備），ArbiFuel credits 等 paymaster 流程再申請。World Mini App/Community Grants 入口已改版 World One、疑似結束，World One 要美國工作授權+搬舊金山不符合，World Build 等下一梯；詢問信草稿已備待核准。Relay 無 grant（純 USDC bridge 分潤 0%、KYB+月量 US$10M 門檻），不為補助換橋。
- 已送六件不重複（Founders Fuel/CDP Paymaster/16VC/Sentient/AppWorks/Morpho key），皆審核中、無一核准到帳。
- 完整表+三份申請包：grants-multichain-2026-12-27.md。未送出新申請（表單需瀏覽器）、未花錢未簽名。下一步：瀏覽器送 Solana convertible、使用者報名 Open House、核准後寄 World 詢問信。

## 2026-12-27 Monad 第六軌上線（0.19.0，CDP 六鏈補滿）
- 使用者拍板「現在鋪 Monad」；歸因主戰場 Base（同日拍板，Builder Code bc_avoov9dz 只掛 Base）。
- 查證：CDP facilitator 支援 Monad eip155:143 exact；原生 Circle USDC 0x754704Bc059F8C67012fEd69BC8A327a5aafb603 鏈上驗（rpc1.monad.xyz）name=USDC（跟 World 一樣、非 USD Coin）/version=2/decimals=6；payTo 同 Base EVM 地址 0xc977…f8b，不用新錢包。Relay 支援 Monad（chain 143）。
- 實作：prediction 5 店 402 accepts 六軌同價（0.002/0.002/0.005/0.01/workflow 0.015），其他 24 店維持 Base；executePaid 驗 Monad terms、rail=monad；GMEMO 未在 Monad 發行；bridge 六鏈任兩鏈互轉（Relay 143、10bps 揭露），workflow funding/MCP/openapi/llms/status 同步六鏈。測試 test-monad-rail.mjs 全過（本機 bridge monad->base 100 到帳 99.870345、base->monad 99.869865、app fee 約 0.1）。
- 部署：D1 分段 staging:monad190 chunk0-4+final（使用者在場核准；status route 字串重複 monad/monad 修復後同流程重部署），put_success true、sha256 b3c0b37b…e650、secrets 5 個保留、staging 已清。
- 線上驗證：/api/status 0.19.0 rails base/solana/polygon/arbitrum/world/monad/bridge；prediction 402 六軌皆 2000、workflow 六軌皆 15000、builder-code bc_avoov9dz 在；Monad 假簽名 CDP 回 invalid_exact_evm_payload_signature 不結算（證明 facilitator 真驗 Monad）；bridge monad->base 100 USDC 到帳 99.87036、app fee 0.1 揭露；gas 免費 200、TG health 全 true、llms 含 Monad。
- 誠實狀態：Monad 首筆真結算尚未發生（等外部客，不自付）；GMEMO 只在 Base+Solana。太陽圖 roadmap-sun-2026-12-27.png 已更新六鏈版。下一步：拉客、兩週看各鏈首筆外部結算/workflow attach/bridge 真 app fee；PayAI 鏈（Avalanche/Sei/X Layer/SKALE/BNB）等真需求；GitHub push 待補（連同 Polygon/WLD-ARB 輪 worker.js/PROGRESS/SPEC/測試/太陽圖）。

## 2026-12-27 Solana Foundation 補助送出
- 使用者拍板現在送；Airtable 表單經 Google 登入＋手機驗證後送出成功（確認頁 Form submitted successfully，只送一次）。申請 US$25,000 三里程碑（8k/9k/8k）、convertible track 明寫於說明、類別 AI、誠實數字。狀態：已送達審核，非核准。其他鏈補助：Polygon/Arbitrum 無開放窗口、World 疑似結束、Arbitrum Open House 可報名，報告 grants-multichain-2026-12-27.md。歸因主戰場 Base（使用者拍板）。

## 2026-12-27 Prediction 監控出場支線 monitor（本機完成 0.20.0，部署 final 被拒未上線）
- 使用者拍板先只做監控出場支線（watchlist/momentum 折進一條龍）。本機實作 kind=prediction_monitor、US$0.005、六軌 pilot：免費 `/api/prediction/monitor/check?slug=|q=[&outcome=&entry_price=&position_usd=100|shares=&alert_move_pp=&take_profit_pct=&stop_loss_pct=&max_exit_slippage_bps=]`＋付費 `/full`；現價 vs 進場、未實現損益、異動品質（複用 move）、出場 bid book 自走（proceeds/avg exit/slippage/fillable）、verdict hold/trim/exit_thin/exit_move、next_action 導回 workflow 或橋（proceeds leg all-or-none、trim/exit 才推橋 10bps 揭露）；降級標 degraded_sections、entry 未給損益 unknown 不猜。llms/openapi Core 列支線、watchlist/momentum 描述標 legacy 指向 monitor（endpoint/價格不動）、MCP 新免費工具 groundmemo_prediction_monitor_check＋full kind（tools 35、shops 30）、well-known/root 同步。SPEC 已加段。
- 測試 test-prediction-monitor.mjs 全過（free 200 verdict exit_thin 實例、402 五 EVM 軌 5000 本機、Solana 軌待線上 feePayer、假簽名不結算、錯金額 402、404/400、workflow/prediction/watchlist 不受影響、MCP 35 工具）；test-prediction-workflow.mjs 全過。備份 .scratch/worker-0.19.0-backup.js。
- 部署：D1 分段 staging:monitor200 chunk0-4 已核准上傳成功，final 核准被使用者拒絕，未重試、未上線；線上仍 0.19.0。分段包在 .scratch/monitor200/（sha256 eb97d9fa…a73c），使用者點頭後只送 final 一張卡即可部署，再線上驗證六軌 402/free 200/假簽名。

## 2026-12-27 監控出場支線部署上線（0.20.0）
- 使用者核准送最後一張核准卡；部署前重組分段包驗 sha256 eb97d9fa…a73c 與紀錄一致、線上仍 0.19.0。final 部署核准通過，put_success true、secrets 5 個全保留、staging:monitor200 已清（D1 查 0 筆）。
- 線上驗證：/api/status 0.20.0/30 店/35 工具；monitor 免費 200（bitcoin 實例 verdict exit_thin）；monitor 付費未付 402 六軌皆 5000（Base/Solana/Polygon/Arbitrum/World/Monad）；假簽名 CDP 回 invalid_exact_evm_payload_signature 不結算未收費；workflow 402 六軌 15000、prediction 402 六軌 2000、watchlist 402 10000 皆未受影響。未花錢、未自付結算。
- 下一步：拉客看 monitor 支線與 workflow 回購，兩週看真數字；其餘支線（掃描/總覽/跟單/領獎）等監控有回音再折。

## 2026-12-27 Git 同步＋社群貼文包
- 使用者指示把至目前進度更新進 Git＋社群貼文進度。GitHub main 已推送 commit 2a0fa7192cf7f626e78e33712f8d63e951a91e97（worker.js/PROGRESS/SPEC/DECISIONS/grants-multichain-2026-12-27.md/outreach-log.md/五支測試 polygon/wld-arb/monad/monitor/bridge-flow），遠端 head 已驗證。binary 圖檔（太陽圖/支線圖）snapshot push 不支援，留在本機 groundmemo-build/。
- 社群貼文包 social-post-2026-12-27.md：X 英文日更文案（誠實數字、Solana 補助已送審非核准、#x402 #AIAgents @CoinbaseDev @baseposting）配六鏈太陽圖，待瀏覽器登入 @OpenBotHQ 送出；TG /announce 英文文案備好，待老闆本人下指令。

## 2026-12-27 前端門面更新到最新
- 使用者拍板修門面。docs/index.html（紫金設計不動、只改內容）：30 店/35 MCP 工具、prediction 核心六鏈（Base/Solana/Polygon/Arbitrum/World/Monad）、workflow US$0.015 一次呼叫、monitor 支線 US$0.005（新增第 30 張店卡）、bridge 六鏈 10bps 揭露、誠實數字 6 筆/0.012 USDC/5 人、Solana 補助已送審（非核准）、Base 主戰場歸因敘事。新增 Support 區塊（開源三 repo、Giveth 頁準備中不捏造連結、捐款不換任何回報）；GMEMO 空投區塊從首屏下移到誠實數字區並註明與捐款無關。meta/og/JSON-LD 同步。commit 95edffb65db8409616ed096b6c6a41ceaf53d5f7 已推送 main。

## 2026-12-27 Giveth 專案發布＋門面連結接上
- Giveth 專案已發布：https://giveth.io/project/groundmemo-open-checks-for-ai-agents （Active、捐款開啟、listing Not Reviewed）。文案走開源公共財角度，不提 GMEMO/空投/捐款回報。
- 前端 Support 區塊「準備中」換成 Giveth 真連結，README 加 Support 段。使用者指示今天先這樣、不追加，X 日更明日再發 Giveth 連結（GIVbacks 歸屬證明屆時一併）。

## 2026-12-27 存錢借錢多平台研究（使用者：不要只給一間，要很多間才有最優解）
- 逐家查官方：Morpho Actions referral_fee 最高 2%（卡 key 已申請）；LI.FI Earn+Composer integrator fee 自訂、一家通吃 Aave/Morpho/Euler/Fluid/Spark/Yearn 存款（Earn 要免費 Partner Portal key）；Aave 比價資料免 key、抽成走 vault yield share 合作；Compound/Euler/Fluid/Spark/Beefy 無整合商抽成、只進比價表靠 LI.FI 導流；Kamino referrer 欄位分潤未查到、marginfi 無抽成；Jupiter Lend Referral 最高抽收益 10%（Solana 唯一明確）；Yearn Partner 門檻 TVL $1M 起；vaults.fyi 付費不用；DefiLlama yields 免費比價底層（free host 標 deprecated 要備援）。
- 設計：存款檢查（多平台 APY/TVL/利用率/提領流動性排名+verdict+預填存款 next_action 抽成揭露，不只比 APY 最高）＋借款檢查（健康度/清算價）。順序：免費比價端點先上→LI.FI key→Morpho key→Jupiter→Yearn 等量。報告 lend-borrow-multiplatform-2026-12-27.md。未送申請、未花錢。

## 2026-12-27 Earn/存款比價支線 earn_compare（本機完成 0.21.0，待部署）
- 使用者拍板：做存款比價檢查＋申請 LI.FI key（不要只給一間、很多間才有最優解）。
- 實作 kind=earn_compare、US$0.01、六軌 pilot：免費 `/api/earn/compare/check?asset=USDC&amount_usd=10000&chain=base|solana|polygon|arbitrum|world|monad|all`＋付費 `/full`；DefiLlama yields 免費層白名單借貸平台（Aave/Morpho/Compound/Euler/Fluid/Spark/Yearn/Beefy/Kamino/Jupiter/Save/Dolomite/Neverland，TVL>=10萬，排除 RWA/DEX/CeDeFi 與已到期固定期限池），isolate 快取 10 分鐘；排名=風險調整穩態 APY（min(現值,30日均)扣 TVL/獎勵灌水/金額佔比/institutional-RWA/固定期限分），永遠不用抽成排名；利用率免費層沒有標 unknown。verdict compare_ok/caution_thin/no_clear_winner/no_pools_found，next_action 誠實標 LI.FI key 待申請 placeholder、不收不宣稱存款抽成（Base 導舊 earn unsigned plan）。舊 earn 店描述標 legacy 折進支線，endpoint/價格不動。llms/openapi Core、MCP groundmemo_earn_compare_check＋full kind（tools 36、shops 31）、well-known/root 同步。SPEC/DECISIONS 已同步。
- 測試 test-earn-compare.mjs 全過：Base 實例 verdict no_clear_winner（Fluid 4.61%/TVL 600萬 與 Yearn 5.01% 分數接近）、Solana Kamino 領先、402 五 EVM 軌本機皆 10000（Solana 軌待線上 feePayer）、假簽名不結算、workflow/monitor/legacy earn 不受影響、MCP 36 工具；test-prediction-workflow 全過，monitor 測試僅版本計數斷言過期。備份 .scratch/worker-0.20.0-backup.js。
- LI.FI key：Partner Portal https://portal.li.fi/ 需使用者本人註冊登入，申請包 lifi-key-application-2026-12-27.md（integrator=groundmemo、fee wallet=Base 收款地址、key 只進 Worker Secret LIFI_API_KEY 附定位步驟）。未送申請、未花錢。
- 下一步：D1 分段部署 0.21.0＋線上驗證六軌 402/free 200/假簽名；使用者申請 LI.FI key 後接 Earn+Composer 導流抽成（fee 10bps 揭露）。
- 部署完成 0.21.0（D1 分段、sha dfb0efd8、secrets 五個保留）：線上 /api/status 0.21.0/31 店/36 工具；免費比價 200（Base 15 池、verdict no_clear_winner、Fluid 4.61%/TVL 600萬 領先）；付費 402 六軌皆 10000（Base/Solana/Polygon/Arbitrum/World/Monad）；假簽名 402 拒絕不結算；workflow 15000、monitor 5000、legacy earn 10000 不受影響。

## 2026-12-27 LI.FI 存款導流抽成上線（0.22.2）＋免費額度修補
- 使用者拍板：多間比價給最優解、排名不因抽成排前面、我們接導流抽成。LI.FI key 已由使用者存入 Worker Secret LIFI_API_KEY（值不記錄、舊 key 已刪）。
- 官方文件確認（docs.li.fi monetizing-integration / Earn API guide / earn-openapi.yaml，2026-12-27 查）：Earn Data API earn.li.fi/v1/vaults（x-lifi-api-key 必帶、50 req/min/key、isComposerSupported 過濾）；Composer li.quest/v1/quote 以 vault 地址當 toToken 執行存款；fee 為 fromAmount 小數比例（0.001=10bps，與 bridge 一致）、integrator=groundmemo、EVM fee 由 FeeForwarder 在執行時直轉 Portal 設定之 fee wallet（Base 收款地址）；LI.FI 自有服務費另計、在 quote feeCosts 揭露。Vault 格式 protocol 為物件 {name,url}、analytics.tvl.usd 字串、apy.total 小數（0.22.1 修正匹配）。
- 實作：earn_compare 付費完整版加 deposit_route——只導排名第一平台（無對應 Composer vault 就誠實降級、不導去低名次收費平台）、wallet 參數同呼叫回未簽名存款交易（買家自簽、不保管）、沒 wallet 回 quote 模板、fee 10bps 全揭露（est 金額、收款地址、LI.FI 服務費在 fee_costs）；key 缺失/LI.FI 失敗/Solana（EVM-only）degraded 比價照常。免費版只給路由摘要＋抽成揭露。
- 免費額度修補（使用者提醒全程免費；盤點 Workers 17,271/日、D1 寫入 12,955 列/日第一先爆、CPU p99 12.1ms）：1) 漏斗/tracker 計數 isolate 聚合、滿 20 或 60 秒或 settled/credit 才一批次寫 D1（本機驗 25 次呼叫只 1 次 batch；isolate 死亡最多丟 <20 筆近似計數）；2) DefiLlama pools 加 Cache API 10 分鐘跨 isolate 快取；3) 免費預覽跳過 LI.FI Earn 發現（vault/quote 只在付費版）；4) bridge 免費報價 15 秒 isolate 短快取（命中看 isolate 重用，線上兩連打未命中不同 isolate，誠實記錄）。
- 測試：test-lifi-earn-route.mjs 全過（mock LI.FI+facilitator：fee/integrator/header、quote_ready 未簽名 tx、免費零 LI.FI 呼叫不洩漏 tx、降級、Solana 誠實、bad wallet 400）；test-earn-compare.mjs、test-bridge-flow.mjs 全過。
- 部署：D1 分段 staging:lifi220→221→222（使用者在場逐卡核准），final put_success、sha256 56ca97f7…0c61b、secrets 六個全保留（含 LIFI_API_KEY，只看名稱）、D1 綁定保留、staging 已清。
- 線上驗證：/api/status 0.22.2/31 店/36 工具；免費比價 200（Base 14 池、Fluid 領先 4.61%、route_available_in_full、fee 10bps/est US$10 揭露、免費不帶 vault）；0.22.1 時免費版曾實測 LI.FI vault 對到四鏈（Base Fluid 0xf42f…9169 APY 4.74%/TVL 590萬、Polygon Aave、Arbitrum Fluid、Monad Euler，證明 key 與匹配真通）；付費未付 402 六軌皆 10000；假簽名 402 不結算；bridge 100 USDC 報價到帳 99.849913、app fee 0.1。
- 誠實狀態：尚無 LI.FI 存款成交、抽成收入 0；付費版 quote_ready 線上未真付驗證（本機 mock 全過、vault 匹配線上實證、Composer quote 參數本機驗證），等第一位付費買家或之後代理自付 0.01 驗。下一步：使用者拍板接著做發幣＋智能合約檢查一條龍（launch_preflight、contract 做深、鑄造頁參數化、登記防假幣、影片推廣），prediction 仍主軸。

## 2026-12-27 發幣＋智能合約檢查一條龍上線（0.23.0）
- 使用者拍板：LI.FI 做完接著做發幣＋合約檢查一條龍，prediction 仍主軸、發幣第二入口。
- 新店 launch_preflight US$0.01 六軌（shops 32、mcp_tools 37）：免費預覽本地規則＋已知符號表＋登記撞名（不打重 API），verdict＋分數＋前三紅旗＋next_actions（/launch 預填、grant、登記、contract）；付費加 DexScreener 即時撞名（快取 10 分鐘）、成本估算（Base 311,805 gas 實測基準＋L1 fee 揭露、Solana 約 0.0132 SOL）、修正參數包＋未簽名 createB20 模板。B20 編碼器與 GMEMO 發行 calldata 逐位元組相同、通用參數模擬成功、getB20Address 對上（test-launch-onestop.mjs 全過）。
- contract 做深同店同價：B20 偵測（未驗證源不扣分）、角色持有者（owner/admin/holder × 六角色，&holder= 可指定）、GoPlus honeypot/tax/hidden_owner 旗標、official_registry；Sourcify/GoPlus 快取 10 分鐘、失敗降級標未知。免費摘要欄位只增不減，power_inventory 完整清單只在付費版。線上 GMEMO contract：is_b20 true、score 15（full_power_single_wallet 提醒）。
- 通用鑄造頁 /launch 上線（英文、預填參數、Connect to Base smartWalletOnly＋EIP-6963、診斷欄、帳戶=admin＋模擬成功才開放簽、本人一次確認、成功一鍵登記）；舊 GMEMO 專用頁不動。Solana 通用鑄造頁未做，頁面給 checklist 引導不假裝。
- 登記防假幣 /api/launch/registry 上線：registrant 鏈上驗證（Base admin/owner＋symbol 一致、Solana mint authority）才標 verified_admin_role，self_declared 不冒充、未驗證不能覆蓋已驗證；memo/contract 附 official_registry、同 symbol 不同地址標 possible_impersonator。GMEMO Base＋Solana 官方登記已寫入生產並驗證 verified（Solana 第一次 RPC 抖動 self_declared、重送即 verified）。
- 部署：D1 分段 staging:launch230 chunk0-5＋final（使用者逐卡核准），put_success true、sha256 77fd56a6…fe0f、secrets 六個全保留、staging 已清。線上驗證：/api/status 0.23.0/32 店/37 工具；preflight 免費 200（EXTK fix_before_launch 30）、付費 402 六軌皆 10000、假簽名 CDP 拒絕不結算；contract 免費 200/付費 402 10000；/launch 200；llms 含 launch；workflow 402 六軌 15000 不受影響。未自付結算、未花錢。
- 誠實狀態：尚無真人開發者使用發幣一條龍、無新收入；付費完整版線上未真付驗證（本機假簽名＋免費/402 驗證，參數包編碼逐位元組驗證）。下一步：影片推廣、兩週看發幣檢查首用＋存款導流首筆＋workflow 回購三數字。

## 2026-12-27 空投批次發放頁掛上 worker
- 更新版空投批次 4 位真付費客人（Base 3 位＋Solana 首位，各 88,888 GMEMO＋20 次額度已寫入 D1 驗證 remaining=20，名單餘額 0 未領過，Base 三筆模擬成功）發放頁掛進 worker：/airdrop-batch-base（Connect to Base 一次確認批量送 3 筆 transferWithMemo）與 /airdrop-batch-solana（Base App 連接一次確認，ATA 租金約 0.00075 SOL 使用者出），皆 noindex。部署 D1 分段 staging:airdropbatch1227 chunk0-5+final（使用者逐卡核准），sha256 6c80c985…ee4b、secrets 六個全保留、D1 綁定完好。線上驗證兩頁 200 且與本機檔逐字相同、名單正確、/api/status 0.23.0/32 店/37 工具、/launch 200。尚未送幣，等使用者各按一次確認；送出驗證後才發 X 公告。

## 2026-12-27 空投批次 Base 已送出驗證＋Solana 頁面修復
- Base 三位已由使用者確認送出，tx 0x01903ca04ac2cc4d3946f4b4167de20feaca669b9775906f5368c38e62fe0ad6：BaseScan Status Success、3 筆 token transfers；gmemo/check 實查 0x8ec9…9d15／0x73cc…1ea4／0x7722…5e4a 各餘額 88,888 GMEMO、免費額度 remaining 20；管理員餘額 99,466,672（與預估一致）。
- Solana 一位第一次被頁面擋下未送出（錢包改了交易內容）：原因是頁面逐位元組比對，Coinbase Wallet 簽名時加 ComputeBudget 指令就誤擋。已改內容驗證 verifySignedAirdropTx：只允許 ComputeBudget limit/price 額外指令，其餘必須恰為建 ATA idempotent＋transferChecked 88,888（正確 mint/收款 ATA/金額）＋memo，fee payer=使用者錢包，任何其他指令（SOL/代幣轉帳等）擋下；支援 legacy 與 v0（查表交易擋下）。本機模擬測試 8 項全過（原版/compute budget/v0 接受，改金額/多轉 SOL/錯收款/缺 memo 擋下）。
- 部署 D1 分段 staging:solfix1227 chunk0-5＋final（使用者逐卡核准），sha256 ff1e2ddf…7345、put_success true、secrets 六個全保留、staging 已清。線上 /airdrop-batch-solana 200 且與本機檔逐字相同、含修復；/api/status 0.23.0/32 店/37 工具；Solana 收款人仍未領、額度 remaining 20。等使用者重新開頁按一次確認，代理未代送。
- X 公告草稿已備（airdrop-batch-2026-12-27/x-announce-draft.md），Solana 送出驗證後才發，或使用者說先發 Base 版。

## 2026-12-27 空投批次 Solana 已送出驗證（批次完成）
- Solana 一位已由使用者確認送出，tx 3TUK8uyD2MUxfyHG7BEbs36gB9YW6c7T7JwdqvLegBw6futTAUnBPqVDzMr2qaqR2SwoYiKWwGD5btKUZPvD3iRX：RPC confirmed、err=null；收款人 u1Rp…FSnsL ATA 7N75vaLmfYkvvefXb2cAPg17wYbQdP9KDVZutoTyBKsd 餘額 88,888 GMEMO、mint 7CKWFKcYvmT7iLNp5H8NRSQaXo2gbV67UpVQgSvsvznN 正確；memo 指令 GMEMO:prediction-flow+refer30 在交易內；使用者錢包剩 4,911,112 GMEMO、0.102090275 SOL（ATA 租金 0.000754475＋fee 0.000007 SOL）。
- 批次 4 位全數完成：Base 3 位＋Solana 1 位各 88,888 GMEMO＋20 次免費額度。X 公告完整版待發（文圖、不用影片，超字拆串文）。

## 2026-12-27 目錄曝光補送（免費）
- 實查：402index 公開 21 間（新店未進）、x402-trust 舊 29 間全在（新店未進）、x402dash 16 間（含 workflow）、PayAPI 0、Agent402 toolCount 95。
- 已送：x402dash 補 earn_compare/launch_preflight/monitor 三間，皆 201 verified registered；402index 補同三間，皆 201 pending review。
- x402-trust /submit 三間逾時、搜尋未出現，狀態未確認，不宣稱已送。
- PayAPI（需 contact email 給第三方）與 MCP 新目錄表單（MCP Market/mcp.directory/PickAPlugin 等）本輪未送：核准逾時＋多需瀏覽器/登入，待在場處理。

## 2026-12-27 PayAPI 送件（核准逾時，未執行）
- 使用者核准 PayAPI Market 用 lovekey 信箱當 contact email。備好 13 條 urls 批次（前 10 間＋earn_compare/launch_preflight/monitor，誠實數字 32 店/37 工具/六鏈/9 筆 0.018）POST /api/agent/submit-listing，腳本 .scratch/payapi-submit.mjs。
- 核准卡逾時未點，請求未執行、未送出，不自行重試。使用者在場時重跑同一腳本即可。

## 2026-12-27 空投雷達 airdrop_check（本機完成 0.24.0，待部署）
- 使用者看到撸毛助手類工具說我們也可做、自己用得到。定位空投機會檢查：不代領不碰私鑰不保證收益不刷量，排名不看抽成。
- 資料源實查：DefiLlama 無專用 airdrop API，protocols 免費層無幣協議作候選（Base 篩選 42 家符合）；airdrops.io RSS 200 有指南；公開 RPC 六鏈活動（Polygon 官方 RPC 需 key 改 publicnode）。資格/到期無公開來源誠實 unknown/null。
- 實作 kind=airdrop_check US$0.01 六軌（shops 33/tools 38）＋/airdrop-radar 雙語頁（篩選＋本地記帳）。test-airdrop-radar.mjs 全過（free 200、402 五 EVM 軌 10000 本機、Solana 軌待線上 feePayer、假簽名不結算、MCP 38、earn_compare 回歸）。備份 .scratch/worker-0.23.0-backup.js。
- 部署完成 0.24.0（D1 分段 staging:airdrop240 chunk0-5＋final，使用者逐卡核准，sha256 d8daaac6…9b30、put_success true、secrets 六個全保留、staging 已清）：線上 /api/status 0.24.0/33 店/38 工具；免費掃描 200（Base 42 家符合、前五 CIAN Yield Layer 等、sources 雙 ok）；付費未付 402 六軌皆 10000；假簽名 402 不結算；/airdrop-radar 200；llms 含雷達；workflow 免費 200 回歸正常。未自付結算、未花錢。
- 誠實狀態：尚無人付費使用 airdrop_check；付費完整版（錢包活動配對/記帳 ROI）線上未真付驗證（本機免費/402/假簽名驗證）；候選品質取決於 DefiLlama 無幣清單（多為 yield/dex 協議），資格與到期日無公開來源、誠實標 unknown/null，不宣稱能查可領金額。

## 2026-12-27 Base GMEMO metadata 修復一鍵頁（0.24.1）
- 使用者發現 Base 代幣圖片/說明都沒有。鏈上實查 contractURI() 為空字串；updateContractURI(string) 從管理員模擬成功、陌生地址 revert 缺 METADATA_ROLE，編碼驗證正確。
- metadata JSON 推上 GitHub Pages（commit a2d9f1e65b4c2b7abee34c7d5f7c674b26230b7b）：https://lovekry19950411-wu.github.io/groundmemo/gmemo-base-metadata.json 實查 200，logo-1024.png 200。
- 一鍵頁 /gmemo-metadata 上線（照 grant 配方 Connect to Base smartWalletOnly＋EIP-6963 備援＋診斷欄＋帳戶必須管理員＋已寫過就擋＋模擬成功才開放＋一次確認），源檔 gmemo-metadata-page.html。空投雷達 0.24.0 先部署落地後才接本頁，無衝突。
- 部署 D1 分段 staging:gmemo241 chunk0-5＋final（使用者逐卡核准），sha256 af204599…2ce4b4、put_success true、secrets 六個全保留、D1 綁定保留、staging 已清。線上驗證：/api/status 0.24.1/33 店/38 工具；/gmemo-metadata 200 且與本機檔逐字相同；/airdrop-radar 200 不受影響。
- 尚未簽名：等使用者開頁連錢包按一次確認，寫完錢包/瀏覽器需重新抓 metadata 才顯示圖片，代理未代簽。

## 2026-12-27 單一窗口四路口整合（本機完成 0.24.2，部署被並行覆蓋待重部署）
- 使用者問空投雷達/發幣/賣幣同一窗口放哪讓開發者用戶更好看到、不花錢。門面 docs/index.html 加 #gateways 四路口區塊（prediction workflow/存款比價/發幣+合約/空投雷達，一眼連結 /airdrop-radar、/launch、earn_compare、workflow），數字更新 33 店/38 工具/誠實 9 筆 0.018/7 人；README 加四路口表與雷達連結、誠實狀態更新。
- worker 互導：airdrop next_actions 加 launch/contract（contract 原有），launch next_actions 加 airdrop_radar，gmemo/check 雙鏈 how_to_use 加 airdrop_radar；well-known 補 airdrop/earn_compare/launch resources+endpoints（root/llms/openapi 原已有 airdrop）。版本 0.24.2（含並行 metadata 頁 /gmemo-metadata）。
- 部署：D1 分段 staging:gateway242 首次部署成功（sha e168c1af、secrets 六個保留），但隨即被並行 metadata 輪 0.24.1 部署覆蓋（線上現 0.24.1/33/38，metadata 頁 200，互導部分不在線上）；重部署時 chunk3 核准逾時未執行，待使用者在場核准重跑 chunk3+final。
- 目錄：airdrop_check 補送 x402dash 201 verified registered（19→20 間）、402index 201 pending review。
- 文案備好未發：gateway-announce-copy-2026-12-27.md（TG /announce 英文、X 日更串文+圖建議），等使用者點頭。

## 2026-12-28 ARD 代理發現清單上線（0.24.3）
- /.well-known/ai-catalog.json 與 /.well-known/ard.json 雙路徑公開，13 entries（MCP 入口＋12 核心店），每項 representativeQueries。部署 D1 分段 staging:ard243 chunk0-5＋final（final 版本檢查誤寫 0.24.2 已修正 0.24.3 重跑），sha256 90ef75e5…d030、put_success true、secrets 六個全保留。
- 公開驗證：兩路徑 200、content-type 正確（ai-catalog+json / ard+json）、13 entries；/api/status 0.24.3/33 店/38 工具；workflow 免費 200 回歸。不宣稱已被登錄收錄或帶來流量。

## 2026-12-28 空投表單加速（0.24.4）
- /airdrop 簡化到最少必要欄位：信箱/X/錢包/身分/轉發證明/同意（移除 endpoint/referrer/updates 選填，後端仍相容舊欄位）；表單加三級金額 developer 88,888 / agent user 28,888 / community 8,888（標題列＋身分選項），與門面一致，門面 claim 連結實查可達表單。
- 部署 D1 分段 staging:airdrop244 chunk0-5＋final（使用者逐卡核准，sha256 d7a83e32…6e2d、secrets 六個保留、含 0.24.3 ARD 清單 ai-catalog 200）。線上 0.24.4、表單 200 三級金額各 2 處、prediction 免費回歸 200。
- 申請人數實查 D1 airdrop_entries = 0。測試送出用 honeypot 標記（不入庫）＋壞輸入 400 驗證，未混入正式名單。
- 第一則每週 X 公告草稿備好等核准未發；每週一中午備草稿排程 airdrop-weekly-announce-draft 已建。

## 2026-12-28 gas/weather 判斷升級＋新客人空投頁（0.24.6）
- 新客人 0xeda6…d776 連買 prediction/gas/weather 各 0.002（gas/weather 首次外部付費），累計外部 12 筆 0.024 USDC；gas/weather 從凍結升回保留。
- gas 加 send_now verdict（send_now_cheap/ok_but_elevated/wait_if_not_urgent）＋等一等預估省多少（近 20 區塊最低 base fee 情境、明示非預測），next_actions 串 bridge/earn_compare/simulate；weather 加極端天氣旗標＋prediction 天氣市場提示，next_actions 串 prediction/workflow；prediction next_actions 補 workflow/monitor/gas/weather 互導。同價 0.002。
- 新客人空投發放頁 /airdrop-batch-20261228（88,888 GMEMO＋20 次額度已寫 D1 驗證 eligible，Connect to Base 一次確認、防重送、模擬成功才開放），等使用者按一次確認送出，未送幣。
- 部署合併版 0.24.6（D1 分段 staging:airdropbatch1228 chunk0/3/4/5+final 補跑，使用者在場逐卡核准，sha256 b0de316f…63c9、put_success true、secrets 六個全保留、D1 綁定保留；gw245 final 不可再跑會倒退）。線上驗證：/api/status 0.24.6/33 店/38 工具；gas 免費 200 send_now_cheap、weather 免費 200 extreme_flags+prediction_market_hint；雙店付費未付 402 皆 2000；空投頁 200；prediction 免費 200 回歸；ai-catalog 200。

## 2026-12-28 門面 hero 換動態檢查層（GitHub Pages）
- 使用者核准：動態原型嵌進正式門面。docs/dynamic-hero.html（立體 Logo 光球＋射線、漸進開機約 5.4 秒、hover 只亮相關路由、點卡片免費預覽抽屜標 EXAMPLE、定價單一資料源 PRICING、bridge/deposit route 10 bps 與固定價 chip 分開）以 iframe 嵌在 index 導覽下方當 hero，原 hero/sandbox/#gateways/pipeline/33 店/integrate/support 內容全保留在下方。
- 誠實數字更新：12 筆外部付款／8 位付款者／0.024 USDC（meta/og/twitter/JSON-LD 同步），gateways 版本標 v0.24.6。舊 index 備份 .scratch/index-backup-2026-12-28.html（與推送前線上 sha256 一致）。
- commit 6462f5efa57f79e20084bee0e8986d0369bf0d16，Pages 已上線驗證：index 含 dynamic-hero、dynamic-hero.html 200 含定價資料源。未動 worker/後端、未花錢。

## 2026-12-28 /api/status 對齊修正（0.24.7）
- external_revenue 更新 12 筆／0.024 USDC／8 位付款者（與門面一致）；Solana note 改首筆外部結算已於 2026-12-27 發生；grants_waiting 補 Solana Foundation；updated 2026-12-28。
- 部署 D1 分段 staging:status247 chunk0-5＋final（使用者在場逐卡核准，sha256 f4cbd044…c125、put_success true、secrets 六個全保留、staging 已清）。線上 /api/status 實查 0.24.7 三處全對上。

## 2026-12-29 prediction 各店主推 workflow/monitor（本機完成 0.24.8，部署 final 核准逾時未上線）
- 線上實查 0.24.7 缺口：odds next_actions workflow 第 8 位/monitor 第 9 位（前三市場 move/liquidity 重複排前面）；move/liquidity/size workflow 第 5 位/monitor 第 6 位，why 只寫 All four steps、沒寫省 US$0.004/省 3 次往返；workflow 店完全沒提 monitor（monitor 出現 0 次）；size 店 next_actions 的 slug 是空的（slug=，帶 slug 參數也被忽略）。
- 本機修好 0.24.8（備份 .scratch/worker-0.24.7-backup.js）：odds/move/liquidity/size 的 next_actions 改 workflow US$0.015 第一位（recommended/rank 1、separate_steps_total 0.019、saves_usd 0.004、calls_saved 3）、monitor US$0.005 第二位（already_holding），單步店標 Single step only 排後面；odds 用第一名市場 slug 預填；size 接受 slug/q 並帶進 next_actions、無 slug 時用 q=bitcoin 不再給空 slug；workflow 加 next_actions（verdict next_action＋monitor）、quote.monitor_branch 與 note 主推 monitor；monitor 加 next_actions（workflow＋monitor recheck）、workflow why 補省錢賣點；prediction_flow 加 workflow_package/monitor_branch（各店免費預覽都看得到）；降級/查無的免費預覽也帶 next_actions。不改價格/host/payTo、不開新店。
- 本機測試：自寫 /tmp/test-pred-promo.mjs 全過（六店免費 200 排序正確、402 金額 2000/2000/5000/10000/15000/5000 不變、status 0.24.8/33 店/38 工具）；test-prediction-workflow.mjs 全過；test-prediction-monitor.mjs 僅 2 個舊版本計數斷言過期（寫死 0.20.0/30 店/35 工具，非本次造成）其餘全過。未自付結算、未花錢。
- 部署：D1 分段 staging:predpromo248 chunk0-5 已核准上傳成功，final 核准卡逾時未執行（approval_expired、未重試）；線上實查仍 0.24.7/33/38。分段包 .scratch/predpromo248/（sha256 641da1a1…df40），使用者在場時只送 final 一張卡即可部署，再線上驗證六店免費排序/402 同價/workflow 200，之後才更新本段為已上線並 Git 同步（main 只放已驗證版，故本次未推 Git）。

## 2026-12-29 0.24.8 上線＋互導信第二批寄出
- 使用者在場重跳 final 核准卡部署成功（sha256 641da1a1…df40、secrets 六個保留）。線上驗證：/api/status 0.24.8/33 店/38 工具；odds/move/liquidity/size 免費 next_actions 第一 workflow、第二 monitor；workflow 免費 200；odds 付費未付 402。
- 互導信第二批已寄：Glyphcall support@glyphcall.com、XSI-AI bilal@xsi-ai.com（使用者核准照寄）；WalletLens 無公開 email 未寄。等回覆，兩週無效不追纏。

## 2026-12-30 0.24.9 上線（A 方案：Relay v3-only＋Honeypot 多來源＋數字對齊）
- 使用者在場選 A 方案，D1 分段 p0249a chunk0-5＋final 共 7 張核准卡全通過，sha256 865997fc…bb1c、put_success true、secrets 六個全保留。
- 內容：bridge 只打 Relay /quote/v3（移除 v2 fallback，舊版 2027-02-23 退役）；contract 店加 Honeypot.is 交叉驗證；external_revenue 對齊 14 筆／0.028 USDC／9 人、updated 2026-12-29。
- 線上驗證：/api/status 0.24.9/33 店/38 工具、external_revenue 14/0.028/9；contract 免費版（Base USDC）honeypot_cross_check 非空、sources.honeypot_is=ok；bridge Base→Solana 100 USDC 到帳 99.849875、relay_v3_breakdown 與 relay_service 費用非 null（relay_gas 仍 null，v3 不拆 gas）、GroundMemo 10bps=0.1 揭露在；workflow 免費 200、未付 402 六軌皆 15000。
- 清單：open-x402-bazaar 送件回 422「manifest is missing x402Version」（/.well-known/x402 只有 version:1），未收錄；修法是 manifest 加 x402Version 欄位後重送，需再跑一輪部署，未擅自執行。awesome-x402 PR 待瀏覽器 compare 送出（PAT 403 已知），未送。

## 2026-12-30 0.24.10 上線（Relay claim/v2 領取＋manifest x402Version＋新收入數字）
- 使用者在場選把 manifest 修復併進 Relay 包一次部署，D1 分段 p02410b chunk0-5＋final 共 7 張核准卡全通過，sha256 c861f64b…f635、put_success true、secrets 六個全保留、D1/KV 綁定保留。
- 部署前重查發現新外部付款：2026-12-29 晚新付款者買 portfolio/momentum/seller/briefing 各 0.01＋prediction 0.002（CDP Bazaar calls/uniquePayers 與漏斗 settled 交叉確認），external_revenue 更新 19 筆／0.07 USDC／10 人、updated 2026-12-30，未用舊數字部署。
- 內容：新增 Relay app-fee 領取 claim/v2（GET /api/bridge/app-fees/balance、POST .../claim/stage 零餘額 409 不要求簽名、/relay-claim 本人確認頁，不代簽不保管，v1 2027-01-13 退役不呼叫）；/.well-known/x402 加 x402Version:2（保留 version:1 相容）。
- 線上驗證：/api/status 0.24.10/33 店/38 工具/19/0.07/10；manifest 含 x402Version:2；balance 200 餘額 0；stage 409 no_balance；/relay-claim 200；bridge Base→Solana 100 到帳 99.849897、GroundMemo 10bps=0.1 揭露；workflow 免費 200、未付 402 六軌皆 15000。未自付。
- open-x402-bazaar 重送仍 422，新原因「no paid resources found (expected an accepts[] with scheme/network/payTo)」：manifest resources 是 URL 字串、endpoints 無 accepts[]，未收錄。下一步需把 resources 改成帶 accepts 的物件再部署一輪，或另備靜態 manifest，未擅自再跑卡。

## 2026-12-30 0.24.11 上線（manifest resources accepts[]，open-x402-bazaar 第二關）
- 使用者在場選修第二關再連點部署。/.well-known/x402 resources 由 URL 字串改為物件（url/resource/method/mimeType/description/accepts[]），accepts 鏡射線上 402：每店 Base 軌、pilot 店六軌（Base/Solana/Polygon/Arbitrum/World/Monad，同價，Solana feePayer 於 402 時由 facilitator 發給故 manifest 不宣告）；endpoints 付費項同步加 url+accepts。保留 x402Version:2 與 version:1 等既有欄位相容其他目錄。版本 0.24.11，數字維持 19 筆／0.07 USDC／10 人。
- 本機驗證：manifest 34 resources 全帶 accepts（bad=0）、workflow 六軌皆 15000、付費 endpoints 33 項全帶 accepts、語法通過。
- 部署 D1 分段 staging:p02411 chunk0-5＋final（使用者逐卡核准；final 首跑版本檢查字串誤寫 0.24.10 擋下、修正後重跑 final 成功），sha256 955bd2bd…e494、put_success true、secrets 六個全保留。
- 線上驗證：/api/status 0.24.11/33 店/38 工具/19/0.07/10；manifest resources 34 bad=0、workflow accepts 六軌 15000 與線上 402 一致；workflow 免費 200、未付 402 六軌 15000；bridge Base→Solana 100 到帳 99.849855、10bps 揭露在；relay balance 200 餘額 0。未自付。
- open-x402-bazaar 重送：POST /submit 回 HTTP 500「error code: 1101」（對方 Worker 例外），隔 5 秒重試一次相同，未收錄、未再硬送。manifest 已符合其公開文件格式（x402Version＋resources url/accepts scheme/network/payTo），疑對方送件端問題或解析我方 manifest 時例外；之後可隔日重送或向對方回報，不要為此再跑部署卡。

## 2026-12-30 免費嵌入（不部署）
- 三個嵌入 repo（prediction-skill/agentkit-provider/prediction-starter）實查公開，
  README 補 workflow US$0.015 主推＋六鏈＋20筆/0.072/10人並已推 GitHub；
  新建公開 repo groundmemo-framework-examples（LangChain/CrewAI 範例，免費預覽
  與未付 402 報價實測通）。npm：provider pack 就緒、registry 404 未發布，
  卡 npm 登入（本人帳號），未發布。
- open-x402-bazaar 隔日重送 POST /submit 仍 HTTP 500 error 1101，未收錄不硬送；
  x402-trust total 31（舊 29 店＋2 範例地址），新店 workflow/monitor/
  earn_compare/launch_preflight/airdrop_check 未見；402index 公開仍 21 間
  （pending 未轉公開）；PayAPI 公開搜尋 count 0，未重複送。
- 互導第三批草稿 mutual-referral-batch3-2026-12-30.md（4 家公開 email），未寄。
  詳見 free-embed-2026-12-30.md。未部署 worker。

## 2026-12-30 嵌入地圖 P0 不需部署項（未部署 worker）
- agentic.market 實查已收錄（search API 回 1 service、20 endpoints、六鏈、enriched=false）；AgenticRouter 已收 29 endpoints 全 usable/callable/alive、7 間 verified。兩邊新店 workflow/monitor/earn_compare/launch_preflight/airdrop_check 均未見——公開目錄沒新店，需 CDP 結算觸發索引（未做）。
- SKILL.md 新版寫好在本機鏡像（workflow 主推 0.015、六鏈、20/0.072/10 註明 status 19、免費→付費指令）；推 GitHub 核准卡逾時未執行、遠端仍舊版，需在場核准重送。skills.sh npx skills add 觸發安裝成功（舊版內容，上榜未驗證）。agentskill.sh 需瀏覽器貼 repo 未送；ClawHub 需本人 login 未發布（步驟已記）。
- Vercel AI SDK registry PR 草稿備好（vercel-ai-sdk-registry-pr-draft-2026-12-30.md）：卡 npm 未發布、無 tool() 包裝測試、無整合指南專頁。詳見 embed-p0-2026-12-30.md。

## 2026-12-30 P0＋漏斗 A/B 併版 0.24.13（本機完成，未部署）
- 背景：P0 四件（memo 降 US$0.01、loyalty upgrade_next、bridge 情境導流、高價店補目錄）原做成本機 0.24.12、chunk1 核准卡逾時未部署，線上仍 0.24.11/19 筆。為免使用者連點兩輪核准卡，把 discovery-audit-2026-12-30 的 A 文案批＋B 漏斗批安全項併進同一包，版本遞增 0.24.13（sha256 7174b14c…327e，備份 .scratch/worker-0.24.12-backup.js，新包 .scratch/p02413/ chunk0-5+final 共 7 張卡，與原 P0 同張數）。
- 併入 A（#2 價格四面補齊、#4 MCP instructions、#5 tools 核心前移、#10 well-known 頂層描述+resources 核心前移、#12 paid_memo_info enum/kind 別名/workflow、#13 bridge 六鏈描述、#15 llms 開頭價格/paid 標題六鏈/29→33、#16 OpenAPI 開頭、#17 ARD agent/長尾 queries、#19 404 core-first）；順手修 P0 漏改：well-known/OpenAPI memo 價 0.05→0.01、TG 29 店/31 工具→33/38、門面 meta/body 數字 12/0.024/8 與 6/0.012/5→20/0.072/10、價格帶 $0.002–0.03、門面靜態 llms/openapi 用新 worker 重產同步（本機，未推 GitHub Pages）。
- 併入 B（#1 workflow 免費 next_actions[0]=buy_workflow_full US$0.015、#3 核心/入口店 paid_unlocks 改 only-in-full＋full_adds_only 欄位、#6 prediction 單步 next_actions 收斂 3 條且 primary endpoint 指 paid full、只有 rank1 recommended、#7 0.01 錢包店補 bundle 入口＋launch/airdrop 賣自己 full、gas 補 workflow 入口、#8 MCP 錯誤帶 guidance/unknown tool 列工具、#9 參數描述/範例補齊裸參數 61→0、#14 402 tags 按店生成＋workflow/odds/monitor/earn output example 補 full-only 欄位形狀）。
- 留待下一輪：#11/#20 loyalty credits 定價/eligible/repeat 提示（動帳本邏輯，與 P0 loyalty 同批評估，避免併版時改結算面）；#18 Cloudflare UA 放行（CF 設定需核准，非 worker 部署）；workflow 免費精確值降區間（產品決策待使用者拍板）；llms 全文大瘦身與 legacy 店 unlocks 全面改寫（面大、收益低，先不混版）；#9 單一資料源生成 schema（本次以參數文件補齊達成發現面效果，不重構生成器）。
- 本機驗證：node --check 通過；自寫 harness 全 PASS（status 0.24.13/33/38/20/0.072/10、workflow 免費 next_actions[0] buy full、odds/move next_actions 3 條、402 金額 workflow 15000/monitor 5000/earn 10000/memo 10000/gas 2000 不變且 tags 正確、well-known 34 resources 核心前移 accepts 全帶、llms/OpenAPI/ARD/404、MCP initialize/tools 順序/paid_memo_info kind+chain 別名/錯誤 guidance）；guardrail/launch/airdrop/gas/weather 免費路徑實測 next_actions 正確（portfolio 本機 RPC 出口限制 502，bundle 注入以 guardrail 同路徑驗證）；既有 test-prediction-workflow 全過（1 條舊文案斷言已更新）、test-prediction-monitor 僅剩已更新的過期計數斷言（33/38）。
- 未觸發核准卡、未部署、未自付、未寄信發文、未動 secret；線上實查仍 0.24.11 未動。下一步：使用者在場連點 .scratch/p02413/ chunk0-5+final 共 7 張卡部署，部署後線上驗證 status/workflow next_actions/402，再代理自付 5 筆補目錄（自付非收入）並推門面/Git 同步。注意原 p02412 final 檢查寫死舊數字 19/0.07 本會擋下部署，p02413 final 已改 20/0.072/10 並加 funnel 檢查字串。

## 2026-12-30 0.24.13 上線（P0＋漏斗修復併包部署＋高價店補目錄）
- 使用者在場連點 7 張卡，D1 分段 p02413 chunk0-5＋final 全通過，sha256 7174b14c…327e、put_success true、secrets 六個全保留。部署前 final 版本檢查字串誤寫 0.24.12 已修正為 0.24.13 再執行。
- 線上驗證：/api/status 0.24.13/33 店/38 工具/20 筆/0.072/10 人；memo 402 金額 10000（US$0.01）；workflow 免費 next_actions[0]=buy_workflow_full US$0.015；gas/weather bridge next_actions 揭露 10bps。
- 代理錢包自付 5 筆共 0.05 USDC（workflow 0.015/monitor 0.005/earn_compare 0.01/launch_preflight 0.01/airdrop_check 0.01，Base 軌，錢回收款錢包、自付不是收入），5 筆結算成功且付費回應 loyalty upgrade_next 在。
- 目錄：CDP Bazaar merchant total 34，五間高價店全收錄；PayAI 仍 total 29、五間未見（CDP 結算未同步 PayAI，待複查，不宣稱 PayAI 已收）。

## 2026-12-31 免費任務組 D（補助/定價/分潤評估，未部署）
- NLnet 本輪不寫：台灣不在 Horizon Europe 合格名單、solo 0% 不符 European dimension 60% 門檻，且 GenAI 政策禁 AI 寫提案/產出受補助 code 文件，與 AI 代理執行模式衝突。截止 2027-01-03 12:00 CET。
- 定價校準：workflow US$0.015 維持不改（真結算賣家典型價 $0.01、中間帶 $0.002–0.02；workflow 尚無購買先修導流）。
- MoneyTools 已免費加入（ref mt-db3x7s，收款地址登記，餘額 0；夥伴金鑰存 hidden 檔不入 repo）：20%/12 個月、hold 14/30 天、≥5 USDC 人工核准出款、尚無夥伴收到出款，推廣須揭露付費關係。
- Inferaft 免費每日 tokens 官方已於 2026-12-30 結束，未登入未付費。詳見 free-tasks-D-grants-pricing-referral-2026-12-31.md。

## 2026-12-31 DApp 功能嵌入正式門面並上線
- 使用者核准執行：保留動態 hero＋四路口原樣子，只嵌入功能（原型 dapp-embed-prototype）。門面 header 加 Connect to Base、#gateways 四卡各加站內免費預覽按鈕、新增 #dapp 面板（四路口預覽＋貼公開地址查 GMEMO＋Connect 只讀）。
- Connect：Coinbase Wallet SDK smartWalletOnly＋injected fallback，只 eth_requestAccounts 讀公開地址後 GET /api/gmemo/check?address=；不簽名、不送交易、不碰私鑰（頁面無 personal_sign/eth_sendTransaction）。真錢包 Connect 未實測（需使用者手機 Base App），貼地址唯讀已實測。
- 順手對齊：四路口小字 v0.24.6→v0.24.13、統計 12/0.024/8 與 6/0.012/5→20 筆/0.072 USDC/10 人（本機 0.24.13 包已改、這次一併推上 Pages）。
- 推 GitHub Pages commit 3a08b33（只推 docs/index.html，中文白話訊息）；線上驗證：門面 200（122,752B、Connect×3、v0.24.13、20 筆數字、data-gw-run×8、動態 hero 保留），四路口免費預覽（prediction workflow/earn compare/launch preflight/airdrop）＋gmemo/check 皆 200，worker CORS *。未宣稱 MiniApp 上線；下一步同一套包 TG MiniApp 殼。

## 2026-12-31 0.24.14 上線（重複付款防護硬化＋外部收入 27 筆）
- 部署前補查 tx 店疑筆定版：12/30 12:40:53 台北回購客 0xeda6…d776 付 tx 店 US$0.01，鏈上 tx 0xa004692a6d647563bcf8774f85dcce2b1f33829f4c8844f1fdc43f9c95469551（Base USDC Transfer 全量查收款地址確認，CDP Bazaar lastCalledAt 04:40Z 對上）。同日該客另 6 筆：16:20 watchlist 0.01、17:11 rewards 0.01、17:50 allowance 0.01、20:10 prediction_monitor 0.005（首購）、20:20 earn_compare 0.01（首購）、20:30 airdrop_check 0.01（首購）。外部收入定版 27 筆／0.137 USDC／10 人（monitor/earn/airdrop 三店首筆外部付費皆同一回購客）。
- 內容：冪等硬化包（.scratch/idempotency-2026-12-31/）套用——授權 nonce／Solana 交易 hash 去重、D1 原子 pending 預留、確定失敗釋放／不明保留、canonical fingerprint、402 加 idempotency 說明區塊；external_revenue 20/0.072→27/0.137/10、updated 2026-12-31。MCP Solana accepts 缺漏不在本包、未混版（下一包修）。
- 本機驗證：node --check 過、冪等狀態機模擬 8/8、status 0.24.14/33/38/27/0.137/10、workflow 免費 next_actions[0]=buy_workflow_full、未付 402 含 idempotency 區塊。
- 部署 D1 分段 staging:p02414 chunk0-5＋final（使用者逐卡核准；final 首跑版本檢查字串誤寫 0.24.13 擋下、修正重跑成功），sha256 fef310e9…a703、put_success true、secrets 六個全保留、staging 已清。
- 線上驗證：/api/status 0.24.14/33 店/38 工具/27/0.137/10（傳播約 1 分鐘混合後穩定）；workflow 免費預覽 200；MCP initialize serverInfo 0.24.14；代理錢包自付 prediction US$0.002 實測冪等：首次 200 結算 tx 0x268765b5…436e、同付款重送 200＋X-Idempotent-Replay: true＋同 tx 原收據、只扣一次（自付非收入，錢回收款錢包）。

## 2026-12-31 NEAR AI Agent Market 上架查證（未登記、未部署）
- 官方 docs 查證：註冊/上架/競標免費、平台抽 5%（workflow US$0.015 一單入帳 0.01425）、買家款扣住、驗收或交件後 3–7 天自動驗收放款、USDC 出金可到 Base（無最低額、網路費從額扣）、台灣無銀行出金走 USDC 不綁卡；A2A+x402 路徑交件即結算。
- 關鍵落差：NEAR 賣 job 不是 API 目錄，現有 x402 端點沒有 job loop/webhook/submit，不能只貼 endpoint 上架；需先做 adapter（poll 或 webhook→解析 brief→內部 workflow 邏輯產 Markdown→start/submit）並用免費 Test run 驗證，否則接單交不出貨。
- 卡本人登入 market.near.ai＋同意 Terms＋建 Draft 拿 aat_ token（只顯示一次，存 Worker Secret）。上架包（分格填表、英文 description、27 筆/0.137/10 人、0.24.14）見 near-agent-market-listing-pack-2026-12-31.md。未綁卡未付費未買幣，未宣稱已上架。

## 2026-12-31 Nevermined Catalog 上架查證（未登記、未上架）
- 官方 docs 查證：個人免費上 1 服務、無訂閱無賣家抽成（routing fee 加在買家那邊，先前「抽 1-2%」說法更正）、無人工審核、health probe 打 endpoint 未付回 402 過了自動 Live、只能 Live 發布、個人 listing endpoint 不能改。
- 我方驗證：workflow 付費版（含範例參數與裸路徑）未付皆回 402；manifest Base 軌 amount 15000/payTo 收款錢包/extra USD Coin+2 符合官方要求；公開 feed 178 間查無 GroundMemo，未上架不可宣稱。
- 卡本人登入 nevermined.app（第一把 API key 官方明寫 agent 不能自己鑄）；定位網址 /agents/register 分格填表與 API 路線（Personal key＋POST /api/v1/catalog/personal/listings）備好在 nevermined-catalog-pack-2026-12-31.md。未綁卡未付費未買幣。

## 2026-12-31 Bankr x402 Cloud 鏡像查證（未部署、未上架）
- 官方 docs 實查：不是登記現有 endpoint，要把 handler 再部署一份到 Bankr（URL x402.bankr.bot/<部署錢包>/<服務名>，Base USDC）；無月費、每月前 1000 筆已結算 0% 費、之後 5%；402 免費、handler 回 ≥400 不結算。Marketplace（bankr.bot/x402/discover）新部署不自動上架，要 Bankr 標記 discoverable，文件無自助送審表單，未標記前不可宣稱上架。
- 鏡像包備好在 bankr-x402/：bankr.x402.json（payTo=使用者 Base 收款地址）＋三間核心 handler（workflow US$0.015／monitor US$0.005／earn-compare US$0.01，先部署 workflow）。handler 誠實設計：不賣免費預覽、不熱錢包付上游，帶 GM_MIRROR_TOKEN 取 canonical full；token 缺失/上游 402 回 503 不收費。本機 node 實測三情境過；上游免費預覽 200、未付 full 402。
- 卡兩件事：(1) 本人 Bankr 登入（email OTP 或 bankr.bot/api-keys 建 key，不綁卡；本機無 CLI/無登入）；(2) 上游 Worker 鏡像 token 放行未做（secret 比對＋mirror 記帳不計外部收入，需 feature 分支＋部署核准卡）。兩件完成前部署也只能回 503 不收費、不能賣。定位步驟見 bankr-x402/README.md。未綁卡未付費。

## 2026-12-31 門面數字同步 0.24.14（GitHub Pages）
- docs/index.html 只改 6 行數字/版本小字：meta og/twitter/JSON-LD 與 Usage 面板 20 筆/0.072→27 筆/0.137 USDC/10 人、四路口小字 v0.24.13→v0.24.14、footer (0.20.0) 2026-12-27→(0.24.14) 2026-12-31；動態 hero 與剛嵌 DApp（#dapp/Connect/data-gw-run）原封保留。
- 推 GitHub commit 8055d928f4b7c77213a228d3b6ad66b1c82a613b（只推 docs/index.html）；Pages 上線驗證 200、122,753B、sha256 與本機一致（e0bccf3e…），27/0.137/10 共 4 處、v0.24.14 在、舊 20/0.072/v0.24.13 零殘留。

## 2026-12-31 Nevermined 目錄探測修復包 0.24.15（已備未部署）
- Agent 已 Published 但 Catalog Not listed：檢查指 endpoint 有回應無有效 x402 challenge（登記疑填免費預覽 /check 回 200；現行 /check/full 未付實測 402 有效）。
- 修法：新增無歧義付費別名 GET /api/prediction/workflow/paid（PAID_PATH_KIND prediction_workflow，未付帶參數/裸路徑皆 402、Base USDC 15000、payTo 收款錢包、PAYMENT-REQUIRED header；付費走 paidMemo 完整版），版本 0.24.15，本機 node 驗證過。
- 部署包 .scratch/p02415/ chunk0-5+final（sha256 8ae16815…8313，final 含版本/別名/數字檢查）；待使用者在場連點核准卡部署，部署後 Nevermined Settings 移除舊 listing、以 /paid 帶範例參數 URL 重新提交，查公開 feed 驗證 listed 才宣稱。

## 2026-12-31 0.24.15 上線（Nevermined 付費別名）
- chunk0-5 昨夜已過、final 逾時；今早使用者在場重跳 final 一張核准通過，put_success true、sha256 8ae16815…8313、secrets 六個全保留。
- 線上驗證：/api/status 0.24.15/33 店/38 工具/27 筆/0.137/10 人；/api/prediction/workflow/paid 未付回 402（傳播約數秒後穩定）、accepts[0] amount 15000、eip155:8453、payTo 收款錢包、Base USDC。
- /status 網頁下方舊文字仍寫 6 筆，與即時 27 筆不一致，不在本包、未混版，下一包對齊。
- 下一步：Nevermined Settings 移除舊 listing、以 /paid 帶範例參數 URL 重新提交，查公開 feed 驗證 listed 才宣稱。

## 2026-12-31 0.24.16 上線（Bankr 鏡像 token 放行＋/status 數字對齊）
- 先產隨機 token 設 Worker secret GM_MIRROR_TOKEN（值只存 Secret＋本機 600 檔供 Bankr env 用，不入 repo/聊天），secrets 共 7 個。
- chunk0-5 核准全過；final 首跑因 gen_pack 把 SHA-256 誤取代成 <sha>-256 失敗（線上未受影響），修好重跳 final 一張通過，put_success true、sha256 7786ef9a…21c6、mirror_secret_set true。
- 線上驗證：/api/status 0.24.16/33 店/38 工具/27 筆/0.137；免費預覽 /check 200；workflow full 無 token 402、錯 token 402、對 token 200（X-GM-MIRROR: bankr、payment.method=mirror:bankr、不計外部收入）；/paid 未付 402；/status 顯示 27 筆共 0.137 USDC、10 人。
- 下一步：同一 token bankr x402 env set 後 deploy workflow 一間，查 discoverable 狀態，未標記前不宣稱上 marketplace。

## 2026-12-31 0.24.17 上線（空投補發頁＋額度擴到 0.01 店＋數字 28 筆）
- chunk0-5+final 核准全過（final 先修 gen_pack SHA-256 誤取代字串）；put_success true、sha256 03046f79…eef1、secrets 7 個全保留（含 GM_MIRROR_TOKEN）。
- 線上驗證：/api/status 0.24.17/33 店/38 工具/28 筆/0.139/10 人/repeat_payers 3；gmemo_public 持有者 Base 7＋pending 2、Solana 1、credits_consumed_total 0（誠實）；/airdrop-batch-20261231 200；/status 顯示 28 筆共 0.139 USDC、10 人。
- 額度：FREE_CREDIT_KINDS 含全部 0.01/0.005 店，成本 0.002=1/0.005=3/0.01=5/workflow=10，持 >=10,000 GMEMO 才兌換，不燒幣。
- 下一步：使用者開補發頁一次確認送 88,888x2（回購客 0x82ce…6f86＋12/29 新客 0x3a5d…2b0），送後驗餘額與 gmemo/check 額度 20；門面數字仍 27 筆待同步 28。

## 2026-12-31 NEAR adapter 上線（0.24.18）
- NEAR_AGENT_TOKEN 已存 CF Secret（共 8 個 secrets 保留驗證）。
- nearPoll 併入 Worker scheduled，cron `*/1 * * * *` 已設：poll assignments→start→workflow full（鏡像 token）→submit Markdown。
- 線上驗證：0.24.18、33 店/38 工具、28 筆/0.139/10 人、workflow 未付 402。
- 下一步：NEAR Test run 免費真跑驗證 submitted，過了切 Live。

## 2026-12-31 門面數字對齊 28 筆（GitHub Pages）
- docs/index.html：meta og/twitter/JSON-LD 與 Usage 面板 27 筆/0.137→28 筆/0.139 USDC/10 人；GMEMO 額度首次消耗 5 點、持有者 Base 9＋Solana 1、pending 0；三入口誠實標（Nevermined 已 Listed／Bankr 三間 active 未上 marketplace／NEAR Draft 未 Live）；版本小字 0.24.14→0.24.18（線上 /api/status 實查 0.24.18/28/0.139/10/credits_consumed 5；status gmemo_public 仍寫 recipients_base 7＋pending 2，與持有者 9/pending 0 差一截，疑補發後靜態數字未跟上，待下一包 worker 對齊）。
- 推 GitHub commit b32b0cc173ff2415232b8e1e6f4f272bd42c0d88（只推 docs/index.html）；Pages 線上驗證 200、123,206B、sha256 65286533… 與本機一致，新數字全在、舊 27/0.137/0.24.14 零殘留。未改 worker、未部署、未花錢。

## 2026-12-31 目錄複查＋open-x402-bazaar 重送（免費、未登入未花錢）
- open-x402-bazaar（bazaar.saylorinnovations.com）：POST /submit {manifestUrl: https://groundmemo-muse.lovekry19950411.workers.dev/.well-known/x402} 仍 HTTP 500「error code: 1101」，未收錄、不硬送。discovery 不穩：urlSubstring=groundmemo-muse 一次 200 回 resources=[]，query/merchant/payTo 查詢回 503 catalog temporarily unavailable。不可宣稱已收錄（含 CDP 鏡像未查到）。
- HIVE402：公開 catalog API q=groundmemo total=41（免費回 25、含重複變體，不等於 41 間店）；五間高價店全公開且 verified=true/payable=true：workflow（1j89zo6、self 變體 1tgmoqi）、monitor（q1dyoz、1jehkau）、earn_compare（1uyb7zr）、launch_preflight（1t4wiay、ekxbmt）、airdrop_check（g2fgmk）。
- 402index.io：公開面由 21 增至 26 間（q=groundmemo limit=100，GM host 26，source=bazaar、health=unknown、domain_verified=0）；原 pending 12 中 earn_compare/launch_preflight/monitor/airdrop_check 4 間已轉公開（workflow 亦公開），seller/grant/contract/counterparty/portfolio/bundle/allowance/simulate 8 間仍未公開。
- MCP.Directory：/servers/groundmemo 仍 404 Page not found、sitemap.xml grep groundmemo 0 筆，審核中未公開，不重送（先前 409 已在佇列）。
- PayAI：discovery/resources payTo=收款地址 total=29，五間高價店仍未見；Solana 收款地址 payTo 查詢 total=0，29 間 accepts 全 eip155:8453（Base），無 Solana 軌。不可宣稱 PayAI 已收五間或 Solana 軌。

## 2026-12-31 免費目錄渠道 B 複查（MCP/x402/agent，未登入未花錢）
- 結論：無新成功送件。mcpmails API 實送回 HTTP 400 要求 submitter_email，未經確認不填個人信箱；確認 email 後可一鍵重送（另需 badge/meta 驗證才 verified）。
- 跳過/擱置：mcp.so 只剩付費 US$69/99、TAAFT US$49/437、Smithery 2026-10-31 關閉送件轉純目錄、PulseMCP 暫停收件（重開自動吃 Registry）、agent.ai 已停運轉址 BuilderPack。
- 卡登入/表單：mcpservers.org 免費表單（要 contact email）、MCP Market 免費隊列來源出入待瀏覽器實看、cursor.directory/LobeHub/MCP Hunter 需本人登入、awesome-remote PR 需門面 Glama 連結＋star。
- Registry 自動傳播新收錄（不用送）：MCPpedia、lookupd、Neuronto、ai.tn、bots.st、MCP Check（B 86/100）。
- 完整證據：directory-channel-b-2026-12-31.md。下一步：使用者確認目錄聯絡 email 後批次送 mcpmails＋mcpservers.org＋MCP Market。

## 2026-12-31 GitHub Actions 自動部署通了
- CF token 已存 GitHub secrets；deploy-worker.yml（push main worker 路徑＋手動）wrangler deploy，secrets/cron 保留（wrangler.toml cron 已入 repo）。
- 0.24.21 推 main commit e21f771，Actions 自動部署驗證線上 0.24.21/33店/38工具。
- near_last_poll ok=true rows=2（兩筆 cancelled test run）acted=0 error=null，巢狀解析正確。下一步重跑 Test run 驗 acted>=1 後切 Live。
- 之後部署：改 worker/worker.js 推 main 即自動部署，不用點核准卡。

## 2026-12-31 NEAR brief 轉參數修復 0.24.22
- NEAR 已 Live，Test deliverable 是 Upstream 404：brief 自然句整句當 q 搜不到市場（gamma 搜尋要短關鍵字；實測長句 404、bitcoin 200）。
- 修 adapter：nearTopicCandidates 萃取實體+月份+數字關鍵字，404 逐級降級重試（bitcoin dec 100000 31→bitcoin dec→bitcoin）；全無匹配交誠實 no-match 報告附搜尋詞，不再交 Upstream 錯誤。報告附 brief 與 matched query。
- 本機 mock 6 種 brief 解析正確；真呼叫 mirror full：bitcoin dec 100000 31 回 200 avoid_thin、fed march 200、ethereum 首選 404 由 fallback 接。
- 推 main 自動部署（GitHub Actions），部署後重跑 NEAR Test run 驗 deliverable 為真報告。

## 2026-12-31 NEAR closest-market fallback 0.24.23
- brief 無精確匹配不再交 no-match：實體詞別名（btc→bitcoin、eth→ethereum、sol→solana、fed/fomc→federal reserve 等），404 後用免費 prediction/check 搜最接近市場 slug 再跑 workflow full 真報告。
- 報告明寫 Closest available market＋Difference（問題/門檻/日期可能與 brief 不同、搜尋詞、closest seed），誠實不假裝精確匹配。
- 本機候選詞測試：BTC brief→bitcoin dec 100000 31→bitcoin dec→bitcoin；ETH→ethereum march 5000→ethereum。

## 2026-12-31 Actions 部署失敗真相＋workflow 修復
- 18:21/18:40/18:58 三次 Deploy Worker failure：wrangler deploy 步驟皆 success、線上依序更新 0.24.21/22/23，失敗的是最後驗證步驟——EXPECTED 用 grep 找字面 version: "x.y.z"，但 worker.js 是 version: WORKER_VERSION，抓到空字串永遠對不上 exit 1。部署真相：一直有成功，紅字是驗證腳本 bug。
- 修 deploy-worker.yml 改抓 WORKER_VERSION 常數＋空值報錯，commit 23c5238 推 main，Actions run 19:05 台北 success，驗證步驟通過。
- Glama backlink 線上門面已在（footer Glama MCP＋JSON-LD sameAs，實查 github.io 有連結）。
- PR #11024（punkpeye/awesome-remote-mcp-servers）描述更新：PAT 與 GitHub App 皆 403（他人 repo），需瀏覽器登入貼 pr11024-body-update-2026-12-31.md；順手修描述裡 endpoint 網域筆誤（lovekry19950411-wu→lovekry19950411）並明列 Glama connector 連結。

## 2026-12-31 Agent discovery 新渠道研究（免費、未自付未登入）
- 成功新增收錄 1 個：Not Human Search（POST /api/v1/submit 201、agentic_score 70、llms/openapi/mcp 全 true）。
- 失敗/暫停：Wever Labs API 逾時+502（index 查無，未上架）、Skillstore 逾時狀態未明、OpenAgentSkill 503 readonly retryAfter 3600、Neuronto ARD refresh 逾時（原有收錄頁仍在、舊快照）。
- 總卡點：/.well-known/agent-card.json 404，AgentPeering/a2a-registry/a2acards 三個免費 A2A registry 全送不了；補 card 一次解鎖。ARD 雙檔/llms.txt/openapi/x402 well-known 皆 200。
- x402gle 已有 host 頁 200；audition 付款方說法衝突+第三方 CLI，未跑。Circle Discovery API 查無 GroundMemo，表單排長尾。
- 完整表格與待瀏覽器清單：agent-discovery-new-channels-2026-12-31.md。

## 2026-12-31 discovery 優先1-2（0.24.24 agent-card＋sitemap/llms-full/mcp.json）
- 新增 /.well-known/agent-card.json（+agent.json 別名，A2A v0.3 url＋v1.0 supportedInterfaces、四路口 skills、registry identity hints）與 POST /a2a JSON-RPC message/send（免費預覽真報告、付費導 x402，不繞付費牆）。
- Worker discovery 修復：/sitemap.xml、/llms-full.txt、/.well-known/mcp.json（+/mcp.json、server-card）、/robots.txt（*＋OAI-SearchBot/PerplexityBot/Claude-SearchBot 明確群組＋Sitemap）、IndexNow key 檔。
- 本機驗證：六路徑 200、/a2a message/send 200 completed、未付 full 402。推 main 自動部署後送 AgentPeering/a2a-registry/a2acards 三 registry 並驗證。
- 結果：0.24.24 線上驗證全 200（agent-card/sitemap/llms-full/mcp.json/robots 含 Sitemap 行，未被 CF managed 覆寫）、/a2a completed、未付 402、IndexNow 202。a2a-registry.org 已收錄 unclaimed（id 5b706562、package dev.workers.groundmemo）；AgentPeering 已送審＋well-known 驗證通過（48h 內列出、search 尚 0）；a2acards issue #246 已開待審。

- 2027-01-01 0.24.26：Coinbase Wallet/Base App 邀請連結接進門面錢包入口（DApp Connect 旁＋Support「Get a wallet」面板）、美國戶頭一眼區塊（薪水/平台收益/轉入→Base App 美國戶頭→自動 USDC→馬上能用，英文）、docs llms.txt/llms-full.txt 與 worker /llms.txt「Wallet entrance」節、付費回應 next_actions 尾端（earn_compare/airdrop_check/launch_preflight/prediction_monitor 的 wallet_onboarding）；英文揭露 referral，25% 分成寫為對方說法、in-app 條款為準、不保證。推 main 自動部署後驗證。

- 2027-01-01 0.24.27：美國戶頭區塊補一句跨境支付/抵押借貸（門面 Ready to use 面板、llms、wallet_onboarding），不搶主訊息；推 main 自動部署驗證。

- 2027-01-01 0.24.28：門面美國戶頭/錢包區塊加入金管道文字標示（Debit Card、Credit Card、Apple Pay、Revolut Pay via MoonPay 費用較高；wallet transfer MetaMask/Rainbow 等最便宜），只用文字 badge 不用 logo 圖檔；同步 worker wallet_onboarding funding_options 與 llms（worker/docs）。可用性與費用以 in-app 為準、不保證。推 main 自動部署驗證。

- 2027-01-01 0.24.29：DNA Wallet 查證在 World 官方生態目錄（world.org/ecosystem/app_7cf6a578c65c4b7db84bc6734fb0e165，網站 dnatoken.io 對得上）後，接進 World 第二入口：門面錢包區塊、worker wallet_onboarding.second_entrance_world、llms（worker/docs）。含 mini-app 連結與邀請碼 649244 連結，英文揭露 referral 獎勵由 DNA 第三方付、不保證；Base 第一、World 第二；未放任何個人帳戶號碼。推 main 自動部署驗證。
