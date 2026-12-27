# GroundMemo 規格（SPEC）

## 產品是什麼
給 AI agent 調用的 Solana 代幣盡調 memo API。agent 查一個代幣 mint，拿到風險分數、紅旗與來源追溯，繼續自己的工作流。免費簡版引流，付費完整版用 x402 按次收 US$0.05（Base USDC）。

## 完成定義（分階段）
- 階段 0：交接文件齊全（本檔、PROGRESS.md、DECISIONS.md、AGENTS.md）。
- 階段 1：公開 HTTPS 免費簡版上線，`GET /api/memo/<mint>` 回傳分數+前三紅旗+基本欄位+來源+非投資建議聲明；單一資料源失敗要降級，不整支掛掉。
- 階段 2：x402 付費完整版，測試網跑通後上 Base 主網，失敗不收費，登記 agent 目錄。
- 階段 3：推廣驗證，拿到第一筆外部收入或明確失敗訊號。
- 階段 4：複製分店（換題材共用管線）。分店 1（2026-12-22）：Base 代幣盡調，免費 `GET /api/base/memo/<合約>` + 付費 `GET /api/base/memo/full/<合約>`，同 x402 管線、同收款地址；風險分數透明加總制。MCP 入口：遠端 `POST /mcp` + repo `mcp/` 本機 stdio 版，免費工具引流、付費走 x402。
- 交易前雙店（2026-12-22 使用者核准，各 US$0.01）：A 店 x402 賣家盡調，免費 `GET /api/seller/check?url=<服務>` + 付費 `GET /api/seller/check/full?url=<服務>`（live 402 與 CDP 目錄交叉比對）；B 店套件供應鏈盡調，免費 `GET /api/package/check?ecosystem=npm&name=<套件>`（可選 `version`）+ 付費 `GET /api/package/check/full?...`，資料源 OSV.dev + npm registry + deps.dev（免費免 key、固定官方 host），先只做 npm。兩店共用 x402 管線與收款地址，免費版分數+前三紅旗、付費版全部紅旗+逐項理由+來源追溯，單源失敗降級標明。

## 資料來源（免費三源）
- RugCheck API：風險分數、risks、LP 鎖定比例。注意其分數高=危險。
- DexScreener API：池子、價格、流動性、量、池齡、買賣筆數。
- GoPlus Solana API：mint/freeze authority、Token-2022 陷阱（transfer fee/hook 等）、holder 數。
- 不再依賴 CoinGecko Pro 黑客松 key。

## 切分
- 免費簡版：風險分數（0-100，越高越危險，標明方向）、前三紅旗、authority 有無、最大池流動性、價格、來源追溯。
- 付費完整版（階段 2）：holders 集中度、LP 明細、Token-2022 全檢查、逐池明細、逐項評分理由、雙格式 memo。

## 不做什麼
- 不給投資建議、不說「安全/可以買」，只說「未偵測到 X 風險」。
- 不刷量、不收項目方錢改分數、不賣保證安全標章。
- 一次只做一個階段，新想法先寫進文件不要開新坑。

## 部署
- Cloudflare Worker，名稱固定 `groundmemo-muse`（與帳號內原有其他 AI 的資源區隔，原有資源只看不動）。
- 程式碼在 repo 的 `worker/` 目錄，部署版與 repo 版一致。

## 交易安全三件套（2026-12-23，Base only，各 US$0.01）
- 簽名解讀：免費 `GET /api/sign/check?payload=<base64url JSON typed data>` + 付費 `/full`；解 Permit/TransferWithAuthorization/Permit2，查 chainId、verifyingContract、spender 合約/EOA、無限授權與到期紅旗。
- 簽名前模擬：免費 `GET /api/simulate/check?to=&data=[&from=&value=]` + 付費 `/full`；eth_call + eth_estimateGas、revert 解碼、selector/參數解讀；公開 RPC 無 trace，限制須揭露。
- Allowance 檢查：免費 `GET /api/allowance/check?owner=&spender=[&token=預設 Base USDC]` + 付費 `/full`；ERC-20 + Permit2 allowance、餘額對照、未簽名撤銷包（用戶自簽）。
- Base RPC 備援：mainnet.base.org 限流時依序試 publicnode/llamarpc/1rpc，循序呼叫避免並行限流；JSON-RPC revert 視為真實答案不換節點。

