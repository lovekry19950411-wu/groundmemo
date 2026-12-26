# 分發尾巴狀態（2026-12-26 晚間實查）

## 已完成（本輪）
- x402dash 5→10/29 verified（本批 price/weather/seller/earn/base memo，逐間 201）。
  證據：`GET https://api.x402dash.com/v1/providers?q=groundmemo` endpoint_count=10。
  剩 19 間，免費額度 5/小時，隔 1 小時一批依序送 `POST https://api.x402dash.com/v1/register`
  （url+name+description+category=finance+tags，格式照 channels-push §3）：
  批次3 solana memo、package、sign、simulate、allowance；
  批次4 portfolio、rebalance、guardrail、quote、tx；
  批次5 bundle、momentum、dca、briefing、watchlist；
  批次6 contract、counterparty、rewards、grant。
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
