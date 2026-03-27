"""
兼职信息相关 API
"""
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import List, Optional
from uuid import UUID

from app.core.database import get_db
from app.core.config import settings
from app.core.logging import get_logger
from app.models.user import User
from app.models.job import Job, JobStatus
from app.models.contact_unlock import ContactUnlock
from app.models.point_transaction import PointTransaction, TransactionType
from app.api.deps import get_current_user, get_current_user_optional
from app.schemas.job import JobCreate, JobResponse, JobListResponse, JobDetailResponse

logger = get_logger("jobs")
router = APIRouter()


@router.get("", response_model=JobListResponse)
async def get_jobs(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
    search: Optional[str] = None,
    job_type: Optional[str] = None,
    location: Optional[str] = None,
    sort_by: Optional[str] = Query("newest", regex="^(newest|salary_high|salary_low)$"),
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db)
):
    """获取兼职列表"""
    # 构建查询
    query = select(Job).where(Job.status == JobStatus.active)
    count_query = select(func.count(Job.id)).where(Job.status == JobStatus.active)
    
    # 搜索
    if search:
        search_filter = Job.title.ilike(f"%{search}%") | Job.description.ilike(f"%{search}%")
        query = query.where(search_filter)
        count_query = count_query.where(search_filter)
    
    # 兼职类型筛选
    if job_type:
        query = query.where(Job.job_type == job_type)
        count_query = count_query.where(Job.job_type == job_type)
    
    # 工作地点筛选
    if location:
        query = query.where(Job.location.ilike(f"%{location}%"))
        count_query = count_query.where(Job.location.ilike(f"%{location}%"))
    
    # 总数
    total_result = await db.execute(count_query)
    total = total_result.scalar()
    
    # 排序
    if sort_by == "salary_high":
        query = query.order_by(Job.salary_range.desc().nullslast(), Job.created_at.desc())
    elif sort_by == "salary_low":
        query = query.order_by(Job.salary_range.asc().nullslast(), Job.created_at.desc())
    else:  # newest
        query = query.order_by(Job.created_at.desc())
    
    # 分页
    query = query.offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(query)
    jobs = result.scalars().all()
    
    # 获取当前用户已解锁的兼职 ID
    unlocked_job_ids = set()
    if current_user:
        unlock_result = await db.execute(
            select(ContactUnlock.job_id).where(ContactUnlock.user_id == current_user.id)
        )
        unlocked_job_ids = {row[0] for row in unlock_result.all()}
    
    # 构建响应
    job_responses = []
    for job in jobs:
        is_owner = bool(current_user and job.user_id == current_user.id)
        is_unlocked = job.id in unlocked_job_ids or is_owner
        
        job_responses.append(JobResponse(
            id=job.id,
            title=job.title,
            description=job.description,
            contact_info=job.contact_info if is_unlocked else "***",
            salary_range=job.salary_range,
            location=job.location,
            job_type=job.job_type,
            status=job.status,
            created_at=job.created_at,
            user_id=job.user_id,
            is_unlocked=is_unlocked,
            is_owner=is_owner,
        ))
    
    return JobListResponse(
        items=job_responses,
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/{job_id}", response_model=JobDetailResponse)
async def get_job_detail(
    job_id: UUID,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: AsyncSession = Depends(get_db)
):
    """获取兼职详情"""
    result = await db.execute(select(Job).where(Job.id == job_id))
    job = result.scalar_one_or_none()
    
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="兼职信息不存在"
        )
    
    # 检查是否已解锁
    is_owner = bool(current_user and job.user_id == current_user.id)
    is_unlocked = is_owner
    
    if current_user and not is_owner:
        unlock_result = await db.execute(
            select(ContactUnlock).where(
                ContactUnlock.user_id == current_user.id,
                ContactUnlock.job_id == job_id
            )
        )
        is_unlocked = unlock_result.scalar_one_or_none() is not None
    
    # 获取发布者信息
    user_result = await db.execute(select(User).where(User.id == job.user_id))
    publisher = user_result.scalar_one_or_none()
    
    return JobDetailResponse(
        id=job.id,
        title=job.title,
        description=job.description,
        contact_info=job.contact_info if is_unlocked else "***",
        salary_range=job.salary_range,
        location=job.location,
        job_type=job.job_type,
        status=job.status,
        created_at=job.created_at,
        user_id=job.user_id,
        is_unlocked=is_unlocked,
        is_owner=is_owner,
        publisher_name=publisher.username if publisher else "未知",
        unlock_cost=settings.points_unlock_contact,
    )


