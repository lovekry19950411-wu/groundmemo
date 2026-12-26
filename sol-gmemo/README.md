# SPL GMEMO 發行指令包（待 SOL 到帳＋使用者簽名）

規格見 `../sol-gmemo-token-plan-2026-12-26.md`。私鑰永不進聊天/repo；
以下由持有使用者 Solana 錢包的環境執行（或助理備好未簽名交易、使用者錢包確認）。

## 0. 前置
- 使用者 Solana 錢包 `9EsvfmCkDDq3XYbx7D4oxmRDiM7UcH8qkJgnYRUQe2e3` 有 >=0.02 SOL
- metadata.json 已發布到 Pages：`https://lovekry19950411-wu.github.io/groundmemo/gmemo-sol-metadata.json`
- 先 devnet 演練整套，驗證 worker 餘額查詢，再上主網

## 1. 建 mint（classic SPL，9 decimals，不設 freeze）
```bash
spl-token create-token --decimals 9
# 記下輸出的 mint 地址 = 官方 GMEMO_SOL_MINT
spl-token create-account <MINT>
```

## 2. Metaplex metadata
用 Metaplex Token Metadata create（name=GroundMemo, symbol=GMEMO,
uri=上面 metadata.json 網址，update authority=使用者錢包）。
成本：metadata 帳戶租金約 0.00189 SOL + Metaplex create 費 0.01 SOL。

## 3. 鑄首批 500 萬（從 Base 空投池切分）
```bash
spl-token mint <MINT> 5000000
spl-token supply <MINT>   # 驗證 5000000
spl-token display <MINT>  # 驗證 mint authority=使用者錢包、freeze authority=None
```
同日 Base 鎖倉：管理員錢包轉 5,000,000 Base GMEMO 到公開儲備地址，記錄 tx。

## 4. 上線同步
- worker `GMEMO_SOL_MINT` 填官方 mint → 部署 → gmemo/check Sol 版驗真餘額
- llms/openapi/X 公布官方 mint；白皮書附錄補跨鏈供應對帳表
- 首批空投：`spl-token transfer --fund-recipient <MINT> 88888 <收件地址>`
  （每位新客 ATA 租金約 0.00075 SOL）＋種 20 次額度帳本

## 5. Base App 連接（2026-12-26，0.16.4 已部署）
使用者 Sol 錢包在 Base App 內，鑄造頁主路線已改 Coinbase Wallet SDK
`preference:{options:"all"}` + Wallet Standard（smartWalletOnly 只支援 EVM，
不可用）。開 https://groundmemo-muse.lovekry19950411.workers.dev/mint-sol-gmemo
按「用 Base App 連接 Solana」，選 Coinbase Wallet/Base App，不要選 Smart Wallet。
