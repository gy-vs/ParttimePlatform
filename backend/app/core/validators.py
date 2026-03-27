"""
输入校验器模块
提供各种字段的深度校验
"""
import re
from typing import Optional


class ValidationError(Exception):
    """校验错误"""
    def __init__(self, message: str):
        self.message = message
        super().__init__(message)


def validate_username(username: str) -> str:
    """
    校验用户名
    规则：
    - 长度 3-30 字符
    - 只允许字母、数字、下划线
    - 必须以字母开头
    """
    if len(username) < 3:
        raise ValidationError("用户名长度不能少于 3 个字符")
    if len(username) > 30:
        raise ValidationError("用户名长度不能超过 30 个字符")
    if not re.match(r'^[a-zA-Z][a-zA-Z0-9_]*$', username):
        raise ValidationError("用户名只能包含字母、数字和下划线，且必须以字母开头")
    return username


def validate_password(password: str) -> str:
    """
    校验密码
    规则：
    - 长度 6-50 字符
    """
    if len(password) < 6:
        raise ValidationError("密码长度不能少于 6 个字符")
    if len(password) > 50:
        raise ValidationError("密码长度不能超过 50 个字符")
    return password


def validate_phone(phone: Optional[str]) -> Optional[str]:
    """
    校验手机号格式（中国大陆）
    规则：
    - 11位数字
    - 以 1 开头
    - 第二位是 3-9
    """
    if phone is None or phone == "":
        return None
    
    # 移除可能的空格和连字符
    phone = re.sub(r'[\s\-]', '', phone)
    
    if not re.match(r'^1[3-9]\d{9}$', phone):
        raise ValidationError("请输入有效的手机号码（11位数字，以1开头）")
    return phone


def validate_contact_info(contact: str) -> str:
    """
    校验联系方式
    支持格式：
    - 手机号
    - 微信号
    - QQ号
    - 邮箱
    """
    if not contact or len(contact.strip()) == 0:
        raise ValidationError("联系方式不能为空")
    
    contact = contact.strip()
    
    if len(contact) < 5:
        raise ValidationError("联系方式长度至少为 5 个字符")
    if len(contact) > 100:
        raise ValidationError("联系方式长度不能超过 100 个字符")
    
    # 检查是否包含非法字符（允许字母、数字、@、.、_、-、中文）
    if re.search(r'[<>\'\"\\;]', contact):
        raise ValidationError("联系方式包含非法字符")
    
    return contact