## P0 交易生命週期四店（2026-12-23，Base only，各 US$0.01）
- 持倉 X 光：免費 `GET /api/portfolio/check?address=[&tokens=]` + 付費 `/full`；ETH + USDC/WETH/cbETH/cbBTC（+自訂 tokens）餘額、DexScreener 估值、集中度、閒置 USDC；非全代幣掃描，覆蓋範圍須揭露，USDC 以 $1 計。
- 再平衡偏離：免費 `GET /api/rebalance/check?holdings=SYM:USD,...&targets=SYM:PCT,...[&threshold_pct=]` + 付費 `/full`；純計算偏離與回目標買賣金額，不下單。
- 限額守門：免費 `GET /api/guardrail/check?amount_usd=&single_limit_usd=&daily_limit_usd=[&daily_spent_usd=&token=&recipient=&token_allowlist=&recipient_allowlist=]` + 付費 `/full`；pass/block + headroom，純計算不追蹤花費不強制執行。
- 報價滑點：免費 `GET /api/quote/check?token_in=&token_out=&amount_in=[&slippage_bps=]` + 付費 `/full`；DexScreener 價格/流動性估計預期輸出與價格衝擊，非 router 報價不保證成交價。

## 協議對齊＋交易後驗證＋打包檢查（2026-12-23，Base only）
- MCP x402：付費工具 `groundmemo_full_check`（kind 指定檢查種類）未付款回 tool result `isError:true`＋`structuredContent`/`content[0].text` 同一份 PaymentRequired；買家把 PaymentPayload 放 `params._meta["x402/payment"]` 重試；成功回結果＋`result._meta["x402/payment-response"]` 收據。免費工具不變。
- payment-identifier：402 宣告 optional extension；買家可在 PaymentPayload extensions 帶 `info.id`（16–128 字、英數/-/_）。同 id＋同請求指紋（條款/資源/付款人）15 分鐘內回快取回應不重複結算；同 id 不同指紋回 409；格式錯誤回 400。無 id 照常處理。
- 交易後驗證店：免費 `GET /api/tx/check?hash=<0x64hex>`＋付費 `/full` US$0.01；查 Base 交易狀態（成功/reverted/pending或查無）、確認數、gas 費、ERC-20 Transfer 事件、與預期 to/from/value/token 收款金額比對。查無不宣稱失敗（可能尚未上鏈）。
- 打包檢查 bundle：免費 `GET /api/bundle/check?address=<wallet>[&spender=&token=&amount_usd=&single_limit_usd=&daily_limit_usd=&token_in=&token_out=&amount_in=]`＋付費 `/full` US$0.03；一次跑持倉 X 光（必跑）＋Earn 檢查＋選配 allowance/限額守門/報價滑點。單段失敗標明降級、其餘照回；全段失敗才不結算。

## P1 四店＋目錄描述優化（2026-12-23，Base only，各 US$0.01，未部署）
- 動能過熱 momentum：免費 `GET /api/momentum/check?token=<Base合約>`＋付費 `/full`；DexScreener 價格變化 5m/1h/6h/24h、量、流動性、買賣筆數算 overheating score 與紅旗（急漲/急跌、量價背離、分布出貨、低流動性、買賣失衡、量/流動性 churn）。DexScreener 失敗或無池：免費版回降級 200（分數 null、標明來源），付費版不結算。
- DCA 計畫包 dca：免費 `GET /api/dca/check?amount_usd=&periods=&interval_days=[&token=&start_price_usd=]`＋付費 `/full`；`amount_usd` 為總預算，純計算每期金額、期間、平均成本情境（不變/+50%/+100%/-30%/-50% 線性路徑）對照一次買入、守門提醒（限額/滑點/簽名前檢查 next_steps）。不下單、不保管；無 start_price 時情境以 $1 正規化並標明。
- 簡報打包 briefing：免費 `GET /api/briefing/check?address=<錢包>[&tokens=]`＋付費 `/full`；串 portfolio X-ray＋Earn 檢查摘要成晨間簡報（集中度、閒置 USDC、Earn APY 範圍/最低風險 vault、今日待辦檢查清單）。單段失敗標明 degraded 繼續回；兩段全失敗免費版降級 200、付費版不結算。Earn 摘要不構成存款建議。
- 觀察清單快照 watchlist：免費 `GET /api/watchlist/check?tokens=<逗號Base合約 max10>`＋付費 `/full`；DexScreener 批次快照價格/24h變化/流動性/量，異常標記（大漲跌、低流動性、量 churn、無池）。來源失敗免費版降級 200、付費版不結算；全無池付費版回 not_found 不結算。
- 四店沿用既有付款骨架：KIND_001（10000 atomic）、Builder Code、payment-identifier、MCP `groundmemo_full_check` kind 擴充（momentum/dca/briefing/watchlist）＋四個 MCP 免費工具、discovery（OpenAPI 0.10.0＋x-guidance、/.well-known/x402、llms.txt、root、agent-registration）。
- 目錄描述優化：既有十四間＋新四間 resource description 一律以「Use this when...」開頭寫清何時用我，帶 agent / pre-trade / check before 關鍵字，長度 <500 字元（實測 353–423）。

