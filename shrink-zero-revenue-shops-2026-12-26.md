# 縮編計畫：淘汰沒人付費的店（2026-12-26 晚，使用者更正版）

「減少 0 元」= 沒人付費（外部收入 0）的店逐步放掉，縮編同時擴鏈。免費預覽瘦身是次要，今晚不部署預覽變更（例外揭露見文末）。今晚不刪店、不刪 endpoint、不部署移除。

## 一句話結論
29 間店只有 1 間有真外部收入：prediction 賠率店 6 筆 / 0.012 USDC / 5 位付款者（全 0.002、Base）。其餘 28 間外部收入全 0（代理錢包 0xF353… 自付結算不計）。縮編主軸：留 prediction 一條龍 4 店 + bridge 漏斗當核心擴鏈，其餘分波停止推廣、凍結功能，endpoint 先留著保 Bazaar 保活與 host/payTo，之後再退場。

## 資料與限制（誠實）
- 外部收入重建自紀錄：首批 3 位付款者 2026-12-24 各 0.002（gmemo-first-airdrop-88888.md 有 tx）、第 4 筆回購 12-25、新增 2 筆 prediction 12-25 15:17 與 12-26 06:21，合計 6 筆 / 0.012 / 5 人，多份文件一致寫「全 prediction」。
- 逐店外部付費計數沒有完整歷史帳（漏斗計數 12-25 才上、只存近兩日、含自測與目錄探測）；今天漏斗 settled=2 皆 prediction，與紀錄差 1 以近似計數看待，不宣稱多一筆。
- 自付結算（每店首筆 0.002–0.05）是上架/保活測試，不是需求，全部排除。

## 指標快照（2026-12-26 21:55 台北實查）
- 外部收入：6 筆 / 0.012 USDC / 5 位付款者，全 prediction（/api/status）。
- 今日漏斗（D1 /api/track）：free 86（move 16、gas 13、prediction 12、earn 4、其餘 1–3，多含自測）、quote 6,881（含目錄探測、非買家）、settled 2（prediction）、credit 0。
- 空投表單 0 筆（D1 airdrop_entries）；candidates 2；免費額度帳本 2 列剩 40 次已用 0（承諾不砍）。
- 目錄：CDP Bazaar + PayAI 29/29、x402-trust 29/29、402index 公開 21/29、x402dash 10/29、HIVE402 1/29、Handora 0。
- worker 線上 0.16.7（見文末揭露）、29 店、33 MCP 工具。

## 逐店表（外部付費 / 今日 free / 處置）
| 店 | 價 US$ | 外部付費筆數/收入 | 今日 free | 處置 |
|---|---|---|---|---|
| prediction 賠率 | 0.002 | 6 / 0.012（5 人） | 12 | KEEP 核心，主推+擴鏈 |
| prediction_move 異動 | 0.002 | 0 | 16 | KEEP 核心（軸 attach 測試，兩週停損照 SPEC） |
| prediction_liquidity 流動性 | 0.005 | 0 | 2 | KEEP 核心（同上） |
| prediction_size 倉位 | 0.01 | 0 | 3 | KEEP 核心（同上） |
| bridge quote/status（工具，非 29 店計） | 免費/抽 10bps | 0 成交、0 app fee | — | KEEP 漏斗（跨鏈入口、收入在抽成） |
| seller 賣家盡調 | 0.01 | 0 | 2 | KEEP-B 策略保留：付錢前查賣家與 x402 生態最貼，不主推 |
| gas | 0.002 | 0 | 13 | KEEP-B：類別真需求（Bazaar gas 類付款者多）、高頻引流，不主推 |
| price 代幣價 | 0.002 | 0 | 1 | KEEP-B：高頻基礎資料，留作流量面 |
| base memo 代幣盡調 | 0.05 | 0 | 2 | KEEP-B：原始店、補助敘事、早期索引，凍結不擴 |
| solana memo | 0.05 | 0 | 2 | KEEP-B：Solana pilot 入口之一，凍結不擴 |
| earn | 0.01 | 0 | 4 | KEEP-B：人類漏斗 /earn + Morpho referral 潛力，凍結 |
| grant 小白授權助手 | 0.01 | 0 | 1 | KEEP-B：使用者真痛點實證、服務技能門面，凍結 |
| sign 簽名解讀 | 0.01 | 0 | 2 | DEPRECATE 波2：交易安全身分店，晚一點放 |
| simulate 簽名前模擬 | 0.01 | 0 | 1 | DEPRECATE 波2 |
| allowance 授權檢查 | 0.01 | 0 | 2 | DEPRECATE 波2 |
| tx 交易後驗證 | 0.01 | 0 | 1 | DEPRECATE 波2 |
| bundle 打包 | 0.03 | 0 | 1 | DEPRECATE 波2（prediction bundle 另議，不用這間） |
| weather 天氣 | 0.002 | 0 | 1 | DEPRECATE 波1：完全離軸 |
| package 套件盡調 | 0.01 | 0 | 2 | DEPRECATE 波1：離交易軸 |
| momentum 動能 | 0.01 | 0 | 1 | DEPRECATE 波1 |
| watchlist 觀察清單 | 0.01 | 0 | 1 | DEPRECATE 波1 |
| briefing 簡報 | 0.01 | 0 | 1 | DEPRECATE 波1（串 portfolio+earn 的包裝） |
| dca 計畫包 | 0.01 | 0 | 2 | DEPRECATE 波1：純計算、免費可替代 |
| rebalance 再平衡 | 0.01 | 0 | 3 | DEPRECATE 波1：純計算 |
| guardrail 限額守門 | 0.01 | 0 | 3 | DEPRECATE 波1：純計算 |
| portfolio 持倉 X 光 | 0.01 | 0 | 2 | DEPRECATE 波1 |
| quote 報價滑點 | 0.01 | 0 | 2 | DEPRECATE 波1（prediction liquidity 已承接滑點需求） |
| contract 合約檢查 | 0.01 | 0 | 1 | DEPRECATE 波1 |
| counterparty 對手方 | 0.01 | 0 | 1 | DEPRECATE 波1 |
| rewards 獎勵領取 | 0.01 | 0 | 1 | DEPRECATE 波1 |

