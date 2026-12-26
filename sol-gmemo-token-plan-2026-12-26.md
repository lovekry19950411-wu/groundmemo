# SOL 版 GMEMO 製作方案（2026-12-26）

## 先回答使用者的疑問

「免費額度這樣兩邊不就不一樣、沒有 AI 能收到幣幫我們使用持有」——對，帳本額度只是過渡：
它只能在我們自己的店裡扣次數，AI 錢包裡看不到幣、不能轉給別的 AI、不能拿去別的 Solana
程式用、瀏覽器也查不到。所以正式解法是真的在 Solana 發一顆 SPL GMEMO，讓 Sol 的 AI
跟 Base 的 AI 一樣：錢包裡真的有幣、持有觸發額度/級距、可以轉、可以被別的工具讀到。
帳本只負責發行前這段空窗，不當長期答案。

## 兩邊一樣是什麼意思（同等待遇清單）

| 項目 | Base GMEMO（已發行） | Solana GMEMO（本方案） |
|---|---|---|
| 名稱/符號 | GroundMemo / GMEMO | 同 |
| 空投金額 | 88,888（開發者級） | 同 88,888 |
| 免費額度 | 20 次 US$0.002 高頻店、自動套用 | 同 20 次（prediction/prediction_move，Sol 付款） |
| 持幣級距 | 1萬=10%、10萬=30%、100萬=50%（折扣未啟用） | 同級距、同未啟用狀態 |
| 查詢 | `/api/gmemo/check?address=<Base>` | 同一支，帶 Sol 地址回 Sol 版 |
| 推薦 30% | `?ref=<Base 錢包>` | 先沿用 Base 錢包記帳，Sol 原生 ref 隨發行後補 |
| 流動性池 | 無，不宣稱可換回 | 無，同樣不宣稱 |

## 幣怎麼做（規格定案）

- **標準：classic SPL Token + Metaplex metadata。** Solana 官方指引：簡單同質化幣用標準
  SPL，相容錢包/索引/場所最廣；Token-2022 支援廣但非全面。我們不需要 transfer fee/
  hook/凍結等擴充，不為省一點租金犧牲相容性（Token-2022 metadata 版約省 0.01 SOL，
  列備選，使用者若優先省錢可改，但發行後不能換標準）。
- **decimals 9**（Solana 慣例；Base 是 18，整數顆數相同，88,888 就是 88,888）。
- **mint authority = 使用者 Solana 錢包** `9EsvfmCkDDq3XYbx7D4oxmRDiM7UcH8qkJgnYRUQe2e3`；
  **freeze authority 不設**（沒人能凍結持有者，跟 Base SEIZE 無人持有同精神）；
  metadata update authority 同使用者錢包，metadata 內容見 `sol-gmemo/metadata.json`。
- **供應與背書（不增發稀釋）**：Base 已鑄 1 億（空投池 5,000 萬＋流動性份額 5,000 萬）、
  cap 10 億。SPL 首批只鑄 **500 萬**，從空投池切分：鑄造同日把等量 500 萬 Base GMEMO
  從管理員錢包轉入公開標記的儲備地址鎖定（不再發放），跨鏈流通總量不變。
  之後每批增鑄都要先鎖等量 Base 幣並公開對帳（Sol supply ≤ Base 鎖倉量），
  儲備地址與兩邊 supply 寫進 gmemo/check 與白皮書附錄，任何人可驗。
  兌回：無池期間不承諾市場換回；官方批次 1:1 換回 Base（燒/回收 SPL、釋放鎖倉）
  列為營運流程、收實際 gas，不當流動性宣傳。池子要等兩邊都有量再議，不先配。
- **分發**：照 Base 首批模式——已付費的 Sol 外部付款者直接空投 88,888 到其錢包
  （ATA 不存在時發送方付租金建格，約 0.00075 SOL/人，2026-12-26 實查租金），
  附 memo 指令寫 `GMEMO:prediction-flow+refer30`，同時種 20 次額度帳本。
  大規模 opt-in 分發之後可用 Solana Rewards Program（merkle claim，官方、已審計），
  前提是先有這顆 SPL 幣。
- **防假幣**：官方 mint 發行後立刻公布在 llms.txt、openapi、`/api/gmemo/check`（Sol 版
  回 mint 欄位）、X 公告；發行前 gmemo/check 明寫 not_issued 並警告不要收任何 Sol GMEMO。

## 成本（2026-12-26 主網實查租金，非估計）

- mint 帳戶（82 bytes）租金 0.00054075 SOL
- 自己 ATA（165 bytes）租金 0.000754475 SOL
- Metaplex metadata 帳戶（607 bytes）租金 0.001892625 SOL＋Metaplex create 費 0.01 SOL
- 交易費每簽名 0.000005 SOL，整套約 5 簽
- **合計約 0.0132 SOL**（租金是押金、關帳可退；Metaplex 費不退）
- 之後每空投一位新客：ATA 租金約 0.00075 SOL＋交易費

卡點：使用者 Solana 收款錢包目前 **0 SOL**（USDC 格已建、餘額 0.022246 USDC）。
發行前要先進一筆小額 SOL（建議 0.02 SOL 連同首批空投租金緩衝）。
進 SOL 的方式三選一、使用者拍板：(1) 交易所提 SOL 到收款地址；
(2) 用我們新上的 bridge_quote 把 Base USDC 換橋成 SOL（Relay 支援 USDC→SOL，
固定費照報價揭露）；(3) 等 Sol 外部收入/補助進來再說。
在 SOL 到帳前不鑄造、不宣稱 Sol 版已發行。免費原則下這 0.0132 SOL 是發行必要成本，
金額先講清、使用者點頭才動，不自己橋錢（Sol 線先不結算的拍板不變）。

## 執行步驟（SOL 到帳後，一次做完）

1. devnet 演練整套（建 mint→metadata→鑄 500 萬→空投測試地址→worker 查餘額），免費。
2. metadata.json 發布到 Pages 門面（`docs/gmemo-sol-metadata.json`），圖用既有 GMEMO logo。
3. 主網：使用者錢包簽名建 mint（指令包在 `sol-gmemo/README.md`，助理備好、使用者只確認；
   私鑰永不進聊天/程式）。鑄 500 萬進使用者 ATA，freeze 不設。
4. Base 鎖倉：500 萬 Base GMEMO 轉儲備地址，tx 公開記錄。
5. worker 填 `GMEMO_SOL_MINT` 部署：gmemo/check 回真餘額/級距、額度自動套用改查
   SPL 餘額 >=10,000、llms/openapi 公布官方 mint。
6. 首批空投 Sol 已付費客（若有）＋X 英文公告（誠實：no pool yet、1:1 backed、
   same terms as Base）。鏈上驗證 supply/authority/餘額後才宣稱發行完成。

## 已先做好的（0.16.2，不等發行）

- bridge_quote / bridge_status 上線（Relay 10bps，見 crosschain-bridge-integration 報告）。
- Sol payer 額度帳本 `solana:<addr>`＋prediction 付款自動套用、loyalty 回應、
  airdrop_candidate 自動記錄、`gmemo/check` 支援 Sol 地址（誠實 not_issued）。
- SPL 餘額查詢函式已預埋（`gmemoSolBalanceOf`），填 mint 即生效。

## 紅線

不保管他人資金/私鑰、不代簽發行（使用者錢包簽）、不承諾收益/價格/可換回市場、
增鑄必先鎖等量 Base 幣並公開對帳、官方 mint 只認 gmemo/check 公布的那顆。