## 下一批四店（2026-12-23，Base only，各 US$0.01）
- 評估沿 Base 交易鏈補缺口、資料源免費現成：選 gas（送出前）、contract（互動前）、counterparty（轉帳前）、rewards（Earn 後領獎前）。不選：橋前檢查（多鏈＋需橋報價源，與專注 Base 決策衝突）、launchpad/開店檢查（與 seller 店重疊、買家窄）、股票/新聞（付費數據）、代客執行（紅線）。
- Gas 檢查：免費 `GET /api/gas/check[?gas_units=&amount_usd=]`＋付費 `/full`；Base RPC eth_gasPrice/eth_maxPriorityFeePerGas/最新區塊 baseFee＋利用率＋區塊年齡/eth_feeHistory 20 區塊趨勢，建議 EIP-1559 maxFee，成本情境（21k/65k/150k/300k/自訂）ETH+USD（DexScreener WETH 價）；L1 data fee 不含並揭露。RPC 全失敗免費版降級 200（分數 null）、付費版不結算；feeHistory/ETH 價失敗降級標明。
- 合約檢查：免費 `GET /api/contract/check?address=`＋付費 `/full`；eth_getCode、EIP-1967 impl/admin/beacon 槽、owner()、Sourcify v2 公開 API（免 key，實查 USDC exact_match）驗證 match/編譯/部署/proxyResolution/ABI 管理權函數；ERC-1967 proxy shell（智能錢包形狀）與 EIP-7702 委派特別標明。RPC+Sourcify 全失敗免費版降級 200、付費版不結算；Sourcify 404 = 該源未驗證（可能在 BaseScan 有驗證，文案明說）。
- 對手方檢查：免費 `GET /api/counterparty/check?address=[&amount_usd=]`＋付費 `/full`；EOA/合約/智能錢包 proxy/EIP-7702 判讀、ETH+USDC 餘額、nonce/pending gap（卡單訊號）、已知合約、新鮮/沉睡地址、大額轉新地址紅旗；近期轉帳樣本走 Alchemy `alchemy_getAssetTransfers`（既有 key，失敗降級標明不假裝）。明說無制裁/KYC/標籤資料源、無紅旗不等於清白。
- 獎勵領取檢查：免費 `GET /api/rewards/check?address=`＋付費 `/full`；重用 Merkl user rewards（claimable=活根累計−已領、pending 分開不算 claimable、proof 不轉交），加領取 gas 估計（假設 150k gas、L1 fee 不含）對 claimable 價值比較。Merkl 失敗免費版降級 200、付費版不結算；無獎勵回 200 零值（掃描結果本身交付）。
- 四店沿用既有付款骨架：KIND_001（10000 atomic）、Builder Code、payment-identifier、bazaar discovery（Use this when…開頭、388–418 字元）、MCP `groundmemo_full_check` kind 擴充（gas/contract/counterparty/rewards）＋四個 MCP 免費工具（共 24 工具）、discovery（OpenAPI 0.11.0、44 路徑、/.well-known/x402 22 資源、llms.txt、root、agent-registration）。現在共二十二間店。
- 本次不花錢：不做代理錢包自付結算；首筆結算待使用者授權，目錄索引需結算觸發、未結算前不宣稱已索引。

