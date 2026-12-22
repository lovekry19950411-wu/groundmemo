# 給接手 AI 的規則（AGENTS）

接手這個專案前，先讀完 SPEC.md、PROGRESS.md、DECISIONS.md，再動手。

1. 小步 commit：每完成一個小功能就 commit，訊息寫清楚。不要一次改一大包。
2. 不要重構沒被要求的部分，不要推翻 DECISIONS.md 裡的決策；要改決策先寫理由進 DECISIONS.md。
3. 工作結束更新 PROGRESS.md：做到哪、下一步、卡在哪，附日期。
4. 改規格先改 SPEC.md，再改程式。
5. 任何 key、token、私鑰、助記詞不寫進程式碼、文件或 commit。收款地址是公開資訊可以寫。
6. Cloudflare 帳號內原有其他 AI 的資源（apex-telegram-bridge、mentor-shop-miniapp、apex-stack、reward-gateway-master）只看不動。我們的 Worker 只用 `groundmemo-muse` 這個名稱。
7. 對外文案不給投資建議，不說「安全/可以買」，每份 memo 附非投資建議聲明。
8. 單一資料源失敗要降級回傳並標明缺哪源，不要整支 API 掛掉，也不要用預設值假裝完整。
9. 一次只做一個階段（見 SPEC.md），新想法寫進 PROGRESS.md 的待辦，不要開新 repo。

10. 分支策略（2026-12-22 首次結算里程碑起）：`main` 只放已驗證可部署版本；新功能走 `feature/<名稱>` 分支，驗證（免費版 200、未付款 402、假簽名不結算）通過再合併回 `main`。
