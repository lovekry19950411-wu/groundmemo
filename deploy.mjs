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
  for (const n of ["CDP_API_KEY_ID","CDP_API_KEY_SECRET","ALCHEMY_API_KEY","TELEGRAM_BOT_TOKEN","RELAY_API_KEY","LIFI_API_KEY"]) if (!namesBefore.includes(n)) throw new Error("missing secret before deploy: "+n+" have="+namesBefore.join(","));
  const settings = await cloudflare.request({method:"GET", path:\`/accounts/\${accountId}/workers/scripts/\${name}/settings\`});
  const compat = settings.result?.compatibility_date || "2026-01-01";
  const b64=${JSON.stringify(gzipSync(code).toString("base64"))}; const bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)); const workerCode=await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
  // Tracker KV namespace (ours only): find or create groundmemo-muse-tracker.
  const gmNsList = await cloudflare.request({method:"GET", path:\`/accounts/\${accountId}/storage/kv/namespaces?per_page=100\`});
  let gmNs = (gmNsList.result||[]).find(x => x.title === "groundmemo-muse-tracker");
  if (!gmNs) {
    const created = await cloudflare.request({method:"POST", path:\`/accounts/\${accountId}/storage/kv/namespaces\`, body:{title:"groundmemo-muse-tracker"}});
    gmNs = created.result;
  }
  const metadata = { main_module: "worker.js", compatibility_date: compat, keep_bindings: ["secret_text", "plain_text"],
    bindings: [{ name: "TRACKER", type: "kv_namespace", namespace_id: gmNs.id },
      { name: "DB", type: "d1", database_id: "5f2d907d-c146-4ba7-9f35-0cb9b17f2dc8" }] };
  const form = new FormData();
  form.append("metadata", new Blob([JSON.stringify(metadata)], {type:"application/json"}));
  form.append("worker.js", new Blob([workerCode], {type:"application/javascript+module"}), "worker.js");
  const put = await cloudflare.request({method:"PUT", path:\`/accounts/\${accountId}/workers/scripts/\${name}\`, body: form});
  const secAfter = await cloudflare.request({method:"GET", path:\`/accounts/\${accountId}/workers/scripts/\${name}/secrets\`});
  const namesAfter = (secAfter.result||[]).map(x=>x.name);
  for (const n of ["CDP_API_KEY_ID","CDP_API_KEY_SECRET","ALCHEMY_API_KEY","TELEGRAM_BOT_TOKEN","RELAY_API_KEY","LIFI_API_KEY"]) if (!namesAfter.includes(n)) throw new Error("SECRET LOST after deploy: "+n);
  return { deployed: name, compatibility_date: compat, secret_names_before: namesBefore, secret_names_after: namesAfter, put_success: put.success, tracker_kv: gmNs.title };
}`;
writeFileSync("/tmp/cf-deploy.json", JSON.stringify({ code: js }));
console.log("wrote /tmp/cf-deploy.json, worker bytes:", code.length);