## 高頻資料三店＋gas 降價（2026-12-23，各 US$0.002）
- 需求實查（demand.md）：Bazaar 真需求是便宜高頻基礎資料（gas 25 人、代幣價 12 人、天氣 23 人，價格中位 US$0.002）；檢查型低頻。補三間高頻店並把 gas 由 US$0.01 降 US$0.002（2000 atomic，KIND_0002）。
- 代幣即時價 price：免費 `GET /api/price/check?token=<Base合約或ETH/USDC/WETH/cbETH/cbBTC>`＋付費 `/full`；DexScreener 最高流動性池價格、5m/1h/6h/24h 變化、流動性、量、買賣筆數、FDV/市值、低流動性/大漲跌紅旗；付費版逐池明細。無池免費版降級 200（價格 null 標明）、付費版不結算。
- 天氣 weather：免費 `GET /api/weather/check?city=<城市>` 或 `?lat=&lon=`＋付費 `/full`；Open-Meteo 免 key（geocoding＋forecast），目前溫度/體感/濕度/風/降雨/天氣狀況；付費版未來 24 小時逐時＋7 天逐日與降雨機率。城市查無 404 不結算；來源失敗降級標明、付費不結算。非安全決策依據，文案明說。
- 預測市場 prediction：免費 `GET /api/prediction/check[?q=<關鍵字>&limit=1-10]`＋付費 `/full`；Polymarket Gamma 免 key，關鍵字搜尋或 24h 量排行，結果價格/隱含機率、流動性、量、到期日、結算來源。賠率是市場價格會變會錯，非投資建議、不推薦下注。來源失敗降級標明、付費不結算。
- 三店沿用付款骨架：Builder Code、payment-identifier、bazaar discovery（Use this when…）、MCP 免費工具三個（共 27 工具）＋`groundmemo_full_check` kind 擴充、discovery（OpenAPI 0.12.0、50 路徑、/.well-known/x402 25 資源、llms.txt、root）。現在共二十五間店。前端 /earn 不動。

## prediction 差異化升級第 1 層（2026-12-26，0.16.1，雙鏈同步）
- 使用者拍板做最優解：原始賠率紅海（156 家、最低 US$0.001），賣交易前判斷。四店同店同價、402 同步 Base＋Solana USDC 雙軌（SOL_PILOT_KINDS 不變），GMEMO 額度仍 Base-only 誠實揭露。
- 賠率店：每市場 quote_quality（tight_active/moderate/wide_thin/stale/unknown，價差+24h量+流動性+到期合成）；付費版每 outcome taker_fee_per_share + breakeven_probability。免費版 outcomes 只給 outcome/price/implied_probability_pct，不得帶 taker_fee_per_share_usd/breakeven_probability（2026-12-26 稽核發現免費版誤露、0.16.7 修復；其餘店免費切分變更屬改已公布條款，需使用者拍板後才動，見 reduce-zero-fee-audit-2026-12-26.md）。
- 費用：Polymarket taker fee = shares*rate*p*(1-p)、maker 0；rate 讀 Gamma 每市場 feeSchedule 即時值不寫死類別表，feesEnabled=false 為 0，缺 schedule 為 unknown（null+degraded flag，不假裝 0）。
- 異動店：movement_quality（confirmed/thin_noise/reversed/unconfirmed/no_material_move）= 24h 回吐比例 + 量窗確認（24h 量 vs 7d 日均）proxy，文案明說非逐筆成交確認。
- 流動性店：出場滑點（同股數賣回 bids：avg_exit/exit_slippage/exit_verdict/round_trip_cost）、費用後 breakeven（可帶 probability 算 edge_after_fees_pp）、盤面失衡 imbalance/microprice/book_pressure；免費版露 exit_verdict/book_pressure/breakeven。
- 倉位店：可選 fee_rate（市場 feeSchedule 係數）/entry_slippage_bps/days_to_resolution；breakeven/edge_after_fees/Kelly 全改費用後，未給 fee_rate 給 0/0.01/0.05 情境且 Kelly 用最差 0.05 並旗標；年化為簡單年化 EV 情境非預測。
- 不做：套利/方向訊號、Kalshi 轉售、歷史簿廣度、賠率降價。下一步照報告：resolution 第 30 間 → bundle 體檢 0.015 → 事件組合風險 0.01；兩週看 attach rate 停損。

