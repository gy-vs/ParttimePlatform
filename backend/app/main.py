"""
兼职信息发布平台 - 后端 API
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.logging import logger
from app.core.exceptions import setup_exception_handlers
from app.api import router as api_router

logger.info("正在初始化兼职信息发布平台 API...")

app = FastAPI(
    title="兼职信息发布平台",
    description="一个允许用户发布和获取兼职信息的平台",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# 注册统一异常处理器
setup_exception_handlers(app)

# CORS 配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册路由
app.include_router(api_router, prefix="/api")


@app.get("/")
async def root():
    """根路径 - 健康检查"""
    return {
        "status": "ok",
        "message": "兼职信息发布平台 API 运行中",
        "docs": "/docs",
    }


@app.get("/health")
async def health_check():
    """健康检查端点"""
    return {"status": "healthy"}
