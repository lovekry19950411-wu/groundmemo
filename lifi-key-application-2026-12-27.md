# LI.FI Partner Portal key 申請包（2026-12-27 備好，待使用者登入送出）

## 為什麼
earn_compare 存款導流抽成走 LI.FI Composer（integrator fee 自訂、一家通吃 Aave/Morpho/Euler/Fluid/Spark/Yearn 等存款）；Earn 資料 API 也要同一把 key。核心 quote 無 key 也能用，但 fee 需要 Partner Portal 設定 fee wallet，否則 quote 帶 fee 會被拒（error 1011）。

## 使用者一步（約 5 分鐘）
1. 開 https://portal.li.fi/ → Sign up / Log in（用 lovekry19950411@gmail.com 註冊；若問公司，填 solo founder / no company yet，不要編造）。
2. 建立 integration / project，欄位照貼：
   - Project / integrator name: `groundmemo`（integrator id 只能英數與 -_.，最多 23 字）
   - Website: https://lovekry19950411-wu.github.io/groundmemo/
   - Description: GroundMemo is a pre-transaction check API for AI agents (x402 pay-per-call). We compare deposit rates across lending platforms and route deposits via LI.FI Composer with a disclosed integrator fee. No custody; users sign themselves.
   - Use case: Earn vault discovery + Composer deposit routing for agent USDC deposits across Base/Solana/Polygon/Arbitrum/World/Monad.
   - Fee wallet (收款地址，公開地址可填): Base/EVM 0xc97785f7eeabaffde32436842ad4824cb4141f8b
3. 產生 API key 後，**不要貼進聊天**。直接放進 Cloudflare Worker Secret：
   - 開 https://dash.cloudflare.com/ 登入 → 左側 Workers & Pages → 點 `groundmemo-muse` → 上方 Settings 分頁 → Variables and Secrets 區塊 → Add → Type 選 Secret → Variable name 填 `LIFI_API_KEY` → Value 貼 key → Deploy/Save。
   - 位置提醒：Secret 在 Settings 頁中段、Variables 列表下方；不要填成一般 Text variable（會明文顯示）。
4. 放好後跟助理說「LI.FI key 放好了」，助理接 Earn 資料＋Composer 導流（fee 先設 10bps 與橋一致，quote 內揭露 gross/net），部署驗證，不用再登入。

## 注意
- key 是秘密：不進聊天、文件、commit、前端。只進 Worker Secret。
- 費率/條款以 portal 顯示為準；若出現付費方案要求，先停下回報，不要刷卡。
- 申請前 earn_compare next_action 誠實標 placeholder、不收存款抽成。