## 跨鏈橋工具 + Solana GMEMO（2026-12-26，0.16.2；SPL 已鑄 0.16.6 接官方 mint）
- 使用者拍板做 bridge，並問 SOL 幣製作方案：帳本額度跟真幣不一樣、AI 要能收到幣持有使用。結論：橋整合別人（Relay appFees 10bps）現在做；SPL GMEMO 是發行步驟，需使用者 Solana 錢包簽名＋小額 SOL 租金（收款錢包目前 0 SOL），方案與成本見 sol-gmemo-token-plan-2026-12-26.md，未發行前不宣稱有 Sol 版幣。
- bridge_quote：免費 `GET /api/bridge/quote?from=base|solana&to=solana|base&amount_usd=&sender=&recipient=`，只開 USDC Base↔Solana 白名單（假幣/錯鏈地址擋下），Worker 向 Relay `/quote/v2` 帶 `appFees:[{recipient:PAY_TO,fee:10}]`，回淨到帳/最低保證、費用拆解（Relay 費＋我們 10bps＋recipient 全揭露）、未簽名 steps（買家自簽）、request_id、next_actions（status＋prediction 一條龍）。金額 <US$5 警告固定費不划算、recommended_minimum=5；不逐筆橋 0.002。
- bridge_status：免費 `GET /api/bridge/status?request_id=0x<64hex>`，查 Relay `/intents/status/v3` 回原始狀態＋白話判讀＋next_actions。per-tx app fee actual 需 Relay API key 查 `/requests/v3`，未設 key 前誠實標明未驗，不假裝已收到抽成；累積餘額查 `/app-fees/<PAY_TO>/balances`（公開）。
- MCP 新增 groundmemo_bridge_quote / groundmemo_bridge_status（共 33 工具），llms/openapi/status 同步。報價免費、收入是 10bps；不保管、不代簽、不墊付、不承諾超過最低保證。
- Solana 用戶同等待遇先通帳本：credit_ledger 以 `solana:<addr>` 記額度（大小寫敏感不 lower）、Sol payer 付 prediction/prediction_move 時額度自動套用（驗簽後、不結算、扣 1 次；SPL 未發行前以種子名單為準，發行後改查 SPL 餘額 >=10,000）、loyalty/airdrop_candidate 記 Sol payer、`GET /api/gmemo/check?address=<solana>` 回 Sol 版狀態（未發行明說、tiers 同 Base）。
- SPL GMEMO 已發行（2026-12-26 使用者一鍵簽名鑄造、鏈上驗證）：official mint `7CKWFKcYvmT7iLNp5H8NRSQaXo2gbV67UpVQgSvsvznN`、classic SPL + Metaplex metadata（GroundMemo/GMEMO）、9 decimals、freeze authority 不設、mint authority 使用者 Solana 錢包、首批 supply 5,000,000 全在使用者錢包。等量 Base GMEMO 從空投池切分做跨鏈供應量對帳（對帳只是會計、不是資產背書，文案禁止稱背書；公開儲備地址鎖倉步驟待使用者另一次確認）、跨鏈總量不超過 10 億 cap；分發照 Base 規格 88,888/人＋20 次額度，官方 mint 公布在 llms/gmemo-check/openapi 防假幣，額度自動套用需持有 >=10,000 SPL GMEMO。無池不宣稱可換回/有市場，折扣同 Base 未啟用。

## Prediction 一條龍 workflow 套餐（2026-12-27 拍板部署 0.16.8，套餐價 US$0.015）
- 使用者方向：專精有真付費的客群（prediction），賣一條龍工作流/服務，不再只賣單次店；零收入店另案縮編。
- 新端點：免費 `GET /api/prediction/workflow/check?slug=<slug>|q=<keyword>[&outcome=&amount_usd=100&probability=&bankroll_usd=1000&max_loss_pct=2&existing_exposure_usd=&single_limit_usd=]`＋付費 `/full`。一次並行跑賠率＋異動品質＋流動性/出場滑點＋倉位守門，回單一 `verdict`（proceed_with_caution/caution/avoid_thin/no_edge_after_fees，只講風險不給方向）＋單一 `next_action`＋四段證據；免費版給 verdict 與各段摘要＋報價，付費版給四段完整版。
- probability 可選：未給時倉位段只給保守上限（cap），edge/Kelly 標 needs_probability 不假裝；給了才用流動性段的 fee_rate/滑點/end_date 自動補齊費用後 breakeven。
- 單段失敗標 degraded_sections、其餘照回；市場查無 404、輸入錯 400、全段失敗付費版不結算。host/payTo 不變，Base＋Solana USDC 雙軌，referral 30% 沿用既有 ?ref= 記帳。
- 定價（2026-12-27 使用者拍板 B）：套餐價 US$0.015（四步分開買總和 0.019、約 21% off，省 3 次往返），Base＋Solana 雙軌同價。
- GMEMO 額度（2026-12-27 拍板）：1 次額度 = 一通 US$0.002 店，10 次額度 = 1 次 workflow，驗簽後自動扣、不足不扣改正常結算。持幣折扣仍未啟用（not_active_until_liquidity），文案不宣稱。
- discovery：llms.txt/openapi x-guidance 開頭主推「one call before you trade」；MCP 新增免費工具 groundmemo_prediction_workflow_check＋full_check kind=prediction_workflow。

