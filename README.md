# 兼职信息发布平台

一个允许用户发布和获取兼职信息的 Web 平台，通过积分机制实现信息的有偿交换。

## How To Run

### 一键启动 

```bash
docker compose up --build
```

### 访问地址

- **前端应用**: http://localhost:3000
- **后端 API**: http://localhost:8000
- **API 文档**: http://localhost:8000/docs

## 服务说明

项目通过 Docker Compose 编排以下 3 个服务：

| 服务名称 | 容器名 | 端口 | 说明 |
|---------|--------|------|------|
| `postgres` | parttime-postgres | 5432 | PostgreSQL 数据库，存储所有业务数据 |
| `backend` | parttime-backend | 8000 | FastAPI 后端服务，提供 RESTful API |
| `frontend` | parttime-frontend | 3000 | React 前端应用，用户界面 |

### 初始测试账号

系统预置了测试账号，可直接登录体验：

| 用户名 | 密码 | 初始积分 | 说明 |
|--------|------|----------|------|
| `user` | `123456` | 1000 | 预置测试账号，已发布 15 条示例兼职信息 |

> 也可以注册新账号，新用户注册后自动获得 1000 积分奖励。

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | React 18 + TypeScript + Tailwind CSS + Vite |
| 后端 | Python 3.11 + FastAPI + SQLAlchemy + Alembic |
| 数据库 | PostgreSQL 15 |
| 容器化 | Docker + Docker Compose |

## 项目架构

### 系统架构图

```
┌─────────────────────────────────────────────────────────────────┐
│                         用户浏览器                               │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Docker Compose 网络                           │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                 前端容器 (React)                          │   │
│  │                 http://localhost:3000                    │   │
│  │  ┌─────────────────────────────────────────────────┐    │   │
│  │  │  React 18 + TypeScript + Tailwind CSS + Vite    │    │   │
│  │  │  - 响应式 UI 设计                                │    │   │
│  │  │  - Zustand 状态管理                              │    │   │
│  │  │  - React Router 路由                             │    │   │
│  │  └─────────────────────────────────────────────────┘    │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                │                                │
│                                ▼ HTTP API                       │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                 后端容器 (FastAPI)                        │   │
│  │                 http://localhost:8000                    │   │
│  │  ┌─────────────────────────────────────────────────┐    │   │
│  │  │  FastAPI + SQLAlchemy + Alembic                  │    │   │
│  │  │  - RESTful API 设计                              │    │   │
│  │  │  - JWT 身份认证                                  │    │   │
│  │  │  - 异步数据库操作                                │    │   │
│  │  └─────────────────────────────────────────────────┘    │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                │                                │
│                                ▼ SQL                            │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                 数据库容器 (PostgreSQL)                   │   │
│  │                 localhost:5432                           │   │
│  │  ┌─────────────────────────────────────────────────┐    │   │
│  │  │  PostgreSQL 15                                   │    │   │
│  │  │  - users: 用户表                                 │    │   │
│  │  │  - jobs: 兼职信息表                              │    │   │
│  │  │  - contact_unlocks: 解锁记录表                   │    │   │
│  │  │  - point_transactions: 积分交易表                │    │   │
│  │  │  - recharge_orders: 充值订单表                   │    │   │
│  │  └─────────────────────────────────────────────────┘    │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

### 目录结构

```
.
├── backend/                # FastAPI 后端
│   ├── app/
│   │   ├── api/           # API 路由（auth, jobs, points, users）
│   │   ├── core/          # 核心配置（config, database, security）
│   │   ├── models/        # SQLAlchemy 数据模型
│   │   ├── schemas/       # Pydantic 请求/响应模型
│   │   └── services/      # 业务服务层
│   ├── alembic/           # 数据库迁移脚本
│   │   └── versions/      # 迁移版本文件
│   ├── tests/             # 单元测试
│   ├── Dockerfile
│   └── requirements.txt
├── frontend-user/          # React 用户端前端
│   ├── src/
│   │   ├── components/    # 可复用组件（Layout, Toast 等）
│   │   ├── pages/         # 页面组件
│   │   ├── services/      # API 调用封装
│   │   ├── store/         # Zustand 状态管理
│   │   ├── hooks/         # 自定义 Hooks
│   │   └── types/         # TypeScript 类型定义
│   ├── public/            # 静态资源
│   ├── Dockerfile
│   └── package.json
├── docs/                   # 项目文档
│   ├── Requirements.md    # 需求规格说明
│   ├── Roadmap.md         # 开发路线图
│   └── SelfTestReport.md  # 自测报告
├── docker-compose.yml      # Docker 编排配置
└── README.md
```

### 数据库 ER 图

```
┌──────────────────┐       ┌──────────────────┐
│      users       │       │       jobs       │
├──────────────────┤       ├──────────────────┤
│ id (PK)          │───┐   │ id (PK)          │
│ username         │   │   │ user_id (FK)     │◄──┐
│ email            │   │   │ title            │   │
│ password_hash    │   │   │ description      │   │
│ points           │   │   │ contact_info     │   │
│ created_at       │   │   │ salary_range     │   │
│ updated_at       │   │   │ location         │   │
└──────────────────┘   │   │ job_type         │   │
        │              │   │ status           │   │
        │              │   │ created_at       │   │
        │              └──►│ updated_at       │   │
        │                  └──────────────────┘   │
        │                                         │
        │              ┌──────────────────┐       │
        │              │ contact_unlocks  │       │
        │              ├──────────────────┤       │
        └─────────────►│ id (PK)          │       │
                       │ user_id (FK)     │       │
                       │ job_id (FK)      │◄──────┘
                       │ created_at       │
                       └──────────────────┘

