# 決策紀錄（DECISIONS）

- 2026-12-22：方向定為 AI agent 可調用服務（x402 按次付費），對齊使用者原本想做的 AI 代理自主、工作流、複製模板。先完成一間店再連鎖，不三個建議同時開工。
- 2026-12-22：定價 US$0.05/份完整 memo 起步。理由：純分數免費到處都是，先驗證有人付，內容加厚再漲。
- 2026-12-22：收款走 Base USDC，地址 0xc97785f7eeabaffde32436842ad4824cb4141f8b（使用者 Base app EVM 錢包，先用個人錢包，代理專用包之後再建；有收入再分給 Muse 自建錢包）。World 地址 0x8bfe4647304e9564c48f4457e5082275f200042f 保留給 World 分店。
- 2026-12-22：部署用 Cloudflare 免費層，Worker 名稱 `groundmemo-muse`。帳號內原有其他 AI 搭建的資源（Workers: apex-telegram-bridge, mentor-shop-miniapp；Pages: apex-stack, reward-gateway-master）只看不動。
- 2026-12-22：資料層改 RugCheck + DexScreener + GoPlus 三源免費版，拿掉 CoinGecko Pro 黑客松 key 依賴（會過期、商用條款風險）。
- 停損：上線+目錄+推廣滿 6 週付費仍為 0 且免費查詢沒成長，轉建議三（Reward Gateway 賣服務）。
- 安全原則：助記詞/私鑰永不提供給任何 AI；轉出由使用者手機操作；任何 key/token 不寫進程式碼或文件。
- 2026-12-22：下一步 1+2 使用者拍板：(1) Base 代幣盡調分店先做，理由是 Base 補助有「exclusively on Base」條件，Solana 版結算在 Base、查的卻是 Solana，有資格解釋風險；Base 版讓補助敘事完整，也證明模板能複製。(2) MCP 包裝，讓 MCP 客戶端把 GroundMemo 當工具調用，衝免費使用量（補助看 traction）。兩件都走 feature 分支、中文 commit、驗證後合併 main。
- 2026-12-22：Base 版風險分數用透明加總制（每個紅旗標明加幾分，總分上限 100），不用黑箱模型；資料源 DexScreener（Base 池）+ GoPlus EVM（合約檢查/holders/LP）+ Base 公開 RPC（合約存在、name/symbol/owner 鏈上真值），單源失敗降級標明。
- 2026-12-22：使用者核准交易前雙店各 US$0.01：A 店 x402 賣家盡調（付錢前查服務）、B 店套件供應鏈盡調（安裝前查套件，先只 npm，OSV.dev + npm registry + deps.dev 免費源）。沿交易鏈開店、不隨機開；兩店同 x402 管線、同收款地址，部署需使用者核准 Cloudflare 後一次上。
- 2026-12-23：資源有限不擴散多鏈，專注 Base、以交易為中心；Solana 既有店保留不擴。Base AI 功能優先序見 base-ai-functions-eval.md，P0 交易安全三件套（簽名解讀/簽名前模擬/allowance 檢查，各 US$0.01）先開。
- 2026-12-23：P0 四店（持倉 X 光/再平衡偏離/限額守門/報價滑點，各 US$0.01）依 Coinbase for Agents 盤點開店，補齊交易生命週期；資料源免費（Base RPC/Alchemy + DexScreener + 純計算），不保管不代簽不給投資建議。
- 2026-12-23：後端接著做四項：MCP x402/payment 協議對齊（付費工具 groundmemo_full_check）＋payment-identifier optional 冪等（KV 快取 15 分鐘、同 id 不同指紋 409）＋交易後驗證店（US$0.01，補一條龍最後一格）＋打包檢查 bundle（US$0.03，低於單買總和、單段失敗降級不全掛）。前端不動。目錄同步實查：Bazaar 目前只索引 Solana/Base/Earn 三資源，其餘待 facilitator 同步，結算回應帶回 EXTENSION-RESPONSES 供診斷。
- 2026-12-23：P1 四店（動能過熱/DCA 計畫包/簡報打包/觀察清單快照，各 US$0.01）依交易鏈規劃開店，沿用 KIND_001 付款骨架與 discovery/MCP 管線；DCA 的 amount_usd 定義為總預算（回應明標 amount_usd_is），純計算不下單；momentum/watchlist/briefing 單源或單段失敗降級標明，免費版回降級 200、付費版在唯一資料源全失敗時不結算（不收錢賣空報告）。十八間 resource description 統一「Use this when...」開頭＋agent/pre-trade/check before 關鍵字、<500 字元，OpenAPI bump 0.10.0。本次只改 worker.js＋SPEC/DECISIONS，未部署、未付款、未 commit，待驗證後走 feature 分支流程。
- 2026-12-23：下一批四店（gas/contract/counterparty/rewards，各 US$0.01）沿 Base 交易鏈補缺口開店，資料源全免費（Base RPC/Alchemy 既有 key、Sourcify v2、Merkl、DexScreener）；橋前檢查因多鏈與需付費報價源不做，launchpad/開店檢查因與 seller 店重疊先不做。本次不花錢、不自付結算，首筆結算與目錄索引待授權後觸發；前端 /earn 不動。
- 2026-12-23：需求實查後補高頻資料三店（代幣即時價/天氣/預測市場，各 US$0.002，免費源 DexScreener/Open-Meteo/Polymarket Gamma 免 key）並把 gas 由 US$0.01 降 US$0.002 對齊類別中位數；使用者核准「補」。理由：Bazaar 付款者前段是便宜高頻基礎資料，檢查型低頻且我們只有 4/22 進搜尋；低成本大量開看 AI 踩到。代幣 memo US$0.05 是否降價未決，先以價格店承接高頻需求。
- 2026-12-26：使用者拍板擴鏈（以自己為基礎向 Base/Sol 擴，順序 Sol→Polygon→TON）並做跨鏈橋整合：不自己當橋，整合 Relay appFees 起步 10bps、LI.FI 備援；GMEMO 給 Sol 用戶不能只靠帳本（使用者明說兩邊不一樣、AI 要能持有使用），SPL 版 GMEMO 列正式製作方案（classic SPL+Metaplex、9 decimals、Base 空投池切分 1:1 鎖倉背書），發行需使用者 Solana 錢包簽名＋小額 SOL 租金，之前帳本額度先通同等待遇。Sol 首筆 x402 自付結算先不結算（不重複跨鏈橋費）。
- 2026-12-26：SPL GMEMO 首批 500 萬鑄造完成（使用者 Base App 一鍵確認、鏈上驗證 supply/authority/freeze=None/metadata），official mint 7CKWFKcYvmT7iLNp5H8NRSQaXo2gbV67UpVQgSvsvznN 接入 worker 0.16.6 公布防假幣。等量 Base GMEMO 切分只稱供應量對帳、永不稱資產背書（鎖的還是 GMEMO 本身）；公開儲備地址鎖倉待使用者另一次確認。
- 2026-12-27：使用者拍板「B＋可以＋保留」：prediction workflow 套餐價 US$0.015（分開買 0.019、約 21% off）、GMEMO 額度 10 次換 1 次 workflow（1 次 = 一通 US$0.002 店）、橋 10bps 對外主推、0.16.7 漏出修復保留不回滾。檢查是入口、錢過鏈手續費是主變現；零外部收入店依縮編計畫慢慢放掉、邊擴鏈邊縮編，endpoint/host/payTo 不動保目錄保活。

