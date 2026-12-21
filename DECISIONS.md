# 決策紀錄（DECISIONS）

- 2026-12-22：方向定為 AI agent 可調用服務（x402 按次付費），對齊使用者原本想做的 AI 代理自主、工作流、複製模板。先完成一間店再連鎖，不三個建議同時開工。
- 2026-12-22：定價 US$0.05/份完整 memo 起步。理由：純分數免費到處都是，先驗證有人付，內容加厚再漲。
- 2026-12-22：收款走 Base USDC，地址 0xc97785f7eeabaffde32436842ad4824cb4141f8b（使用者 Base app EVM 錢包，先用個人錢包，代理專用包之後再建；有收入再分給 Muse 自建錢包）。World 地址 0x8bfe4647304e9564c48f4457e5082275f200042f 保留給 World 分店。
- 2026-12-22：部署用 Cloudflare 免費層，Worker 名稱 `groundmemo-muse`。帳號內原有其他 AI 搭建的資源（Workers: apex-telegram-bridge, mentor-shop-miniapp；Pages: apex-stack, reward-gateway-master）只看不動。
- 2026-12-22：資料層改 RugCheck + DexScreener + GoPlus 三源免費版，拿掉 CoinGecko Pro 黑客松 key 依賴（會過期、商用條款風險）。
- 停損：上線+目錄+推廣滿 6 週付費仍為 0 且免費查詢沒成長，轉建議三（Reward Gateway 賣服務）。
- 安全原則：助記詞/私鑰永不提供給任何 AI；轉出由使用者手機操作；任何 key/token 不寫進程式碼或文件。
