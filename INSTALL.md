# 安装指南

## 系统要求

- Python 3.8+
- Node.js 16+
- npm 或 yarn

## 快速启动（推荐）

使用一键启动脚本：

```bash
# 赋予脚本执行权限
chmod +x start.sh stop.sh

# 启动服务
./start.sh

# 停止服务
./stop.sh
```

## 手动安装

### 后端安装

```bash
cd backend

# 创建虚拟环境
python3 -m venv venv

# 激活虚拟环境
source venv/bin/activate  # Linux/Mac
# 或
venv\Scripts\activate  # Windows

# 安装依赖
pip install -r requirements.txt

# 启动服务
python main.py
```

后端将在 http://localhost:8000 启动

### 前端安装

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

前端将在 http://localhost:3000 启动

## 生产环境部署

### 后端部署

```bash
cd backend
pip install gunicorn
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker -b 0.0.0.0:8000
```

### 前端构建

```bash
cd frontend
npm run build
```

构建后的文件在 `frontend/dist` 目录，可以使用 nginx 或其他静态服务器托管。
