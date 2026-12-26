# 分發尾巴狀態（2026-12-27 清晨更新）

## 已完成（本輪）
- x402dash 10→15/29 verified（2026-12-27 清晨本批 solana memo、grant、sign、
  simulate、allowance，逐間 201 verified=true；前批 5→10 為
  price/weather/seller/earn/base memo）。
  證據：`GET https://api.x402dash.com/v1/providers?q=groundmemo` endpoint_count=15
  （查詢端點慢，約 23 秒才回；register POST 本身正常）。
  選店理由（縮編計畫）：prediction move/liquidity/size 已在前 10 間內；
  prediction workflow `/api/prediction/workflow/check/full` 線上實查 404
  （本機已實作、未部署），不可註冊，部署後優先補送；bridge quote/status
  為免費端點（非 x402 402），不適用 x402dash 註冊。本批因此取 KEEP-B 剩餘
  solana memo、grant，加 DEPRECATE 波2 的 sign/simulate/allowance，
  未送任何 DEPRECATE 波1 店（package 已跳過）。
  剩 14 間未註冊：tx、bundle（波2）＋波1 12 間（package、portfolio、
  rebalance、guardrail、quote、momentum、dca、briefing、watchlist、
  contract、counterparty、rewards）。依縮編「波1 停推廣」，
  下一批最多只送 tx、bundle（＋workflow 若已部署），其餘等決策，
  不要照舊批次表全送。免費額度 5/小時，`POST https://api.x402dash.com/v1/register`
  （url+name+description+category=finance+tags，格式照 channels-push §3）。
  付費 URL 皆在 worker `/.well-known/x402` resources 清單（29 條）。
- MCP Registry 0.7.1 已發布（server.json 推 main 3ce8d72 → workflow OIDC 自動 publish，
  Registry 查 0.7.1 isLatest=true；icon 192/1024 皆 200）。
  線上 MCP 33 工具全帶 annotations。mcptry 待重查計分（原 89/100）。

## 卡住（需瀏覽器/本人，一步）
1. awesome-x402 PR：PAT 403（試一次停手）。瀏覽器登入 GitHub 開
   https://github.com/xpaysh/awesome-x402/compare/main...lovekry19950411-wu:add-groundmemo?expand=1
   按 Create pull request（標題 Add GroundMemo，內文見 awesome-x402-submission.md 更新要點）。
2. x402.eco PR：PAT 403（試一次停手）。瀏覽器開
   https://github.com/shawnhvac/x402eco-website/compare/main...lovekry19950411-wu:x402eco-website:add-groundmemo?expand=1
   按 Create pull request（標題 feat(ecosystem): add GroundMemo，內文在 exposure-submit-pack §1）。
3. HIVE402 其餘 9 間：瀏覽器開 https://hive402.scriptmasterlabs.com/apply
   逐間貼 hive402-listing.md 第 2–10 間付費 URL，勿勾 OMNIGATE（direct 0%）。
   MCP 路徑先前 403 明示 Do not retry，不要走。
4. mcptry claim（+5）：本人 GitHub 登入
   https://mcptry.com/claim/io.github.lovekry19950411-wu/groundmemo 按 claim。
5. Handora：需使用者在場核准註冊 POST（先查 sellers 防重複），計畫 handora-listing.md 先上 10 間。

## 等審核（無動作）
- aiagents.org：202 queued for editorial review，公開搜尋查不到，未上線。
- YourAITools：x402 版 sub_tkuniba2qw pending_review、MCP 版 sub_tzejm5pbem screening，未上線。
- 402index.io：公開 21/29，缺 8 間 pending review（seller/grant/contract/counterparty/portfolio/bundle/allowance/simulate）。
