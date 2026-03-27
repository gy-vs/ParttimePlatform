"""
积分相关 API
"""
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import List
from datetime import datetime
import uuid
import hashlib
import time

from app.core.database import get_db
from app.core.config import settings
from app.core.logging import get_logger
from app.models.user import User
from app.models.point_transaction import PointTransaction, TransactionType
from app.models.recharge_order import RechargeOrder, OrderStatus
from app.api.deps import get_current_user
from app.schemas.point import (
    PointBalanceResponse,
    PointTransactionResponse,
    PointTransactionListResponse,
    RechargeRequest,
    RechargeOrderResponse,
    RechargeOrderListResponse,
    WechatPayParams,
    WechatPayOrderResponse,
    WechatCallbackRequest,
)

logger = get_logger("points")
router = APIRouter()


@router.get("/balance", response_model=PointBalanceResponse)
async def get_point_balance(current_user: User = Depends(get_current_user)):
    """获取积分余额"""
    return PointBalanceResponse(
        balance=current_user.points,
        post_cost=settings.points_post_job,
        unlock_cost=settings.points_unlock_contact,
        recharge_rate=settings.points_per_yuan,
    )


@router.get("/transactions", response_model=PointTransactionListResponse)
async def get_point_transactions(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=50),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """获取积分明细"""
    # 总数
    count_result = await db.execute(
        select(func.count(PointTransaction.id))
        .where(PointTransaction.user_id == current_user.id)
    )
    total = count_result.scalar()
    
    # 分页查询
    result = await db.execute(
        select(PointTransaction)
        .where(PointTransaction.user_id == current_user.id)
        .order_by(PointTransaction.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    transactions = result.scalars().all()
    
    return PointTransactionListResponse(
        items=[
            PointTransactionResponse(
                id=t.id,
                type=t.type,
                amount=t.amount,
                balance=t.balance,
                description=t.description,
                created_at=t.created_at,
            )
            for t in transactions
        ],
        total=total,
        page=page,
        page_size=page_size,
    )


def generate_mock_wechat_params(order_id: str, amount: float) -> WechatPayParams:
    """生成模拟的微信支付参数"""
    timestamp = str(int(time.time()))
    nonce_str = uuid.uuid4().hex[:16]
    prepay_id = f"wx{timestamp}{uuid.uuid4().hex[:12]}"
    
    # 模拟签名（实际应使用微信支付密钥进行签名）
    sign_str = f"appid=wx_mock_appid&mch_id=mock_mch_id&nonce_str={nonce_str}&prepay_id={prepay_id}&timestamp={timestamp}"
    sign = hashlib.md5(sign_str.encode()).hexdigest().upper()
    
    return WechatPayParams(
        appid="wx_mock_appid",
        mch_id="mock_mch_id",
        nonce_str=nonce_str,
        prepay_id=prepay_id,
        sign=sign,
        timestamp=timestamp,
    )


@router.post("/recharge", response_model=WechatPayOrderResponse, status_code=status.HTTP_201_CREATED)
async def create_recharge_order(
    request: RechargeRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """创建充值订单并返回模拟微信支付参数"""
    logger.info(f"创建充值订单: user_id={current_user.id}, amount={request.amount_yuan}元")
    
    if request.amount_yuan <= 0:
        logger.warning(f"创建充值订单失败: 金额无效 ({request.amount_yuan})")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="充值金额必须大于 0"
        )
    
    points_to_add = int(request.amount_yuan * settings.points_per_yuan)
    
    order = RechargeOrder(
        user_id=current_user.id,
        amount_yuan=request.amount_yuan,
        points_added=points_to_add,
        status=OrderStatus.pending,
    )
    db.add(order)
    await db.commit()
    await db.refresh(order)
    
    # 生成模拟微信支付参数
    wechat_params = generate_mock_wechat_params(str(order.id), request.amount_yuan)
    
    logger.info(f"充值订单创建成功: order_id={order.id}, points={points_to_add}, prepay_id={wechat_params.prepay_id}")
    return WechatPayOrderResponse(
        order_id=order.id,
        amount_yuan=float(order.amount_yuan),
        points_added=order.points_added,
        status=order.status,
        wechat_params=wechat_params,
    )


@router.post("/recharge/wechat-callback", response_model=RechargeOrderResponse)
async def wechat_payment_callback(
    request: WechatCallbackRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    模拟微信支付回调
    
    在实际生产环境中，此接口应由微信服务器调用，无需用户认证。
    这里为了演示目的，仍然需要用户认证。
    """
    logger.info(f"微信支付回调: order_id={request.order_id}, transaction_id={request.transaction_id}, result={request.pay_result}")
    
    result = await db.execute(
        select(RechargeOrder).where(
            RechargeOrder.id == request.order_id,
            RechargeOrder.user_id == current_user.id
        )
    )
    order = result.scalar_one_or_none()
    
    if not order:
        logger.warning(f"微信回调失败: order_id={request.order_id} 不存在")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="订单不存在"
        )
    
    if order.status != OrderStatus.pending:
        logger.warning(f"微信回调跳过: order_id={request.order_id} 已处理 ({order.status})")
        # 幂等处理：已处理的订单直接返回
        return RechargeOrderResponse(
            id=order.id,
            amount_yuan=float(order.amount_yuan),
            points_added=order.points_added,
            status=order.status,
            created_at=order.created_at,
            paid_at=order.paid_at,
        )
    
    # 根据支付结果更新订单状态
    if request.pay_result == "SUCCESS":
        order.status = OrderStatus.success
        order.paid_at = datetime.utcnow()
        
        # 增加用户积分
        current_user.points += order.points_added
        
        # 记录积分变动
        transaction = PointTransaction(
            user_id=current_user.id,
            type=TransactionType.recharge,
            amount=order.points_added,
            balance=current_user.points,
            reference_id=order.id,
            description=f"微信充值 ¥{order.amount_yuan}"
        )
        db.add(transaction)
        
        logger.info(f"微信支付成功: order_id={order.id}, transaction_id={request.transaction_id}, points={order.points_added}")
    else:
        order.status = OrderStatus.failed
        logger.warning(f"微信支付失败: order_id={order.id}, transaction_id={request.transaction_id}")
    
    await db.commit()
    await db.refresh(order)
    
    return RechargeOrderResponse(
        id=order.id,
        amount_yuan=float(order.amount_yuan),
        points_added=order.points_added,
        status=order.status,
        created_at=order.created_at,
        paid_at=order.paid_at,
    )


@router.post("/recharge/{order_id}/confirm", response_model=RechargeOrderResponse)
async def confirm_recharge(
    order_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """确认充值（兼容旧接口，内部调用微信回调）"""
    logger.info(f"确认充值请求: order_id={order_id}, user_id={current_user.id}")
    
    # 生成模拟的微信交易号
    mock_transaction_id = f"wx{int(time.time())}{uuid.uuid4().hex[:8]}"
    
    # 构造回调请求
    callback_request = WechatCallbackRequest(
        order_id=order_id,
        transaction_id=mock_transaction_id,
        pay_result="SUCCESS"
    )
    
    return await wechat_payment_callback(callback_request, current_user, db)


@router.get("/recharge/orders", response_model=RechargeOrderListResponse)
async def get_recharge_orders(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """获取充值记录（分页）"""
    # 计算总数
    count_result = await db.execute(
        select(func.count(RechargeOrder.id)).where(RechargeOrder.user_id == current_user.id)
    )
    total = count_result.scalar()
    
    # 分页查询
    result = await db.execute(
        select(RechargeOrder)
        .where(RechargeOrder.user_id == current_user.id)
        .order_by(RechargeOrder.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    orders = result.scalars().all()
    
    return RechargeOrderListResponse(
        items=[
            RechargeOrderResponse(
                id=order.id,
                amount_yuan=float(order.amount_yuan),
                points_added=order.points_added,
                status=order.status,
                created_at=order.created_at,
                paid_at=order.paid_at,
            )
            for order in orders
        ],
        total=total,
        page=page,
        page_size=page_size,
    )
