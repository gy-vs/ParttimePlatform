"""
联系方式解锁记录模型
"""
import uuid
from datetime import datetime
from sqlalchemy import Column, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.core.database import Base


class ContactUnlock(Base):
    """联系方式解锁记录表"""
    __tablename__ = "contact_unlocks"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    job_id = Column(UUID(as_uuid=True), ForeignKey("jobs.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    # 唯一约束：同一用户同一兼职只能解锁一次
    __table_args__ = (
        UniqueConstraint("user_id", "job_id", name="uq_user_job_unlock"),
    )
    
    # 关联关系
    user = relationship("User", back_populates="unlocks")
    job = relationship("Job", back_populates="unlocks")
