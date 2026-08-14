# SOMNIA · Dream Cartographer

一个可直接演示的中文梦境记录与知识图谱网站。V0 使用预设数据模拟 Agent 的「理解 → 提取 → 搜索 → 建图」流程，并以 Dream Echo 连接新旧梦境。

## Frontend

```bash
npm install
npm run dev
```

打开 `http://localhost:3000`。点击「记录梦境」即可运行完整 Demo；输入内容会保留，但 V0 始终使用同一套预设解析与实体匹配结果。

### 实时语音记录

「记录梦境」弹窗支持通过阿里云百炼 Qwen3-ASR-Flash-Realtime，把中文口述流式追加到文本框。浏览器只连接站点自己的实时语音通道，长期 API 密钥由服务端代理保存，不会下发到页面。

本地开发时复制 `.dev.vars.example` 为 `.dev.vars`，并设置：

```bash
DASHSCOPE_API_KEY=your_api_key
DASHSCOPE_WORKSPACE_ID=your_workspace_id
```

`DASHSCOPE_WORKSPACE_ID` 是北京地域业务空间 ID（如 `llm-xxx`）。配置后使用业务空间专属域名；本地验证阶段如暂未填写，则使用仍受支持的 `dashscope.aliyuncs.com` 共享域名。部署到 Sites 时，把同名变量配置为运行时密钥。输入音频为 16 kHz、单声道 PCM，并由服务端 VAD 自动分句。

## Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

接口：

- `GET /api/graph`
- `GET /api/dreams/{dream_id}`
- `POST /api/dreams`
- `GET /api/demo-scenario`

Backend 使用 Python dataclass 与 JSON 文件，不依赖数据库。当前部署的互动演示把同样的预设数据直接打包进前端，以适配 Sites 的无外部服务运行环境。
