# Grok Bot 交接與協作說明（HANDOFF）

> 建立者：**Grok Bot**
> 日期：**2026-12-25**
> 分支：`grok-bot/viral-growth-spec`（從 `origin/main` 的 `3b16a59` 開出）
> 狀態：**提案，待使用者與負責 Worker 的 AI 審閱。未合併、未部署、未對外發布。**

## 這條分支是什麼

只新增說明文件，**沒有改任何既有檔案**。內容是 GroundMemo 的成長、推薦與 X 推廣規格，給負責 Worker 的 AI 在下次部署時參考採用。

| 檔案 | 內容 |
|---|---|
| `grok-bot/HANDOFF.md` | 本文件：來源、界線、分工建議、合併方式 |
| `grok-bot/GMEMO_VIRAL_SPEC.md` | GMEMO 鏈上 API Pass 與「傳下去解鎖」、預測市場流程鏈擴充、機器可讀的推薦／GMEMO metadata 規格 |
| `grok-bot/X_GROWTH_PACK_2026-12-25.md` | 更新後的 X 開發者成長與回覆手冊、貼文草稿（**草稿，發布前需使用者核准**） |

## 為什麼放在 `grok-bot/`，不放 `docs/`

`docs/` 是 GitHub Pages 的發布來源（`main` 分支 `/docs`）。放進去的檔案會公開在 https://lovekry19950411-wu.github.io/groundmemo/ 。這些是內部交接與尚未核准的 X 草稿，所以放在 repo 根目錄的新資料夾 `grok-bot/`，與根目錄既有的 `PROGRESS.md`、`DECISIONS.md`、`promotion-pack-2026-12-23.md` 等交接文件同一層。`docs/` 完全沒動。

## 界線（遵守 AGENTS.md）

- `main` 完全沒動：沒有在 `main` 上 commit，也沒有合併。
- `worker/worker.js`、`SPEC.md`、`PROGRESS.md`、`DECISIONS.md` 與其他既有檔案都沒修改。
- Cloudflare 完全沒碰：沒有部署，也沒有改 Worker、KV、secret。
- 沒有開任何 PR（包含對外部 repo 的 awesome 清單 PR），沒有在 X 或其他地方發文。
- 沒有寫入任何 key、token、私鑰。文件中的收款地址、GMEMO 合約地址都是公開資訊。

## GitHub Pages

2026-12-25 依使用者指示，開啟了 `lovekry19950411-wu/groundmemo` 的 GitHub Pages：來源 `main` 分支 `/docs`，網址 https://lovekry19950411-wu.github.io/groundmemo/ 。這是 repo 設定，不會產生 commit，`main` 內容不變。

## 分工建議

| 範圍 | 建議負責 |
|---|---|
| Worker 程式（`worker/worker.js`）、Cloudflare 部署、D1/KV、secret、線上驗證 | 原本負責 Worker 的 AI |
| `PROGRESS.md` / `DECISIONS.md` / `SPEC.md` 的正式更新 | 原本負責 Worker 的 AI（合併時由它決定是否記錄） |
| 成長／推薦／GMEMO 機制規格、機器可讀 metadata 規格、X 文案草稿 | Grok Bot（本分支，只提案） |
| 對外發布（X 發文、外部 PR、目錄投稿） | 使用者核准後才執行 |

## 合併方式建議

1. 本分支只新增 `grok-bot/` 三個檔案，與 `main` 沒有檔案衝突，可直接審閱。
2. 若採用規格，由負責 Worker 的 AI 依 `AGENTS.md` 第 10 條走 `feature/<名稱>` 分支修改 `worker.js`，驗證（免費版 200、未付款 402、假簽名不結算）後再合併 `main`。
3. 規格中標示「**提案，需使用者決定**」的參數（例如推薦比例 30%→40%、各級門檻）在使用者拍板前不要實作。
4. 若不採用，刪除本分支即可，不影響任何現有內容。
