# GroundMemo MCP 包裝（給 AI 代理人當工具用）

## 這是什麼
MCP（Model Context Protocol）是 AI 客戶端調用外部工具的標準介面。
接上 GroundMemo 後，AI 在對話中就能自己查 Solana / Base 代幣風險，不用人貼連結。

## 兩個接法（二選一）

### A. 遠端版（推薦，免安裝）
MCP endpoint：`https://groundmemo-muse.lovekry19950411.workers.dev/mcp`
支援 Streamable HTTP 的客戶端把這個 URL 加進 MCP 設定即可。

### B. 本機版（stdio，零依賴，只要 Node）
```json
{
  "mcpServers": {
    "groundmemo": {
      "command": "node",
      "args": ["/path/to/groundmemo/mcp/server.mjs"]
    }
  }
}
```

## 有哪些工具
| 工具 | 做什麼 | 費用 |
|---|---|---|
| `groundmemo_solana_free_memo` | 查 Solana 代幣：風險分數、前三紅旗、價格流動性、權限、來源 | 免費 |
| `groundmemo_base_free_memo` | 查 Base 代幣：風險分數、前三紅旗、價格流動性、合約基本面、來源 | 免費 |
| `groundmemo_paid_memo_info` | 說明怎麼用 x402 買完整版（holders、LP、全部紅旗、逐項理由） | 完整版 US$0.05/份，Base USDC |

## 注意
- 免費工具只打公開 API，不需要 key、不需要錢包。
- 付費完整版要 agent 自己有 x402 錢包簽名付款，MCP 工具不代付、不碰私鑰。
- 所有回傳都是風險訊號，不是投資建議；分數低不代表安全。
