# 文件存储配置指南

## 默认存储位置

文件默认存储在：
```
/Users/lzzd/project/AutoWebExcel/backend/uploads/
```

## 自定义存储路径

### 方法一：使用环境变量（推荐）

1. 复制配置文件示例：
   ```bash
   cd backend
   cp .env.example .env
   ```

2. 编辑 `.env` 文件：
   ```bash
   UPLOAD_PATH=/你的/自定义/路径
   ```

3. 重启服务

支持的路径格式：
- **相对路径**：`./files`（相对于后端目录）
- **绝对路径**：`/Users/yourname/Documents/files`
- **用户目录**：`~/Documents/files`

### 方法二：直接修改代码

编辑 `backend/main.py`：
```python
UPLOAD_PATH = '/你的/自定义/路径'
```

## 环境变量说明

| 变量名 | 默认值 | 说明 |
|--------|--------|------|
| `UPLOAD_PATH` | `./uploads` | 文件存储目录 |
| `PORT` | `8000` | 后端服务端口 |
| `ALLOWED_ORIGINS` | `*` | 允许的跨域来源（生产环境建议配置） |

## 示例配置

### 开发环境
```bash
UPLOAD_PATH=./uploads
PORT=8000
ALLOWED_ORIGINS=http://localhost:3000
```

### 生产环境
```bash
UPLOAD_PATH=/var/www/files
PORT=8000
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

### 本地开发（使用自定义路径）
```bash
UPLOAD_PATH=~/Desktop/FileManager
PORT=8000
ALLOWED_ORIGINS=http://localhost:3000
```

## 权限要求

确保存储目录具有适当的读写权限：
```bash
# 创建目录
mkdir -p /your/storage/path

# 设置权限（Linux/Mac）
chmod 755 /your/storage/path
```

## 访问上传的文件

上传的文件可以通过以下URL访问：
```
http://localhost:8000/uploads/文件路径
```

例如：
```
http://localhost:8000/uploads/测试文件夹/test.txt
```

## 当前文件结构

```
backend/uploads/
└── 测试文件夹/
    ├── drag_test.txt
    └── test.txt
```
