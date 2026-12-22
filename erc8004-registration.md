# ERC-8004 身分註冊步驟（GroundMemo，待使用者手機簽名）

狀態（2026-12-22）：**尚未註冊**。這份文件只是步驟說明；Muse 不代替簽名、不花錢。註冊要送一筆 Base 主網交易（gas 由使用者錢包付，通常很小額），需使用者本人用手機錢包確認。

## 這是什麼

ERC-8004（Trustless Agents）是給 AI agent 的鏈上身分/聲譽標準。Identity Registry 是一個 ERC-721 合約：註冊後拿到一個 `agentId`（NFT），它的 `agentURI` 指向我們的註冊 JSON，宣告 MCP 與 x402 服務。好處：從「一個付費 API」變成「有鏈上身分、可被探索工具發現的 agent 服務」，對補助敘事也有幫助。Validation（驗證）層規格還在修訂，先不要押。

## 官方合約地址（查證來源）

來源：官方 repo `erc-8004/erc-8004-contracts` README 的 Contract Addresses（2026-12-22 查證）。

| 網路 | 合約 | 地址 |
|---|---|---|
| Base 主網（chainId 8453） | IdentityRegistry | `0x8004A169FB4a3325136EB29fA0ceB6D2e539a432` |
| Base 主網（chainId 8453） | ReputationRegistry | `0x8004BAa17C55a88189AE136b182e5fdA19dE9b63` |
| Base Sepolia（測試網） | IdentityRegistry | `0x8004A818BFB912233c491871b3d84c89A494BD9e` |

註冊只用到 IdentityRegistry。我們的 agentRegistry 字串會是：
`eip155:8453:0x8004A169FB4a3325136EB29fA0ceB6D2e539a432`

## agentURI 註冊 JSON（已上線）

已部署在 worker，註冊時直接用這個網址當 agentURI：

```
https://groundmemo-muse.lovekry19950411.workers.dev/.well-known/agent-registration.json
```

內容（2026-12-22 上線版，`registrations` 先空著，註冊拿到 agentId 後由 Muse 補上並重新部署，這同時完成規格的 endpoint domain verification）：

```json
{
  "type": "https://eips.ethereum.org/EIPS/eip-8004#registration-v1",
  "name": "GroundMemo",
  "description": "Token due-diligence memo API for AI agents: Solana and Base token risk memos (free quick check; full memo US$0.05 via x402 in Base USDC). Informational only, not investment advice.",
  "image": "https://groundmemo-muse.lovekry19950411.workers.dev/favicon.svg",
  "services": [
    { "name": "web", "endpoint": "https://groundmemo-muse.lovekry19950411.workers.dev/" },
    { "name": "MCP", "endpoint": "https://groundmemo-muse.lovekry19950411.workers.dev/mcp", "version": "2025-03-26" },
    { "name": "x402", "endpoint": "https://groundmemo-muse.lovekry19950411.workers.dev/.well-known/x402" }
  ],
  "x402Support": true,
  "active": true,
  "registrations": [],
  "supportedTrust": ["reputation"]
}
```

## 使用者手機簽名步驟（約 3 分鐘）

前置：手機錢包（Base app 或 MetaMask）裡要有收款地址 `0xc97785f7eeabaffde32436842ad4824cb4141f8b`，且該地址在 Base 上有一點 ETH 付 gas（沒有的話先轉一點點，金額很小；不要把助記詞/私鑰給任何人，包括 Muse）。

建議用哪個錢包註冊：用收款地址註冊最單純——註冊當下合約會自動把 `agentWallet` 設成註冊者地址，正好等於收款地址，不用再做 setAgentWallet 的額外簽名。

1. 手機瀏覽器打開 BaseScan 的合約頁（Write Contract）：
   `https://basescan.org/address/0x8004A169FB4a3325136EB29fA0ceB6D2e539a432#writeContract`
   （若在錢包 App 內建瀏覽器開，連接會比較順。）
2. 按「Connect to Web3」，選你的錢包，確認連的是 **Base 主網**、地址是 `0xc97785f7eeabaffde32436842ad4824cb4141f8b`。
3. 找到 `register` 函數（有一個 string 參數的那個：`register(string agentURI)`；不要選無參數版，也不用帶 metadata 的版）。
4. 在 agentURI 欄位貼上：
   `https://groundmemo-muse.lovekry19950411.workers.dev/.well-known/agent-registration.json`
5. 按 Write，錢包會跳出確認：檢查合約地址是 `0x8004A169FB4a3325136EB29fA0ceB6D2e539a432`、網路是 Base、金額是 0 ETH（只有 gas）。確認送出。
6. 交易成功後，把交易 hash（tx）貼給 Muse。Muse 會：查 `Registered` 事件拿到 `agentId` → 把 `registrations: [{ agentId, agentRegistry: "eip155:8453:0x8004A169FB4a3325136EB29fA0ceB6D2e539a432" }]` 補進 worker 的 agent-registration.json 並部署 → 驗證 `tokenURI(agentId)` 與 `getAgentWallet(agentId)` → 寫進 PROGRESS/MILESTONES。

## 注意

- 這筆交易只是鑄造身分 NFT，不會轉走任何 USDC/ETH（只有 gas）。若錢包顯示要轉出資產，停下來截圖問 Muse。
- 身分 NFT 在誰的錢包，誰就是 agent owner；之後可轉移，但轉移會清空 agentWallet 需重新驗證。先放收款錢包不要動。
- 之後若想改註冊 JSON 內容，改 worker 部署即可，不用再上鏈；只有換 agentURI 網址才需要再送 `setAgentURI(agentId, newURI)` 一筆。
- 聲譽（ReputationRegistry 的 giveFeedback）是別人給我們評價用的，註冊完不用自己做任何事；自己不能給自己評價（合約擋 self-feedback）。

## 附帶一筆免費簽名（順手做，零 gas）：discovery ownershipProof

x402scan/AgentCash 的 ownershipProofs 需要收款錢包對網站 origin 做一次 `personal_sign`（純簽名訊息，不上鏈、不花 gas、不授權轉帳）。要簽的訊息就是這一行（不要加斜線或路徑）：

```
https://groundmemo-muse.lovekry19950411.workers.dev
```

簽完把簽名（0x 開頭的 hex）貼給 Muse，Muse 會放進 `/openapi.json` 的 `x-discovery.ownershipProofs` 與 `/.well-known/x402` 的 `ownershipProofs` 並部署驗證。簽名工具可用錢包 App 內的簽名功能或 Etherscan 的 verified signature 工具；不確定就等 Muse 一步步帶，不要在來路不明的網站簽任何東西。