┌──────────────────┐       ┌──────────────────┐
│ point_transactions│       │ recharge_orders  │
├──────────────────┤       ├──────────────────┤
│ id (PK)          │       │ id (PK)          │
│ user_id (FK)     │       │ user_id (FK)     │
│ type             │       │ amount_yuan      │
│ amount           │       │ points_added     │
│ balance          │       │ status           │
│ reference_id     │       │ created_at       │
│ description      │       │ paid_at          │
│ created_at       │       └──────────────────┘
└──────────────────┘
```

## 积分规则

| 行为 | 积分变动 |
|------|----------|
| 新用户注册 | +1000 |
| 发布兼职信息 | -200 |
| 获取联系方式 | -300 |
| 充值 | +100/元 |

## API 文档

启动服务后访问 http://localhost:8000/docs 查看完整的 API 文档。

### 主要接口

#### 认证
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录

#### 兼职信息
- `GET /api/jobs` - 获取兼职列表
- `GET /api/jobs/{id}` - 获取兼职详情
- `POST /api/jobs` - 发布兼职
- `POST /api/jobs/{id}/unlock` - 解锁联系方式

#### 用户
- `GET /api/users/me` - 获取当前用户信息
- `GET /api/users/me/jobs` - 获取我发布的兼职
- `GET /api/users/me/unlocks` - 获取我解锁的记录

#### 积分
- `GET /api/points/balance` - 获取积分余额
- `GET /api/points/transactions` - 获取积分明细
- `POST /api/points/recharge` - 创建充值订单
- `POST /api/points/recharge/{id}/confirm` - 确认充值

## 开发

### 本地开发（不使用 Docker）

#### 后端

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

#### 前端

```bash
cd frontend-user
npm install
npm run dev
```

## 测试

### 后端测试

```bash
cd backend
pip install -r requirements.txt
pytest                    # 运行所有测试
pytest -v                 # 详细输出
pytest tests/test_auth.py # 运行特定测试文件
```

### 前端测试

```bash
cd frontend-user
npm install
npm test                  # 运行测试（watch 模式）
npm run test:run          # 单次运行所有测试
npm run test:coverage     # 运行测试并生成覆盖率报告
```

### Docker 环境下运行测试

```bash
# 后端测试
docker compose exec backend pytest

# 前端测试
docker compose exec frontend npm run test:run
```

## 许可证

MIT License
