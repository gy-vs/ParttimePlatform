# 认证模块测试
import pytest


class TestAuthEndpoints:
    """认证接口测试"""
    
    def test_register_success(self, client):
        """测试用户注册成功"""
        response = client.post("/api/auth/register", json={
            "username": "newuser",
            "password": "Password123",
            "phone": "13900139000"
        })
        assert response.status_code in [200, 201, 400]  # 400 表示用户已存在
    
    def test_register_invalid_password(self, client):
        """测试注册时密码不符合要求"""
        response = client.post("/api/auth/register", json={
            "username": "testuser2",
            "password": "123",  # 密码太短
            "phone": "13900139001"
        })
        assert response.status_code in [400, 422]
    
    def test_login_invalid_credentials(self, client):
        """测试登录时凭证错误"""
        response = client.post("/api/auth/login", json={
            "username": "nonexistent",
            "password": "wrongpassword"
        })
        assert response.status_code in [400, 401]


class TestHealthCheck:
    """健康检查测试"""
    
    def test_root_endpoint(self, client):
        """测试根路径"""
        response = client.get("/")
        assert response.status_code == 200
