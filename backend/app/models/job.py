"""
兼职信息模型
"""
import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, DateTime, Enum, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import enum

from app.core.database import Base


class JobStatus(str, enum.Enum):
    """兼职状态"""
    active = "active"
    closed = "closed"


class Job(Base):
    """兼职信息表"""
    __tablename__ = "jobs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    contact_info = Column(String(255), nullable=False)  # 联系方式
    salary_range = Column(String(100), nullable=True)  # 薪资范围（可选）
    location = Column(String(200), nullable=True)  # 工作地点（可选）
    job_type = Column(String(50), nullable=True)  # 兼职类型（可选）
    status = Column(Enum(JobStatus), default=JobStatus.active, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # 关联关系
    user = relationship("User", back_populates="jobs")
    unlocks = relationship("ContactUnlock", back_populates="job", lazy="dynamic")
