// Generates /tmp/cf-deploy.json for: /opt/hatch/bin/cloudflare execute --arguments-json "$(cat /tmp/cf-deploy.json)"
// Deploys worker/worker.js to groundmemo-muse ONLY, keeping existing secret_text/plain_text bindings.
// Aborts inside the script if CDP secrets are missing before or after deploy. Never prints secret values.
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
const code = readFileSync(new URL("./worker/worker.js", import.meta.url), "utf8");
const js = `async () => {
  const name = "groundmemo-muse";
  const secBefore = await cloudflare.request({method:"GET", path:\`/accounts/\${accountId}/workers/scripts/\${name}/secrets\`});
  const namesBefore = (secBefore.result||[]).map(x=>x.name);
  for (const n of ["CDP_API_KEY_ID","CDP_API_KEY_SECRET"]) if (!namesBefore.includes(n)) throw new Error("missing secret before deploy: "+n+" have="+namesBefore.join(","));
  const settings = await cloudflare.request({method:"GET", path:\`/accounts/\${accountId}/workers/scripts/\${name}/settings\`});
  const compat = settings.result?.compatibility_date || "2026-01-01";
  const b64=${JSON.stringify(gzipSync(code).toString("base64"))}; const bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)); const workerCode=await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
  const metadata = { main_module: "worker.js", compatibility_date: compat, keep_bindings: ["secret_text", "plain_text"] };
  const form = new FormData();
  form.append("metadata", new Blob([JSON.stringify(metadata)], {type:"application/json"}));
  form.append("worker.js", new Blob([workerCode], {type:"application/javascript+module"}), "worker.js");
  const put = await cloudflare.request({method:"PUT", path:\`/accounts/\${accountId}/workers/scripts/\${name}\`, body: form});
  const secAfter = await cloudflare.request({method:"GET", path:\`/accounts/\${accountId}/workers/scripts/\${name}/secrets\`});
  const namesAfter = (secAfter.result||[]).map(x=>x.name);
  for (const n of ["CDP_API_KEY_ID","CDP_API_KEY_SECRET"]) if (!namesAfter.includes(n)) throw new Error("SECRET LOST after deploy: "+n);
  return { deployed: name, compatibility_date: compat, secret_names_before: namesBefore, secret_names_after: namesAfter, put_success: put.success };
}`;
writeFileSync("/tmp/cf-deploy.json", JSON.stringify({ code: js }));
console.log("wrote /tmp/cf-deploy.json, worker bytes:", code.length);
