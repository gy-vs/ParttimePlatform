"""
统一异常处理模块
提供统一的错误格式和错误码
"""
from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from pydantic import ValidationError
from typing import Union
import traceback

from app.core.logging import get_logger

logger = get_logger("exceptions")


# 错误码定义
class ErrorCode:
    """错误码枚举"""
    # 通用错误 (1000-1999)
    UNKNOWN_ERROR = 1000
    VALIDATION_ERROR = 1001
    NOT_FOUND = 1002
    PERMISSION_DENIED = 1003
    
    # 认证错误 (2000-2999)
    UNAUTHORIZED = 2000
    INVALID_TOKEN = 2001
    TOKEN_EXPIRED = 2002
    
    # 业务错误 (3000-3999)
    INSUFFICIENT_POINTS = 3000
    USER_EXISTS = 3001
    EMAIL_EXISTS = 3002
    JOB_NOT_FOUND = 3003
    ALREADY_UNLOCKED = 3004
    CANNOT_UNLOCK_OWN = 3005
    ORDER_NOT_FOUND = 3006
    ORDER_STATUS_ERROR = 3007


# 错误消息映射
ERROR_MESSAGES = {
    ErrorCode.UNKNOWN_ERROR: "服务器内部错误",
    ErrorCode.VALIDATION_ERROR: "请求参数验证失败",
    ErrorCode.NOT_FOUND: "资源不存在",
    ErrorCode.PERMISSION_DENIED: "无权限访问",
    ErrorCode.UNAUTHORIZED: "未登录或登录已过期",
    ErrorCode.INVALID_TOKEN: "无效的认证令牌",
    ErrorCode.TOKEN_EXPIRED: "认证令牌已过期",
    ErrorCode.INSUFFICIENT_POINTS: "积分不足",
    ErrorCode.USER_EXISTS: "用户名已被使用",
    ErrorCode.EMAIL_EXISTS: "邮箱已被注册",
    ErrorCode.JOB_NOT_FOUND: "兼职信息不存在",
    ErrorCode.ALREADY_UNLOCKED: "已经解锁过该兼职的联系方式",
    ErrorCode.CANNOT_UNLOCK_OWN: "无法解锁自己发布的兼职信息",
    ErrorCode.ORDER_NOT_FOUND: "订单不存在",
    ErrorCode.ORDER_STATUS_ERROR: "订单状态异常",
}


class APIError(HTTPException):
    """自定义 API 异常"""
    def __init__(
        self,
        status_code: int,
        error_code: int,
        message: str = None,
        detail: str = None
    ):
        self.error_code = error_code
        self.message = message or ERROR_MESSAGES.get(error_code, "未知错误")
        self.detail_info = detail
        super().__init__(status_code=status_code, detail=self.message)


def create_error_response(
    error_code: int,
    message: str,
    detail: Union[str, list, dict] = None
) -> dict:
    """
    创建统一的错误响应格式
    """
    response = {
        "success": False,
        "error": {
            "code": error_code,
            "message": message,
        }
    }
    if detail:
        response["error"]["detail"] = detail
    return response


def setup_exception_handlers(app: FastAPI) -> None:
    """
    设置全局异常处理器
    """
    
    @app.exception_handler(APIError)
    async def api_error_handler(request: Request, exc: APIError) -> JSONResponse:
        """处理自定义 API 异常"""
        logger.warning(f"API错误: code={exc.error_code}, message={exc.message}, path={request.url.path}")
        return JSONResponse(
            status_code=exc.status_code,
            content=create_error_response(
                error_code=exc.error_code,
                message=exc.message,
                detail=exc.detail_info
            )
        )
    
    @app.exception_handler(HTTPException)
    async def http_exception_handler(request: Request, exc: HTTPException) -> JSONResponse:
        """处理 HTTP 异常"""
        # 根据状态码映射错误码
        error_code_map = {
            400: ErrorCode.VALIDATION_ERROR,
            401: ErrorCode.UNAUTHORIZED,
            403: ErrorCode.PERMISSION_DENIED,
            404: ErrorCode.NOT_FOUND,
        }
        error_code = error_code_map.get(exc.status_code, ErrorCode.UNKNOWN_ERROR)
        
        logger.warning(f"HTTP异常: status={exc.status_code}, detail={exc.detail}, path={request.url.path}")
        return JSONResponse(
            status_code=exc.status_code,
            content=create_error_response(
                error_code=error_code,
                message=str(exc.detail)
            )
        )
    
    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
        """处理请求验证异常"""
        errors = []
        for error in exc.errors():
            field = ".".join(str(loc) for loc in error["loc"] if loc != "body")
            errors.append({
                "field": field,
                "message": error["msg"]
            })
        
        logger.warning(f"验证错误: path={request.url.path}, errors={errors}")
        return JSONResponse(
            status_code=422,
            content=create_error_response(
                error_code=ErrorCode.VALIDATION_ERROR,
                message="请求参数验证失败",
                detail=errors
            )
        )
    
    @app.exception_handler(Exception)
    async def general_exception_handler(request: Request, exc: Exception) -> JSONResponse:
        """处理所有未捕获的异常"""
        # 记录完整的错误堆栈
        logger.error(f"未处理异常: path={request.url.path}, error={str(exc)}")
        logger.error(traceback.format_exc())
        
        return JSONResponse(
            status_code=500,
            content=create_error_response(
                error_code=ErrorCode.UNKNOWN_ERROR,
                message="服务器内部错误，请稍后重试"
            )
        )
