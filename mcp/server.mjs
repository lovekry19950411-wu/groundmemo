#!/usr/bin/env node
// GroundMemo MCP server（本機 stdio 版，零依賴）
// 讓 MCP 客戶端（Claude Desktop / Cursor / 其他 agent 框架）把 GroundMemo 當工具調用。
// 工具只打公開免費 API；付費完整版走 x402，說明在 groundmemo_paid_memo_info 工具裡。
// 用法：node mcp/server.mjs（由 MCP 客戶端啟動，不要自己手動打字）
import { createInterface } from "node:readline";

const ORIGIN = process.env.GROUNDMEMO_ORIGIN || "https://groundmemo-muse.lovekry19950411.workers.dev";
const TOOLS = [
  {
    name: "groundmemo_solana_free_memo",
    description: "Free Solana token risk memo: risk score (0-100, higher=riskier), top 3 red flags, price/liquidity, authorities, source trace. Full memo US$0.05 via x402. Informational only, not investment advice.",
    inputSchema: { type: "object", properties: { mint: { type: "string", description: "Solana token mint address (base58)" } }, required: ["mint"] },
  },
  {
    name: "groundmemo_base_free_memo",
    description: "Free Base token risk memo: transparent risk score (0-100, higher=riskier), top 3 red flags, price/liquidity, contract basics, source trace. Full memo US$0.05 via x402. Informational only, not investment advice.",
    inputSchema: { type: "object", properties: { address: { type: "string", description: "Base token contract address (0x + 40 hex)" } }, required: ["address"] },
  },
  {
    name: "groundmemo_paid_memo_info",
    description: "How to buy a GroundMemo full memo via x402 (US$0.05, Base USDC): endpoints and payment terms.",
    inputSchema: { type: "object", properties: { chain: { type: "string", enum: ["solana", "base"] } }, required: ["chain"] },
  },
];

async function callTool(name, args = {}) {
  let url;
  if (name === "groundmemo_solana_free_memo") url = `${ORIGIN}/api/memo/${encodeURIComponent(args.mint || "")}`;
  else if (name === "groundmemo_base_free_memo") url = `${ORIGIN}/api/base/memo/${encodeURIComponent(args.address || "")}`;
  else if (name === "groundmemo_paid_memo_info") url = `${ORIGIN}/`;
  else throw new Error("unknown tool: " + name);
  const r = await fetch(url);
  const data = await r.json();
  if (name === "groundmemo_paid_memo_info")
    return args.chain === "base" ? data.base_paid_full_memo : data.paid_full_memo;
  if (!r.ok) throw new Error(data.error || ("http_" + r.status));
  return data;
}

process.stdout.on("error", () => process.exit(0));
const send = (obj) => process.stdout.write(JSON.stringify(obj) + "\n");
const rl = createInterface({ input: process.stdin });
rl.on("line", async (line) => {
  if (!line.trim()) return;
  let rpc;
  try { rpc = JSON.parse(line); } catch { return; }
  const reply = (result) => send({ jsonrpc: "2.0", id: rpc.id ?? null, result });
  if (rpc.method === "initialize") {
    reply({
      protocolVersion: rpc.params?.protocolVersion || "2025-03-26",
      capabilities: { tools: {} },
      serverInfo: { name: "groundmemo", version: "0.3.0" },
      instructions: "GroundMemo token due-diligence for AI agents. Free Solana/Base risk memos; full memos US$0.05 via x402. Informational only, not investment advice.",
    });
  } else if (rpc.method === "tools/list") {
    reply({ tools: TOOLS });
  } else if (rpc.method === "tools/call") {
    try {
      const out = await callTool(rpc.params?.name, rpc.params?.arguments || {});
      reply({ content: [{ type: "text", text: JSON.stringify(out, null, 2) }], structuredContent: out, isError: false });
    } catch (e) {
      reply({ content: [{ type: "text", text: String(e && e.message ? e.message : e) }], isError: true });
    }
  } else if (rpc.method === "ping") {
    reply({});
  } else if (rpc.id !== undefined) {
    send({ jsonrpc: "2.0", id: rpc.id, error: { code: -32601, message: "Method not found: " + rpc.method } });
  }
});