合計：KEEP 核心 4 店 + bridge；KEEP-B 策略保留 7 店；DEPRECATE 18 店（波1 13 店、波2 5 店）。

## 逐步放掉的做法（不傷保活）
1. 先停推廣（立刻可做、不需部署）：DEPRECATE 店不再進新目錄送件、不進 outreach/推文/互導提案；既有目錄收錄不主動撤（撤了也沒好處）。
2. 門面降級（下次正常部署批次順帶，不為此單獨部署）：llms.txt / openapi / root 把核心 4 店+bridge 排前，DEPRECATE 店移至尾段或標 legacy；endpoint 與 402 條款原樣保留，host/payTo 不換，Bazaar/PayAI 收錄不動。
3. 功能凍結：DEPRECATE 與 KEEP-B 不再加功能、不修非致命問題；不花代理錢包自付去保活沒人買的店（Bazaar 30 天無結算移除就讓它移除，核心 prediction 的真結算保住 host 活躍）。
4. 退場（30–60 天後、且該店外部付費仍 0）：批次下線 endpoint 前先查目錄保活與既有連結，留 410/說明或保留免費版；一次一波、可回滾。
5. 復活條件：任何 DEPRECATE/KEEP-B 店出現真外部付費，立刻升回 KEEP 並重新推廣（數據說話，不靠感覺）。

## 擴鏈只擴核心
- Solana：prediction 4 店已雙軌收款（ATA 已建），solana memo 同 pilot；其餘不擴。
- Polygon → TON：只給 prediction 4 店 + bridge 新收款入口（同一套店、多開入口），不複製 29 店。順序與時機照既有拍板，等核心 attach/外部量有訊號再開下一鏈，避免把 0 收入複製到新鏈。
- GMEMO 額度/referral 只圍繞核心店推廣；已承諾 20 次額度不砍。

## 例外揭露（0.16.7）
更正訊息（22:03）到達前，本任務已依原指示部署 0.16.7：prediction 免費版剝除誤露的 taker_fee_per_share_usd/breakeven_probability（SPEC 0.16.1 明定付費版才有），D1 分段部署、secrets 5 個保留、sha256 0695c673…f9，線上驗證 version 0.16.7、免費 200 且欄位已剝除、payTo 不變。未刪任何店/endpoint、未改價格條款。是否回滾由使用者決定；回滾需再一次部署，建議保留（修的是規格漏出、非瘦身切分）。免費預覽其餘瘦身提案在 reduce-zero-fee-audit-2026-12-26.md，今晚不執行。
