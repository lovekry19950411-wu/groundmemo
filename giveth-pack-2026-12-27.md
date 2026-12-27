# Giveth 募資申請包（2026-12-27 已發布）

## 結論
- **可以申請、免費**：Giveth 建專案不用審核、不用錢，Google/email 登入，發布後立刻能收捐款，平台零抽成。捐款直接進專案收款地址。
- **Winter QF 這輪進不去**：75,000 USDC 配捐池，2026-12-16 到 2027-01-10，但提名已於 2026-12-22 截止，且只有 GIVbacks eligible 專案能被 Givers NFT 持有人提名。我們現在建專案是為下一輪鋪路＋平常收捐款。
- **GIVbacks 資格**：專案發布後另行申請。條件：官方帳號公開貼文連結到 Giveth 專案（證明歸屬）、有實際行動紀錄、有聲譽抵押（不需非營利登記）、提供公共財（非排他、非競爭）。捐款者捐 ≥US$5 拿抽獎券。審核有 backlog，要定期發專案更新保資格。
- **紅線**：絕不提供 GMEMO／額度／任何回報換捐款——給捐款者商品或服務換捐款會被取消資格。文案不提空投、不提幣價。

## 流程（使用者一步）
1. 開 https://giveth.io → 右上 Sign In → Continue with Google（用 lovekry19950411@gmail.com）
2. 點 Create a project → Manual Edit（不要讓 AI 助手亂寫）
3. 照下面逐欄貼上，圖片上傳太陽圖或支線圖
4. Project Preview 檢查 → Publish Project
5. 發布後：X @OpenBotHQ 和 GitHub README 貼公開連結回 Giveth 專案（GIVbacks 歸屬證明），再從專案頁 banner 申請 GIVbacks Eligibility
- 收款地址：新版 Giveth 自動建立、綁 Google 登入，七條鏈（Ethereum/Optimism/Gnosis/Polygon/Arbitrum/Base/Celo）同一地址，不用填錢包。提領時用同一 Google 登入 Withdraw，轉到自己的 Base 錢包。**不要把私鑰給任何人，登入就是控制權，Google 帳號要開兩步驟驗證。**
- 注意：改名或改描述會送回審核、暫時下架搜尋，所以一次寫對再發布。

## 逐欄文案（英文照貼）

**Project name**（3–55 字）
```
GroundMemo — Open Checks for AI Agents
```

**Description**（至少 1,200 字元）
```
AI agents are starting to move real money onchain, and most of them transact blind. A prediction-market agent bets without checking whether the odds moved, whether the market is deep enough to exit, or whether its position size is sane. A trading agent signs without checking the counterparty. When agents lose money this way, it is rarely because the strategy was wrong — it is because nobody checked before the transaction.

GroundMemo is the check layer before the transaction. We run 30 live pay-per-call API shops that AI agents call over the x402 protocol, paid in USDC per call, each with a free preview first. Our core is a prediction-market workflow: one call returns odds, odds movement, liquidity and exit depth, and a position-size guardrail, ending in a single verdict and a next action. A monitor branch watches open positions and advises hold, trim, or exit. The prediction core accepts USDC on six chains — Base, Solana, Polygon, Arbitrum, World Chain, and Monad — and our bridge quotes move USDC between those chains with a disclosed 10 bps fee. GroundMemo never custodies funds and never signs for users.

The public-good part is the open layer anyone can reuse for free: three MIT-licensed repositories — a prediction-check skill that teaches agents when and how to check before betting, an AgentKit provider that exposes the checks as agent actions, and a zero-dependency starter that runs the full flow end to end. Free previews need no API key and no signup, so any builder can inspect exactly what a check returns before paying anything. If a data source is missing, our memos say so instead of guessing.

We report small numbers exactly. External agents have paid for 6 calls totaling 0.012 USDC from 5 distinct payers so far, all on Base, including repeat purchases. Our shops are listed 29/29 in both the CDP and PayAI x402 catalogs. This is early, and we say so.

GroundMemo is built by a solo founder, WU SHENG PING, in Taoyuan, Taiwan, working with AI agents as the execution team under his direction and review. No company is incorporated yet; the goal is to prove repeat external demand first.

Donations fund the open layer: hardening the open-source skill, provider, and starter with documentation, worked examples, and tests; keeping free previews running for every builder; and publishing honest settlement and usage records so the agent ecosystem can see what pre-transaction checking actually gets used for. Donations are not exchanged for tokens, credits, or any return — this page exists so people who want safer agent transactions can support the open tooling directly.

Storefront: https://lovekry19950411-wu.github.io/groundmemo/
Live API: https://groundmemo-muse.lovekry19950411.workers.dev
GitHub: https://github.com/lovekry19950411-wu/groundmemo
Open layer: https://github.com/lovekry19950411-wu/groundmemo-prediction-skill · https://github.com/lovekry19950411-wu/groundmemo-agentkit-provider · https://github.com/lovekry19950411-wu/prediction-agent-starter
X: https://x.com/OpenBotHQ
```

**Image**：太陽圖 `roadmap-sun-2026-12-27.png`（六鏈版）為主圖，支線圖 `branch-map-2026-12-27.png` 為輔。注意圖上中文，捐款者多為英文圈——發布前建議做英文版太陽圖再上傳。

**Category**：Technology / Open Source（以表單實際選項為準）

## 前端展示連結檢查（2026-12-27 實查，只讀未改）
連結活著、能開，但內容停在舊版，捐款者視角的缺口：
1. 標題和內文寫「29 shops、Base only」，實際已 30 店、六鏈收款——捐款者看不到擴鏈成果。
2. 誠實數字寫「4 external paid calls, 0.008 USDC」，實際 6 筆 / 0.012 / 5 人，數字過時反而顯得沒更新。
3. MCP 工具寫 31，實際 35；workflow 套餐 0.015、monitor 支線 0.005、bridge 10 bps 全沒提，頁面還寫四步分開買 0.019。
4. 沒有捐款／支持入口，也沒有開源公共財敘事（skill/provider/starter 連結不在首屏）。
5. GMEMO 空投區塊在首屏——Giveth 捐款者點進來看到空投，容易誤會捐款換幣，建議捐款流量進來前把空投區塊下移或加註與捐款無關。
修法：在 repo 改 index.html 標題/meta/首屏數字與六鏈敘事（另一代理正在推 git，本輪未動檔案避免衝突，列此清單待其完成後改）。

## 同類平台（一句話）
- **Gitcoin Grants**：2025-10 GG24 後無新輪次，轉向地方社群基金，現在無從申請。
- **Octant**：Epoch 13 已結束、Epoch 14 無日期；要可驗證用戶＋開源核心＋KYC/KYB，之後再看。
- **Karma GAP**：不是募資平台，是補助成果追蹤／聲譽頁，可免費建專案頁累積紀錄，幫之後申請背書，不直接收捐款。

## 來源（2026-12-27 查）
- docs.giveth.io/createproject、/givbacks、/projectverification、Winter QF guide（for-projects / faq）
- web3grant.com QF 與補助清單（2026-12-24 更新）

## 發布狀態（2026-12-27）
- 已發布：https://giveth.io/project/groundmemo-open-checks-for-ai-agents （Active、捐款開啟、listing Not Reviewed）
- 前端 Support 區塊與 README 已接連結。下一步：明日 X 日更貼連結（GIVbacks 歸屬證明）、申請 GIVbacks 資格、定期發專案更新。
