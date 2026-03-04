# easyVisualDirectory - 可视化文件目录系统

## 项目概述
一个基于Python + React的可视化文件目录管理系统，支持拖拽上传文件、目录树浏览等核心功能。

## 技术栈
- **后端**: Python + FastAPI
- **前端**: React + Vite
- **拖拽**: react-dropzone

## 目录结构
```
AutoWebExcel/
├── backend/              # Python后端
│   ├── api/             # API路由
│   ├── models/          # 数据模型
│   ├── services/        # 业务逻辑
│   ├── uploads/         # 文件存储目录
│   ├── main.py          # FastAPI入口
│   └── requirements.txt # Python依赖
├── frontend/            # React前端
│   ├── src/
│   │   ├── components/  # 组件
│   │   ├── services/    # API调用
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json     # Node依赖
│   └── vite.config.js
└── README.md
```

## API接口
- `GET /api/files` - 获取文件目录结构
- `POST /api/upload` - 上传文件
- `POST /api/folder` - 创建文件夹
- `DELETE /api/files/{path}` - 删除文件/文件夹

## 快速开始

### 后端启动
```bash
cd backend
pip install -r requirements.txt
python main.py
```

### 前端启动
```bash
cd frontend
npm install
npm run dev
```
