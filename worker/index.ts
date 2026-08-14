/** Cloudflare Worker entry point for the vinext-starter template. */
import { handleImageOptimization, DEFAULT_DEVICE_SIZES, DEFAULT_IMAGE_SIZES } from "vinext/server/image-optimization";
import handler from "vinext/server/app-router-entry";

interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  DASHSCOPE_API_KEY?: string;
  DASHSCOPE_WORKSPACE_ID?: string;
  IMAGES: {
    input(stream: ReadableStream): {
      transform(options: Record<string, unknown>): {
        output(options: { format: string; quality: number }): Promise<{ response(): Response }>;
      };
    };
  };
}

interface WorkerWebSocket extends WebSocket {
  accept(): void;
}

interface WorkerWebSocketPair {
  0: WorkerWebSocket;
  1: WorkerWebSocket;
}

declare const WebSocketPair: {
  new (): WorkerWebSocketPair;
};

type WebSocketResponse = Response & { webSocket?: WorkerWebSocket };
type WebSocketResponseInit = ResponseInit & { webSocket: WorkerWebSocket };

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

// Image security config. SVG sources with .svg extension auto-skip the
// optimization endpoint on the client side (served directly, no proxy).
// To route SVGs through the optimizer (with security headers), set
// dangerouslyAllowSVG: true in next.config.js and uncomment below:
// const imageConfig: ImageConfig = { dangerouslyAllowSVG: true };

const worker = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/dashscope/realtime") {
      if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
        return Response.json({ error: "此接口仅支持实时语音连接。" }, { status: 426 });
      }

      const requestOrigin = request.headers.get("Origin");
      if (requestOrigin && requestOrigin !== url.origin) {
        return Response.json({ error: "不允许跨站建立语音连接。" }, { status: 403 });
      }

      if (!env.DASHSCOPE_API_KEY) {
        return Response.json(
          { error: "语音服务尚未配置，请先设置 DASHSCOPE_API_KEY。" },
          { status: 503 },
        );
      }

      const workspaceId = env.DASHSCOPE_WORKSPACE_ID?.trim();
      if (workspaceId && !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(workspaceId)) {
        return Response.json({ error: "DASHSCOPE_WORKSPACE_ID 配置格式不正确。" }, { status: 500 });
      }
      const dashscopeHost = workspaceId
        ? `${workspaceId}.cn-beijing.maas.aliyuncs.com`
        : "dashscope.aliyuncs.com";

      let upstreamResponse: WebSocketResponse;
      try {
        upstreamResponse = await fetch(
          `https://${dashscopeHost}/api-ws/v1/realtime?model=qwen3-asr-flash-realtime`,
          {
            headers: {
              Upgrade: "websocket",
              Authorization: `Bearer ${env.DASHSCOPE_API_KEY}`,
              "OpenAI-Beta": "realtime=v1",
            },
          },
        ) as WebSocketResponse;
      } catch {
        return Response.json({ error: "阿里云语音服务连接失败，请稍后再试。" }, { status: 502 });
      }

      const upstream = upstreamResponse.webSocket;
      if (upstreamResponse.status !== 101 || !upstream) {
        return Response.json({ error: "暂时无法连接阿里云语音服务。" }, { status: 502 });
      }

      const pair = new WebSocketPair();
      const client = pair[0];
      const server = pair[1];
      server.accept();
      upstream.accept();

      const closePeer = (peer: WorkerWebSocket, code?: number, reason?: string) => {
        if (peer.readyState !== 0 && peer.readyState !== 1) return;
        const safeCode = code && code >= 1000 && code <= 4999 ? code : 1000;
        peer.close(safeCode, reason?.slice(0, 120));
      };

      server.addEventListener("message", (event) => {
        if (upstream.readyState === 1) upstream.send(event.data);
      });
      upstream.addEventListener("message", (event) => {
        if (server.readyState === 1) server.send(event.data);
      });
      server.addEventListener("close", (event) => closePeer(upstream, event.code, event.reason));
      upstream.addEventListener("close", (event) => closePeer(server, event.code, event.reason));
      server.addEventListener("error", () => closePeer(upstream, 1011, "client proxy error"));
      upstream.addEventListener("error", () => closePeer(server, 1011, "upstream proxy error"));

      return new Response(null, {
        status: 101,
        webSocket: client,
      } as WebSocketResponseInit);
    }

    if (url.pathname === "/_vinext/image") {
      const allowedWidths = [...DEFAULT_DEVICE_SIZES, ...DEFAULT_IMAGE_SIZES];
      return handleImageOptimization(request, {
        fetchAsset: (path) => env.ASSETS.fetch(new Request(new URL(path, request.url))),
        transformImage: async (body, { width, format, quality }) => {
          const result = await env.IMAGES.input(body).transform(width > 0 ? { width } : {}).output({ format, quality });
          return result.response();
        },
      }, allowedWidths);
    }

    return handler.fetch(request, env, ctx);
  },
};

export default worker;
