"""
充值订单模型
"""
import uuid
from datetime import datetime
from sqlalchemy import Column, Integer, DateTime, ForeignKey, Enum, Numeric
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import enum

from app.core.database import Base


class OrderStatus(str, enum.Enum):
    """订单状态"""
    pending = "pending"  # 待支付
    success = "success"  # 支付成功
    failed = "failed"  # 支付失败


class RechargeOrder(Base):
    """充值订单表"""
    __tablename__ = "recharge_orders"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    amount_yuan = Column(Numeric(10, 2), nullable=False)  # 充值金额（元）
    points_added = Column(Integer, nullable=False)  # 获得积分
    status = Column(Enum(OrderStatus), default=OrderStatus.pending, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    paid_at = Column(DateTime, nullable=True)  # 支付时间
    
    # 关联关系
    user = relationship("User", back_populates="recharge_orders")
