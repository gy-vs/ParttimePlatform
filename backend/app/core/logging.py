"""
日志配置模块
提供统一的日志格式和配置
"""
import logging
import sys
from typing import Optional


def setup_logging(
    level: str = "INFO",
    format_string: Optional[str] = None
) -> logging.Logger:
    """
    配置并返回应用日志器
    
    Args:
        level: 日志级别 (DEBUG, INFO, WARNING, ERROR, CRITICAL)
        format_string: 自定义日志格式
    
    Returns:
        配置好的日志器
    """
    if format_string is None:
        format_string = (
            "%(asctime)s | %(levelname)-8s | %(name)s:%(funcName)s:%(lineno)d | %(message)s"
        )
    
    # 配置根日志器
    logging.basicConfig(
        level=getattr(logging, level.upper(), logging.INFO),
        format=format_string,
        datefmt="%Y-%m-%d %H:%M:%S",
        handlers=[
            logging.StreamHandler(sys.stdout)
        ]
    )
    
    # 获取应用日志器
    logger = logging.getLogger("parttime_platform")
    logger.setLevel(getattr(logging, level.upper(), logging.INFO))
    
    # 减少第三方库的日志噪音
    logging.getLogger("uvicorn.access").setLevel(logging.WARNING)
    logging.getLogger("sqlalchemy.engine").setLevel(logging.WARNING)
    
    return logger


# 创建默认日志器
logger = setup_logging()


def get_logger(name: str) -> logging.Logger:
    """
    获取指定名称的子日志器
    
    Args:
        name: 日志器名称（通常是模块名）
    
    Returns:
        子日志器
    """
    return logging.getLogger(f"parttime_platform.{name}")
