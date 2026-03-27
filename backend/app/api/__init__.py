"""
API 路由
"""
from fastapi import APIRouter

from app.api import auth, users, jobs, points

router = APIRouter()

router.include_router(auth.router, prefix="/auth", tags=["认证"])
router.include_router(users.router, prefix="/users", tags=["用户"])
router.include_router(jobs.router, prefix="/jobs", tags=["兼职信息"])
router.include_router(points.router, prefix="/points", tags=["积分"])
