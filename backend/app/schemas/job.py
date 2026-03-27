"""
兼职信息相关 Schema
"""
from pydantic import BaseModel, Field, field_validator
from datetime import datetime
from typing import Optional, List
from uuid import UUID

from app.models.job import JobStatus
from app.core.validators import validate_contact_info, ValidationError


class JobCreate(BaseModel):
    """创建兼职请求"""
    title: str = Field(..., min_length=1, max_length=200, description="标题")
    description: str = Field(..., min_length=10, description="兼职内容描述")
    contact_info: str = Field(..., min_length=5, max_length=100, description="联系方式")
    salary_range: Optional[str] = Field(None, max_length=100, description="薪资范围")
    location: Optional[str] = Field(None, max_length=200, description="工作地点")
    job_type: Optional[str] = Field(None, max_length=50, description="兼职类型")
    
    @field_validator('contact_info')
    @classmethod
    def validate_contact_info_field(cls, v: str) -> str:
        """校验联系方式格式"""
        try:
            return validate_contact_info(v)
        except ValidationError as e:
            raise ValueError(e.message)
    
    @field_validator('title')
    @classmethod
    def validate_title_field(cls, v: str) -> str:
        """校验标题内容"""
        v = v.strip()
        if len(v) < 2:
            raise ValueError("标题长度至少为 2 个字符")
        return v


class JobResponse(BaseModel):
    """兼职响应"""
    id: UUID
    title: str
    description: str
    contact_info: str  # 未解锁时为 "***"
    salary_range: Optional[str]
    location: Optional[str]
    job_type: Optional[str]
    status: JobStatus
    created_at: datetime
    user_id: UUID
    is_unlocked: bool  # 是否已解锁
    is_owner: bool  # 是否是发布者
    
    class Config:
        from_attributes = True


class JobDetailResponse(JobResponse):
    """兼职详情响应"""
    publisher_name: str  # 发布者用户名
    unlock_cost: int  # 解锁所需积分


class JobListResponse(BaseModel):
    """兼职列表响应"""
    items: List[JobResponse]
    total: int
    page: int
    page_size: int
