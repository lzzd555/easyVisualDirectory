#!/bin/bash

# 启动脚本 - 一键启动前后端服务

echo "🚀 正在启动文件目录管理系统..."

# 检查Python是否安装
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3 未安装，请先安装 Python 3.8+"
    exit 1
fi

# 检查Node.js是否安装
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js 16+"
    exit 1
fi

# 检查后端依赖
if [ ! -d "backend/venv" ]; then
    echo "📦 创建Python虚拟环境..."
    cd backend
    python3 -m venv venv
    cd ..
fi

echo "📦 安装后端依赖..."
cd backend
source venv/bin/activate
python3 -m pip install -q -r requirements.txt
cd ..

# 检查前端依赖
if [ ! -d "frontend/node_modules" ]; then
    echo "📦 安装前端依赖..."
    cd frontend
    npm install
    cd ..
fi

echo ""
echo "✅ 依赖安装完成！"
echo ""
echo "🎯 启动服务..."
echo ""

# 启动后端（在后台运行）
cd backend
source venv/bin/activate
echo "📡 启动后端服务 (http://localhost:8000)"
python3 main.py > ../backend.log 2>&1 &
BACKEND_PID=$!
cd ..

# 等待后端启动
sleep 3

# 启动前端（在后台运行）
cd frontend
echo "🎨 启动前端服务 (http://localhost:3000)"
npm run dev > ../frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ 服务启动成功！"
echo ""
echo "📊 访问地址："
echo "   前端界面: http://localhost:3000"
echo "   后端API:  http://localhost:8000"
echo "   API文档:  http://localhost:8000/docs"
echo ""
echo "📝 查看日志："
echo "   后端日志: tail -f backend.log"
echo "   前端日志: tail -f frontend.log"
echo ""
echo "🛑 停止服务: Ctrl+C 或 kill $BACKEND_PID $FRONTEND_PID"
echo ""

# 保存PID
echo $BACKEND_PID > .backend.pid
echo $FRONTEND_PID > .frontend.pid

# 等待用户中断
wait