## 2026-12-27 歸因主戰場
- 使用者拍板：其他鏈沒補助沒關係，歸因一律算 Base 主戰場。五鏈是擴張證明與收款入口，對外敘事與補助申請以 Base 為主、Builder Code bc_avoov9dz 歸因不中斷；其他鏈補助有就申請、沒有不強求，不為補助改主線。
- 2026-12-27：使用者拍板鋪 Monad（CDP 六鏈補滿）。Monad 不發幣、收款同 Base EVM 地址、歸因算 Base 主戰場；PayAI 的 Avalanche/Sei/X Layer/SKALE/BNB 需第二 facilitator，等真需求再評估。
- 2026-12-27：使用者拍板做存款比價檢查＋申請 LI.FI key。存借不只給一間、多平台比出最優解；排名永遠不用抽成（不然最優解變廣告）；不保管不代簽不做借貸本體，導流抽成揭露 gross/net。LI.FI key 需使用者本人登入 Partner Portal 申請（免費），key 只進 Worker Secret 不進聊天/文件/commit。
- 2026-12-27：LI.FI 存款導流抽成上線（0.22.0）：使用者拍板多間比價給最優解、排名不因抽成排前面、我們接導流抽成。fee 與 bridge 一致 10bps（LI.FI fee=0.001 小數、integrator=groundmemo、fee wallet=Base 收款地址，官方文件確認格式與 FeeForwarder 直轉）；只導排名第一平台、無對應 vault 就誠實降級不導流去低名次；LI.FI 自有服務費在 quote 揭露；尚無成交、抽成收入 0 不宣稱。
- 2026-12-27：LI.FI 做完接著做發幣＋智能合約檢查一條龍（使用者拍板）。prediction 仍主軸、發幣第二入口；launch_preflight US$0.01 六軌、contract 做深（B20 角色/GoPlus honeypot/power inventory 只付費完整清單、免費摘要不收回舊欄位）、/launch 通用一鍵頁（本人簽、模擬把關、不代簽）、登記防假幣（registrant 鏈上驗證才算官方、self_declared 不冒充）。免費預覽不打重 API、外部結果快取，守免費額度；host/payTo/既有價格不動。