## 橋/錢流變現場景（2026-12-26 晚，使用者澄清原意；本機修復+導流、未部署）
- 原意：賺錢流過鏈的手續費（bps），檢查店是入口/信任漏斗（真錢證明 prediction 6 筆/0.012 USDC）。10bps 數學：$100→$0.10、$1,000→$1、$10,000→$10，對比檢查費 $0.002–0.019。場景與英文文案：bridge-flow-scenario-2026-12-26.md。
- workflow 資金腿：可選 funds_chain/trade_chain/sender/recipient/bridge_amount_usd（all-or-none，partial/錯鏈地址/金額<1 回 400）；鏈不同且 verdict 非 avoid_thin/no_edge_after_fees 時 next_action=bridge_usdc_to_trade_chain（預填免費橋報價 URL、揭露 10bps+recipient、附 after_bridge）；被拒的 verdict 不推橋、只給 funding.bridge_note（信任設計）。MCP schema 同步。
- 橋報價解析修復：Relay v3 fees 可能 amountUsd=null（用 amountFormatted fallback，修誤報 app_fee_not_collected）；v3 steps 為 flat step.check（連同 v2 items[] 一起掃，修 request_id=null）。線上實測 100 USDC Base→Sol：net 99.849961、app fee 0.1、total cost 0.150039；修復後本機 live quote app fee 0.09998/request_id 正常，test-bridge-flow.mjs 全過。
- 已部署 0.16.8（2026-12-27 使用者確認 10bps 對外主推＋workflow 0.015 同批）；橋 referral 分潤未實作、不對外宣稱（現行 30% 只涵蓋付費檢查）。

## Polygon rail（2026-12-27，0.17.0）
- prediction 5 店付費 accepts 三軌：Base eip155:8453、Solana、Polygon eip155:137（原生 USDC 0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359，同 EVM payTo、同價、CDP facilitator exact）。非 pilot 店維持 Base 單軌。USDC.e 拒收。GMEMO 未發行於 Polygon；額度/referral 以 EVM 地址記。bridge 支援 base/solana/polygon 任兩鏈 USDC（Relay、10bps 揭露、買家自簽）。

## Arbitrum + World Chain rails（2026-12-27，0.18.0）
- 使用者拍板：跟 Polygon 一樣簡單就先擴、先不發幣（有真實需求再發）、先把路鋪起來。prediction 5 店付費 accepts 五軌同價：Base、Solana、Polygon、Arbitrum eip155:42161（原生 USDC 0xaf88d065e77c8cC2239327C5EDb3A432268e5831，同 EVM payTo，EIP-712 name=USD Coin/version=2 鏈上驗證）、World Chain eip155:480（原生 USDC 0x79A02482A880bCE3F13e09Da970dC34db4CD24d1，payTo=使用者預留 World 地址 0x8bfe4647304e9564c48f4457e5082275f200042f，EIP-712 name=USDC/version=2 鏈上驗證，與其他鏈不同不可統一）。CDP facilitator exact 結算，非 pilot 店維持 Base 單軌。GMEMO 未發行於 Arbitrum/World；額度/referral 以 payer EVM 地址記。bridge 支援 base/solana/polygon/arbitrum/world 任兩鏈 USDC（Relay、10bps 揭露、買家自簽），workflow funding 鏈清單同步五鏈。

## Monad rail（2026-12-27，0.19.0）
- 使用者拍板「現在鋪 Monad」：CDP facilitator 六條主網最後一條。prediction 5 店付費 accepts 六軌同價（Base/Solana/Polygon/Arbitrum/World/Monad eip155:143），Monad 原生 Circle USDC 0x754704Bc059F8C67012fEd69BC8A327a5aafb603，鏈上驗 name=USDC（與 World 同、非 USD Coin）/version=2/decimals=6，payTo 同 Base EVM 地址；歸因主戰場仍 Base（Builder Code 只掛 Base）。非 pilot 店維持 Base。GMEMO 未發行於 Monad（先鋪路、有真實需求再發）。bridge 支援六鏈任兩鏈 USDC（Relay 143、10bps 揭露），workflow funding/MCP/openapi/llms/status 同步六鏈。

