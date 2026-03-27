"""
用户相关 API
"""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import List

from app.core.database import get_db
from app.models.user import User
from app.models.job import Job
from app.models.contact_unlock import ContactUnlock
from app.api.deps import get_current_user
from app.schemas.user import UserResponse
from app.schemas.job import JobResponse, JobListResponse
from app.schemas.contact_unlock import UnlockRecordResponse, UnlockListResponse

router = APIRouter()


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    """获取当前用户信息"""
    return current_user


@router.get("/me/jobs", response_model=JobListResponse)
async def get_my_jobs(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """获取我发布的兼职信息（分页）"""
    # 计算总数
    count_result = await db.execute(
        select(func.count(Job.id)).where(Job.user_id == current_user.id)
    )
    total = count_result.scalar()
    
    # 分页查询
    result = await db.execute(
        select(Job)
        .where(Job.user_id == current_user.id)
        .order_by(Job.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    jobs = result.scalars().all()
    
    # 返回时包含联系方式（自己发布的可以看到）
    return JobListResponse(
        items=[
            JobResponse(
                id=job.id,
                title=job.title,
                description=job.description,
                contact_info=job.contact_info,  # 自己的可以看
                salary_range=job.salary_range,
                location=job.location,
                job_type=job.job_type,
                status=job.status,
                created_at=job.created_at,
                user_id=job.user_id,
                is_unlocked=True,
                is_owner=True,
            )
            for job in jobs
        ],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/me/unlocks", response_model=UnlockListResponse)
async def get_my_unlocks(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """获取我解锁的联系方式记录（分页）"""
    # 计算总数
    count_result = await db.execute(
        select(func.count(ContactUnlock.id)).where(ContactUnlock.user_id == current_user.id)
    )
    total = count_result.scalar()
    
    # 分页查询
    result = await db.execute(
        select(ContactUnlock, Job)
        .join(Job, ContactUnlock.job_id == Job.id)
        .where(ContactUnlock.user_id == current_user.id)
        .order_by(ContactUnlock.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    records = result.all()
    
    return UnlockListResponse(
        items=[
            UnlockRecordResponse(
                id=unlock.id,
                job_id=job.id,
                job_title=job.title,
                contact_info=job.contact_info,
                created_at=unlock.created_at,
            )
            for unlock, job in records
        ],
        total=total,
        page=page,
        page_size=page_size,
    )
