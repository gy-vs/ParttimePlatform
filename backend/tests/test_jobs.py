# 兼职模块测试
import pytest


class TestJobEndpoints:
    """兼职接口测试"""
    
    def test_get_jobs_list(self, client):
        """测试获取兼职列表"""
        response = client.get("/api/jobs")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, dict)
        assert "items" in data or isinstance(data, list)
    
    def test_get_job_detail_not_found(self, client):
        """测试获取不存在的兼职详情"""
        response = client.get("/api/jobs/99999")
        assert response.status_code == 404
    
    def test_create_job_unauthorized(self, client):
        """测试未登录时发布兼职"""
        response = client.post("/api/jobs", json={
            "title": "测试兼职",
            "description": "这是一个测试",
            "salary": "100元/小时",
            "location": "北京",
            "contact_info": "13800138000"
        })
        assert response.status_code in [401, 403]
