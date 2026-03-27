"""
认证相关 Schema
"""
from pydantic import BaseModel, EmailStr, Field, field_validator
from app.core.validators import validate_username, validate_password, ValidationError


class RegisterRequest(BaseModel):
    """注册请求"""
    username: str = Field(..., min_length=3, max_length=30, description="用户名")
    email: EmailStr = Field(..., description="邮箱")
    password: str = Field(..., min_length=6, max_length=50, description="密码")
    
    @field_validator('username')
    @classmethod
    def validate_username_field(cls, v: str) -> str:
        """校验用户名格式"""
        try:
            return validate_username(v)
        except ValidationError as e:
            raise ValueError(e.message)
    
    @field_validator('password')
    @classmethod
    def validate_password_field(cls, v: str) -> str:
        """校验密码强度"""
        try:
            return validate_password(v)
        except ValidationError as e:
            raise ValueError(e.message)


class LoginRequest(BaseModel):
    """登录请求"""
    username: str = Field(..., description="用户名或邮箱")
    password: str = Field(..., description="密码")


class TokenResponse(BaseModel):
    """Token 响应"""
    access_token: str
    token_type: str
    user: "UserResponse"
    
    class Config:
        from_attributes = True


# 避免循环导入
from app.schemas.user import UserResponse
TokenResponse.model_rebuild()
