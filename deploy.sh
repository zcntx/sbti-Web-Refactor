#!/bin/bash

# SBTI 统计服务部署脚本

echo "开始部署 SBTI 统计服务..."

# 检查是否在正确的目录
if [ ! -f "package.json" ]; then
    echo "错误: 请在项目根目录下运行此脚本"
    exit 1
fi

# 安装依赖
echo "安装依赖..."
npm install --production

# 检查环境变量
if [ ! -f ".env" ]; then
    echo "警告: .env 文件不存在，从模板创建..."
    cp .env.example .env
    echo "已创建 .env 文件，请根据需要修改配置"
fi

# 启动服务（使用 PM2）
echo "启动服务..."
if command -v pm2 &> /dev/null; then
    pm2 start server.js --name sbti-stats
    echo "服务已启动，使用 'pm2 logs sbti-stats' 查看日志"
else
    echo "PM2 未安装，使用 node 启动..."
    nohup node server.js > sbti-stats.log 2>&1 &
    echo "服务已启动，日志文件: sbti-stats.log"
fi

echo "部署完成！"
echo "API 地址: http://localhost:3001"
echo "可用接口:"
echo "  - GET  /api/stats/global"
echo "  - POST /api/stats/submit"
echo "  - GET  /api/health"
