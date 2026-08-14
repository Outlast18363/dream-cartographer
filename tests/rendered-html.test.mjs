import assert from "node:assert/strict";
import test from "node:test";

async function requestWorker(path = "/", init) {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${path}`, init ?? { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the SOMNIA experience", async () => {
  const response = await requestWorker();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>SOMNIA · Dream Cartographer<\/title>/i);
  assert.match(html, /SOMNIA/);
  assert.match(html, /梦境记录/);
  assert.match(html, /Dream Map/);
  assert.match(html, /记录梦境/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton|Starter Project/i);
});

test("voice websocket keeps the DashScope API key server-side", async () => {
  const response = await requestWorker("/api/dashscope/realtime", {
    headers: {
      Upgrade: "websocket",
      Origin: "http://localhost",
    },
  });

  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), {
    error: "语音服务尚未配置，请先设置 DASHSCOPE_API_KEY。",
  });
});