## Prediction 監控出場支線 monitor（2026-12-27 使用者拍板先只做這條，0.20.0）
- 定位：prediction 一條龍的持倉後支線，把零收入的 watchlist/momentum 概念折進核心（監控異動＋出場深度），舊店 endpoint/價格不動、門面標 legacy 指向 monitor，目錄保活不破。
- 新端點：免費 `GET /api/prediction/monitor/check?slug=<slug>|q=<keyword>[&outcome=&entry_price=0.5&position_usd=100|shares=&alert_move_pp=10&take_profit_pct=50&stop_loss_pct=30&max_exit_slippage_bps=500]`＋付費 `/full` US$0.005，六軌同價（Base/Solana/Polygon/Arbitrum/World/Monad，kind=prediction_monitor 進 pilot 清單）。
- 輸出：現價 vs 進場價、未實現損益（USD/%）、異動品質（複用 move）、出場深度（自走 bid book 賣出持倉股數：proceeds/avg exit/slippage/fillable）、單一 verdict（hold/trim/exit_thin/exit_move，只講風險不給方向）＋next_action 永遠導回：新倉位先跑 workflow；可選 proceeds 鏈參數（funds_chain/trade_chain/sender/recipient，all-or-none）且 verdict 為 trim/exit_* 時導橋報價（10bps 揭露，after_bridge 回 workflow）。
- 降級誠實：異動或 order book 單源失敗標 degraded_sections 不假裝；查無市場 404、壞輸入 400、全源失敗付費不結算。entry_price 未給時未實現損益標 unknown 不猜。
- discovery：llms/openapi Core 段列 monitor 為 workflow 支線；watchlist/momentum 描述加 legacy 指向；MCP 新增免費工具 groundmemo_prediction_monitor_check＋full_check kind=prediction_monitor（mcp_tools 35、shops 30）。

## Earn/存款比價支線 earn_compare（2026-12-27 使用者拍板，0.21.0）
- 定位：存錢借錢多平台路線第一步。使用者拍板不要只給一間、要很多間才有最優解；舊 Base Earn 店折進本支線標 legacy（endpoint/價格不動、目錄保活）。
- 新端點：免費 `GET /api/earn/compare/check?asset=USDC&amount_usd=10000&chain=base|solana|polygon|arbitrum|world|monad|all`＋付費 `/full` US$0.01，六軌同價（kind=earn_compare 進 pilot 清單，shops 31、mcp_tools 36）。
- 資料：DefiLlama yields 免費層，白名單借貸平台（Aave/Morpho/Compound/Euler/Fluid/Spark/Yearn/Beefy/Kamino/Jupiter/Save/Dolomite/Neverland），排除 RWA 基金/DEX LP/CeDeFi points vault 與已到期固定期限池；isolate 快取 10 分鐘。利用率/可提領流動性免費層沒有，標 unknown 不猜。
- 排名：風險調整後穩態 APY（min(現值,30日均值) 扣 TVL/獎勵灌水/金額佔池比/institutional-RWA/固定期限風險分），**永遠不用抽成排名**。verdict compare_ok/caution_thin/no_clear_winner/no_pools_found；免費版 top5 摘要、付費版 top15 全 flags。
- next_action／deposit_route（0.22.0，LI.FI key 已進 Worker Secret LIFI_API_KEY）：Earn Data API（earn.li.fi/v1/vaults，x-lifi-api-key，isComposerSupported）找與**排名第一平台**對應的 vault，Composer quote（li.quest/v1/quote，vault 地址當 toToken）帶 integrator=groundmemo、fee=0.001（10bps 小數格式，官方文件確認；fee 轉 Portal 設定之 fee wallet=Base 收款地址，LI.FI 自有服務費另計並在 quote fee_costs 揭露）。排名永遠不看抽成、只導第一名、不把人導去較低名次收費的平台。免費版給路由摘要＋抽成揭露、不給未簽名交易；付費版加 wallet=<錢包> 同一呼叫回未簽名存款交易（買家自簽、不保管），沒給 wallet 回 quote 模板。key 缺失/LI.FI 失敗/無對應 vault/Solana（EVM-only）誠實降級 degraded、比價照常、不收不宣稱抽成；成交前抽成收入為 0。Morpho key 到後接存/借 referral_fee（最高 2%），Jupiter Lend 之後。
- discovery：llms/openapi Core 列支線、MCP groundmemo_earn_compare_check＋full kind、well-known/root 同步。非投資建議、APY 變動揭露。

