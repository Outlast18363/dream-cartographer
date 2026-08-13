# SOMNIA · Dream Cartographer

一个可直接演示的中文梦境记录与知识图谱网站。V0 使用预设数据模拟 Agent 的「理解 → 提取 → 搜索 → 建图」流程，并以 Dream Echo 连接新旧梦境。

## Frontend

```bash
npm install
npm run dev
```

打开 `http://localhost:3000`。点击「记录梦境」即可运行完整 Demo；输入内容会保留，但 V0 始终使用同一套预设解析与实体匹配结果。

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
