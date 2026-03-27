"""
用户模型
"""
import uuid
from datetime import datetime
from sqlalchemy import Column, String, Integer, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base


class User(Base):
    """用户表"""
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    username = Column(String(50), unique=True, nullable=False, index=True)
    email = Column(String(100), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    points = Column(Integer, default=1000, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # 关联关系
    jobs = relationship("Job", back_populates="user", lazy="dynamic")
    unlocks = relationship("ContactUnlock", back_populates="user", lazy="dynamic")
    point_transactions = relationship("PointTransaction", back_populates="user", lazy="dynamic")
    recharge_orders = relationship("RechargeOrder", back_populates="user", lazy="dynamic")