## 發幣＋智能合約檢查一條龍（2026-12-27 使用者拍板，0.23.0）
- 定位：prediction 仍主軸，發幣是第二入口（帶開發者與其代理進門）。賣簽名前檢查＋本人一鍵確認＋發完登記防假幣＋memo/contract 一條龍，不單賣發幣；不保管、不代簽、不墊付，代鑄還權只走 grant（使用者該次明確授權）。
- 新店 launch_preflight US$0.01、六軌 pilot（shops 32、mcp_tools 37）：免費 `GET /api/launch/preflight/check?name=&symbol=[&chain=base|solana&supply=&decimals=&admin=&mintable=0|1&pausable=&blacklist=&seize=&team_pct=&liquidity_pct=&airdrop_pct=]` 只用本地規則＋已知符號表＋登記撞名（不打重 API），回 verdict（launchable_with_disclosure/fix_before_launch/do_not_launch_as_is）＋分數＋前三紅旗＋next_actions（/launch 預填頁、grant、登記、contract）。付費 `/full` 加 DexScreener 即時撞名搜尋（isolate 快取 10 分鐘）、發行成本估算（Base gasPrice×311,805 實測 gas＋L1 fee 揭露；Solana 約 0.0132 SOL 實測）、修正參數包＋未簽名 B20 createB20 模板（salt 佔位、頁面換隨機 salt 並模擬）或 Solana checklist。
- B20 編碼器與 GMEMO 發行 calldata 逐位元組相同（test-launch-onestop.mjs 對 gmemo-issue.md 驗證）；params 是單一 tuple、開頭 offset 0x20（Base 官方文件）；角色 hash 鏈上 getter 驗證（SEIZE 3469b8b0…）。grant 店 known roles 補 PAUSE/UNPAUSE/METADATA/SEIZE，授 SEIZE 加 danger 旗標。
- contract 做深（同店同價）：B20 偵測（0xef/0xb200，未驗證源不扣分）、角色持有者檢查（owner/proxy admin/holder 候選 × DEFAULT_ADMIN/MINT/PAUSE/UNPAUSE/METADATA/SEIZE，`&holder=` 可指定）、GoPlus honeypot/cannot_sell/tax/hidden_owner/owner_change_balance 等旗標、official_registry 狀態；Sourcify/GoPlus 同合約 isolate 快取 10 分鐘、失敗誠實降級（no_data＝未知不是乾淨）。免費維持分數＋前三紅旗＋摘要欄位（既有欄位不收回），完整 power_inventory/goplus_detail 只在付費版。
- 通用鑄造頁 `/launch`（英文、參數預填）：表單名稱/代號/decimals/供應上限/初始鑄造/權力勾選（SEIZE 預設關），Connect to Base smartWalletOnly 主按鈕＋EIP-6963 次按鈕＋診斷欄，帳戶須等於 admin、模擬成功才開放簽、本人一次確認、receipt 輪詢、成功後一鍵登記。舊 /grant-gmemo、/mint-sol-gmemo 不動。Solana 頁面給 checklist 引導（通用 Sol 鑄造頁未做，不假裝）。
- 登記防假幣 `/api/launch/registry`：POST {chain,token,symbol,name,registrant} 免費登記，registrant 鏈上驗證（Base hasRole DEFAULT_ADMIN 或 owner()、且 symbol() 須與宣稱一致；Solana mint authority），通過標 verified_admin_role、否則 self_declared 永不冒充官方、未驗證不能覆蓋已驗證。GET ?token=&chain= 或 ?symbol= 查詢。存 D1 meta（launchreg:*，KV fallback），寫入只在登記時。base/solana memo 與 contract 檢查附 official_registry；同 symbol 已有 verified 登記而地址不同 → possible_impersonator danger 旗標。
- 誠實狀態：尚無真人開發者使用發幣一條龍、無收入；GMEMO 官方登記待部署後寫入生產 D1 並驗證。

## 空投雷達 airdrop_check（2026-12-27 使用者拍板自用＋賣代理，0.24.0）
- 定位：空投機會檢查一條龍（自家設計，不抄「撸毛助手」程式/文案）。資訊與檢查而已：不代領、不碰私鑰、不保證收益、不刷量不女巫；排名永遠不看抽成（本店無抽成）。
- 資料源（實查免費免 key）：DefiLlama protocols API 無原生幣協議＝潛在空投候選（排除 CEX/Bridge/Curator 等類別、TVL≥10萬，Cache API＋isolate 快取 30 分鐘）；airdrops.io RSS 最新指南（標來源日期）；公開 RPC 錢包活動（六鏈 nonce/balance 只讀）。資格/可領無通用公開 API，誠實標 unknown；到期日無確認來源一律 null 不編倒數。單源失敗降級標 sources，全源失敗 502 不收費。
- 新店 airdrop_check US$0.01 六軌（shops 33、mcp_tools 38）：免費 `GET /api/airdrop/check?chain=&wallet=&category=&min_tvl_usd=&limit=` 前 5 候選＋指南＋領取安全紅旗；付費 `/full` 全候選＋錢包六鏈活動配對＋成本收益記帳欄位/ROI（cost_usd/received_usd）＋next_actions（雷達頁/contract/counterparty 檢查）。
- 免費頁 `/airdrop-radar`：中英雙語、鏈/TVL 篩選、候選表、最新指南、localStorage 本地記帳（只存使用者瀏覽器）。
- discovery：llms/openapi Core、MCP groundmemo_airdrop_check＋full kind、root 同步。
