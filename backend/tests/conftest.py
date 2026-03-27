# 测试配置文件
import pytest
from fastapi.testclient import TestClient
from app.main import app


@pytest.fixture
def client():
    """创建测试客户端"""
    return TestClient(app)


@pytest.fixture
def auth_headers(client):
    """获取认证头（用于需要登录的测试）"""
    # 注册测试用户
    register_data = {
        "username": "testuser",
        "password": "Test123456",
        "phone": "13800138000"
    }
    client.post("/api/auth/register", json=register_data)
    
    # 登录获取 token
    login_data = {
        "username": "testuser",
        "password": "Test123456"
    }
    response = client.post("/api/auth/login", json=login_data)
    token = response.json().get("access_token")
    
    return {"Authorization": f"Bearer {token}"}
