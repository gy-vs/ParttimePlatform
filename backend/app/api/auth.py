"""
认证相关 API
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.core.security import verify_password, get_password_hash, create_access_token
from app.core.config import settings
from app.core.logging import get_logger
from app.models.user import User
from app.models.point_transaction import PointTransaction, TransactionType
from app.schemas.auth import RegisterRequest, LoginRequest, TokenResponse
from app.schemas.user import UserResponse

logger = get_logger("auth")
router = APIRouter()


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(request: RegisterRequest, db: AsyncSession = Depends(get_db)):
    """用户注册"""
    logger.info(f"用户注册请求: username={request.username}, email={request.email}")
    
    # 检查用户名是否已存在
    result = await db.execute(select(User).where(User.username == request.username))
    if result.scalar_one_or_none():
        logger.warning(f"注册失败: 用户名 {request.username} 已被使用")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="用户名已被使用"
        )
    
    # 检查邮箱是否已存在
    result = await db.execute(select(User).where(User.email == request.email))
    if result.scalar_one_or_none():
        logger.warning(f"注册失败: 邮箱 {request.email} 已被注册")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="邮箱已被注册"
        )
    
    # 创建用户
    user = User(
        username=request.username,
        email=request.email,
        password_hash=get_password_hash(request.password),
        points=settings.points_initial,
    )
    db.add(user)
    await db.flush()
    
    # 记录积分变动
    transaction = PointTransaction(
        user_id=user.id,
        type=TransactionType.register,
        amount=settings.points_initial,
        balance=settings.points_initial,
        description="新用户注册赠送积分"
    )
    db.add(transaction)
    
    await db.commit()
    await db.refresh(user)
    
    logger.info(f"用户注册成功: user_id={user.id}, username={user.username}")
    return user


@router.post("/login", response_model=TokenResponse)
async def login(request: LoginRequest, db: AsyncSession = Depends(get_db)):
    """用户登录"""
    logger.info(f"用户登录请求: username={request.username}")
    
    # 查找用户（支持用户名或邮箱登录）
    result = await db.execute(
        select(User).where(
            (User.username == request.username) | (User.email == request.username)
        )
    )
    user = result.scalar_one_or_none()
    
    if not user or not verify_password(request.password, user.password_hash):
        logger.warning(f"登录失败: 用户 {request.username} 用户名或密码错误")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="用户名或密码错误"
        )
    
    # 生成 token
    access_token = create_access_token(data={"sub": str(user.id)})
    
    logger.info(f"用户登录成功: user_id={user.id}, username={user.username}")
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse.model_validate(user)
    )
