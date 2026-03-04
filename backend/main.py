from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
from dotenv import load_dotenv

# 加载环境变量
load_dotenv()

from api.files import router as files_router

# 获取配置
UPLOAD_PATH = os.getenv('UPLOAD_PATH', './uploads')
PORT = int(os.getenv('PORT', 8000))
ALLOWED_ORIGINS = os.getenv('ALLOWED_ORIGINS', '*').split(',')

# 确保上传目录存在
if not os.path.exists(UPLOAD_PATH):
    os.makedirs(UPLOAD_PATH, exist_ok=True)

# 将上传路径传递给 API 模块
os.environ['UPLOAD_PATH'] = UPLOAD_PATH

app = FastAPI(
    title="文件目录管理API",
    description="提供文件上传、目录管理等功能的API",
    version="1.0.0"
)

# 配置CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,  # 从环境变量读取
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册路由
app.include_router(files_router)

# 静态文件服务（用于访问上传的文件）
app.mount("/uploads", StaticFiles(directory=UPLOAD_PATH), name="uploads")


@app.get("/")
async def root():
    return {"message": "文件目录管理系统API", "version": "1.0.0"}


@app.get("/health")
async def health_check():
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=PORT)
