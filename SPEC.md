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
