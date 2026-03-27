"""
联系方式解锁相关 Schema
"""
from pydantic import BaseModel
from datetime import datetime
from uuid import UUID
from typing import List


class UnlockRecordResponse(BaseModel):
    """解锁记录响应"""
    id: UUID
    job_id: UUID
    job_title: str
    contact_info: str
    created_at: datetime
    
    class Config:
        from_attributes = True


class UnlockListResponse(BaseModel):
    """解锁记录列表响应（分页）"""
    items: List[UnlockRecordResponse]
    total: int
    page: int
    page_size: int
