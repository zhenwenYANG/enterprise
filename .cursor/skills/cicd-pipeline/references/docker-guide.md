# Docker 部署指南

## Dockerfile 详解

### 两阶段构建

#### Stage 1: Build

```dockerfile
FROM node:20-alpine AS builder

WORKDIR /app

# 复制依赖文件
COPY package*.json ./

# 安装依赖
RUN npm ci --only=production

# 复制源代码
COPY . .

# 构建应用
RUN npm run build
```

**说明**：
- 使用 `node:20-alpine` 减小镜像体积
- 先复制 `package*.json`，利用 Docker 缓存层
- `npm ci --only=production` 只安装生产依赖
- 构建产物在 `/app/dist`

#### Stage 2: Production

```dockerfile
FROM nginx:alpine

# 复制构建产物
COPY --from=builder /app/dist /usr/share/nginx/html/web/algorithm_platform

# 复制 Nginx 配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 暴露端口
EXPOSE 80

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost/web/algorithm_platform/ || exit 1

# 启动 Nginx
CMD ["nginx", "-g", "daemon off;"]
```

**说明**：
- 最终镜像基于 `nginx:alpine`，不包含 Node.js
- 只包含静态文件 + Nginx
- 健康检查每 30 秒探测一次

---

## Nginx 配置详解

### 文件：`nginx.conf`

```nginx
server {
    listen 80;
    server_name _;
    
    # 根目录
    root /usr/share/nginx/html;
    
    # Gzip 压缩
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript 
               application/x-javascript application/xml+rss 
               application/javascript application/json;

    # Algorithm Platform 前端
    location /web/algorithm_platform/ {
        alias /usr/share/nginx/html/web/algorithm_platform/;
        try_files $uri $uri/ /web/algorithm_platform/index.html;
        
        # 静态资源缓存
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
        
        # HTML 不缓存
        location ~* \.html$ {
            expires -1;
            add_header Cache-Control "no-store, no-cache, must-revalidate";
        }
    }
    
    # 健康检查
    location /health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }
}
```

### 配置说明

#### 1. 路径映射

```nginx
location /web/algorithm_platform/ {
    alias /usr/share/nginx/html/web/algorithm_platform/;
    try_files $uri $uri/ /web/algorithm_platform/index.html;
}
```

- `alias` 指向实际文件目录
- `try_files` 实现 SPA 路由回退到 index.html

**注意**：必须与 `vite.config.ts` 中的 `base` 路径一致。

#### 2. 缓存策略

**静态资源（JS/CSS/图片/字体）**：
```nginx
expires 1y;
add_header Cache-Control "public, immutable";
```
- 缓存 1 年
- `immutable` 表示永不改变（文件名含 hash）

**HTML 文件**：
```nginx
expires -1;
add_header Cache-Control "no-store, no-cache, must-revalidate";
```
- 不缓存，每次请求都重新获取
- 确保更新及时生效

#### 3. Gzip 压缩

```nginx
gzip on;
gzip_types text/plain text/css text/javascript application/javascript;
```

- 压缩文本类文件
- 减少传输体积
- 提升加载速度

#### 4. 健康检查端点

```nginx
location /health {
    return 200 "healthy\n";
}
```

供 Docker HEALTHCHECK 和负载均衡器使用。

---

## Docker 命令参考

### 构建镜像

```bash
# 构建
docker build -t algorithm-platform:latest .

# 查看镜像
docker images | grep algorithm-platform
```

### 运行容器

```bash
# 运行
docker run -d \
  --name algo-platform \
  -p 8080:80 \
  --restart unless-stopped \
  algorithm-platform:latest

# 查看日志
docker logs -f algo-platform

# 查看状态
docker ps
```

### 管理容器

```bash
# 停止
docker stop algo-platform

# 启动
docker start algo-platform

# 重启
docker restart algo-platform

# 删除
docker rm -f algo-platform
```

### 进入容器调试

```bash
# 进入容器 shell
docker exec -it algo-platform sh

# 查看 Nginx 配置
docker exec algo-platform cat /etc/nginx/conf.d/default.conf

# 测试 Nginx 配置
docker exec algo-platform nginx -t
```

---

## 镜像优化

### 当前镜像体积

```bash
docker images algorithm-platform
# REPOSITORY            TAG       SIZE
# algorithm-platform    latest    ~50MB
```

### 优化技巧

1. **多阶段构建** - 最终镜像不含 Node.js
2. **Alpine 基础镜像** - 体积小
3. **.dockerignore** - 排除不必要文件
4. **只复制 dist/** - 不复制源代码

---

## .dockerignore

```
node_modules
dist
coverage
.git
.env
*.log
.DS_Store
.cursor
```

排除开发文件，减小构建上下文。
