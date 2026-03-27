"""
应用配置
"""
import secrets
import warnings
from pydantic_settings import BaseSettings
from pydantic import field_validator
from typing import List


def generate_secret_key() -> str:
    """生成安全的随机密钥"""
    return secrets.token_urlsafe(32)


class Settings(BaseSettings):
    """应用设置"""
    
    # 数据库
    database_url: str = "postgresql://parttime:parttime123@localhost:5432/parttime_db"
    
    # JWT - 必须通过环境变量设置，否则生成随机密钥（注意：会在每次重启时变化）
    secret_key: str = ""
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24 * 7  # 7 天
    
    # CORS
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    
    # 积分规则
    points_initial: int = 1000  # 注册赠送积分
    points_post_job: int = 200  # 发布兼职消耗积分
    points_unlock_contact: int = 300  # 获取联系方式消耗积分
    points_per_yuan: int = 100  # 1 元 = 100 积分
    
    @field_validator('secret_key', mode='before')
    @classmethod
    def validate_secret_key(cls, v: str) -> str:
        """校验并生成 secret_key"""
        # 检查是否为默认的不安全密钥
        unsafe_keys = [
            "",
            "your-super-secret-key-change-in-production",
            "changeme",
            "secret",
        ]
        
        if v in unsafe_keys:
            # 在生产环境中应该报警告
            new_key = generate_secret_key()
            warnings.warn(
                f"警告: SECRET_KEY 未设置或使用了不安全的默认值。"
                f"已自动生成随机密钥。在生产环境中，请务必通过环境变量设置 SECRET_KEY。",
                UserWarning
            )
            return new_key
        return v
    
    @property
    def cors_origins_list(self) -> List[str]:
        """获取 CORS 源列表"""
        return [origin.strip() for origin in self.cors_origins.split(",")]
    
    class Config:
        env_file = ".env"


settings = Settings()
