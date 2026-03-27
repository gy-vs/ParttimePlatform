FROM node:20-alpine

WORKDIR /app

# 复制 package 文件
COPY package*.json ./

# 安装依赖
RUN npm install

# 复制应用代码
COPY . .

# 暴露端口
EXPOSE 3000

# 创建启动脚本
RUN echo '#!/bin/sh' > /app/start.sh && \
    echo 'set -e' >> /app/start.sh && \
    echo 'echo "========================================"' >> /app/start.sh && \
    echo 'echo "✅ Frontend Startup Success!"' >> /app/start.sh && \
    echo 'echo "🌐 Web App: http://localhost:3000"' >> /app/start.sh && \
    echo 'echo "========================================"' >> /app/start.sh && \
    echo 'exec npm run dev -- --host 0.0.0.0 --port 3000' >> /app/start.sh && \
    chmod +x /app/start.sh

# 默认启动命令
CMD ["/app/start.sh"]
