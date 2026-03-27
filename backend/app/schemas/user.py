"""
用户相关 Schema
"""
from pydantic import BaseModel, EmailStr
from datetime import datetime
from uuid import UUID


class UserResponse(BaseModel):
    """用户响应"""
    id: UUID
    username: str
    email: EmailStr
    points: int
    created_at: datetime
    
    class Config:
        from_attributes = True
