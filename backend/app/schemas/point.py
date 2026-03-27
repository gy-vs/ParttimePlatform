"""
积分相关 Schema
"""
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, List
from uuid import UUID

from app.models.point_transaction import TransactionType
from app.models.recharge_order import OrderStatus


class PointBalanceResponse(BaseModel):
    """积分余额响应"""
    balance: int  # 当前余额
    post_cost: int  # 发布兼职消耗
    unlock_cost: int  # 解锁联系方式消耗
    recharge_rate: int  # 充值比例（积分/元）


class PointTransactionResponse(BaseModel):
    """积分交易记录响应"""
    id: UUID
    type: TransactionType
    amount: int
    balance: int
    description: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True


class PointTransactionListResponse(BaseModel):
    """积分交易记录列表响应"""
    items: List[PointTransactionResponse]
    total: int
    page: int
    page_size: int


class RechargeRequest(BaseModel):
    """充值请求"""
    amount_yuan: float = Field(..., gt=0, description="充值金额（元）")


class RechargeOrderResponse(BaseModel):
    """充值订单响应"""
    id: UUID
    amount_yuan: float
    points_added: int
    status: OrderStatus
    created_at: datetime
    paid_at: Optional[datetime]
    
    class Config:
        from_attributes = True


class RechargeOrderListResponse(BaseModel):
    """充值订单列表响应（分页）"""
    items: List[RechargeOrderResponse]
    total: int
    page: int
    page_size: int


class WechatPayParams(BaseModel):
    """模拟微信支付参数"""
    appid: str
    mch_id: str
    nonce_str: str
    prepay_id: str
    sign: str
    timestamp: str
    
    
class WechatPayOrderResponse(BaseModel):
    """微信支付订单响应（含支付参数）"""
    order_id: UUID
    amount_yuan: float
    points_added: int
    status: OrderStatus
    wechat_params: WechatPayParams
    

class WechatCallbackRequest(BaseModel):
    """模拟微信支付回调请求"""
    order_id: str
    transaction_id: str  # 微信支付交易号
    pay_result: str = "SUCCESS"  # 支付结果: SUCCESS / FAIL