@router.post("", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
async def create_job(
    request: JobCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """发布兼职信息（消耗积分）"""
    logger.info(f"发布兼职请求: user_id={current_user.id}, title={request.title}")
    
    # 检查积分是否足够
    if current_user.points < settings.points_post_job:
        logger.warning(f"发布兼职失败: user_id={current_user.id} 积分不足 ({current_user.points} < {settings.points_post_job})")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"积分不足，发布兼职需要 {settings.points_post_job} 积分，当前积分 {current_user.points}"
        )
    
    # 扣除积分
    current_user.points -= settings.points_post_job
    
    # 创建兼职信息
    job = Job(
        user_id=current_user.id,
        title=request.title,
        description=request.description,
        contact_info=request.contact_info,
        salary_range=request.salary_range,
        location=request.location,
        job_type=request.job_type,
    )
    db.add(job)
    await db.flush()
    
    # 记录积分变动
    transaction = PointTransaction(
        user_id=current_user.id,
        type=TransactionType.post_job,
        amount=-settings.points_post_job,
        balance=current_user.points,
        reference_id=job.id,
        description=f"发布兼职：{job.title}"
    )
    db.add(transaction)
    
    await db.commit()
    await db.refresh(job)
    
    logger.info(f"发布兼职成功: job_id={job.id}, user_id={current_user.id}, title={job.title}")
    return JobResponse(
        id=job.id,
        title=job.title,
        description=job.description,
        contact_info=job.contact_info,
        salary_range=job.salary_range,
        location=job.location,
        job_type=job.job_type,
        status=job.status,
        created_at=job.created_at,
        user_id=job.user_id,
        is_unlocked=True,
        is_owner=True,
    )


@router.post("/{job_id}/unlock", response_model=JobDetailResponse)
async def unlock_contact(
    job_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """解锁联系方式（消耗积分）"""
    logger.info(f"解锁联系方式请求: user_id={current_user.id}, job_id={job_id}")
    
    # 获取兼职信息
    result = await db.execute(select(Job).where(Job.id == job_id))
    job = result.scalar_one_or_none()
    
    if not job:
        logger.warning(f"解锁失败: job_id={job_id} 不存在")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="兼职信息不存在"
        )
    
    # 检查是否是自己发布的
    if job.user_id == current_user.id:
        logger.warning(f"解锁失败: user_id={current_user.id} 尝试解锁自己发布的兼职")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="无法解锁自己发布的兼职信息"
        )
    
    # 检查是否已解锁
    unlock_result = await db.execute(
        select(ContactUnlock).where(
            ContactUnlock.user_id == current_user.id,
            ContactUnlock.job_id == job_id
        )
    )
    if unlock_result.scalar_one_or_none():
        logger.warning(f"解锁失败: user_id={current_user.id} 已解锁过 job_id={job_id}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="已经解锁过该兼职的联系方式"
        )
    
    # 检查积分是否足够
    if current_user.points < settings.points_unlock_contact:
        logger.warning(f"解锁失败: user_id={current_user.id} 积分不足 ({current_user.points} < {settings.points_unlock_contact})")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"积分不足，解锁联系方式需要 {settings.points_unlock_contact} 积分，当前积分 {current_user.points}"
        )
    
    # 扣除积分
    current_user.points -= settings.points_unlock_contact
    
    # 创建解锁记录
    unlock = ContactUnlock(
        user_id=current_user.id,
        job_id=job_id,
    )
    db.add(unlock)
    
    # 记录积分变动
    transaction = PointTransaction(
        user_id=current_user.id,
        type=TransactionType.unlock_contact,
        amount=-settings.points_unlock_contact,
        balance=current_user.points,
        reference_id=job_id,
        description=f"解锁联系方式：{job.title}"
    )
    db.add(transaction)
    
    await db.commit()
    
    logger.info(f"解锁联系方式成功: user_id={current_user.id}, job_id={job_id}")
    
    # 获取发布者信息
    user_result = await db.execute(select(User).where(User.id == job.user_id))
    publisher = user_result.scalar_one_or_none()
    
    return JobDetailResponse(
        id=job.id,
        title=job.title,
        description=job.description,
        contact_info=job.contact_info,  # 解锁后可见
        salary_range=job.salary_range,
        location=job.location,
        job_type=job.job_type,
        status=job.status,
        created_at=job.created_at,
        user_id=job.user_id,
        is_unlocked=True,
        is_owner=False,
        publisher_name=publisher.username if publisher else "未知",
        unlock_cost=settings.points_unlock_contact,
    )


@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_job(
    job_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """关闭/删除兼职信息"""
    logger.info(f"关闭兼职请求: user_id={current_user.id}, job_id={job_id}")
    
    result = await db.execute(select(Job).where(Job.id == job_id))
    job = result.scalar_one_or_none()
    
    if not job:
        logger.warning(f"关闭兼职失败: job_id={job_id} 不存在")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="兼职信息不存在"
        )
    
    if job.user_id != current_user.id:
        logger.warning(f"关闭兼职失败: user_id={current_user.id} 无权操作 job_id={job_id}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="无权操作该兼职信息"
        )
    
    job.status = JobStatus.closed
    await db.commit()
    logger.info(f"关闭兼职成功: job_id={job_id}")
