"""
积分交易记录模型
"""
import uuid
from datetime import datetime
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import enum

from app.core.database import Base


class TransactionType(str, enum.Enum):
    """交易类型"""
    register = "register"  # 注册赠送
    post_job = "post_job"  # 发布兼职
    unlock_contact = "unlock_contact"  # 解锁联系方式
    recharge = "recharge"  # 充值


class PointTransaction(Base):
    """积分交易记录表"""
    __tablename__ = "point_transactions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    type = Column(Enum(TransactionType), nullable=False)
    amount = Column(Integer, nullable=False)  # 正数为增加，负数为消耗
    balance = Column(Integer, nullable=False)  # 变动后余额
    reference_id = Column(UUID(as_uuid=True), nullable=True)  # 关联 ID（如 job_id, order_id）
    description = Column(String(255), nullable=True)  # 描述
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # 关联关系
    user = relationship("User", back_populates="point_transactions")
