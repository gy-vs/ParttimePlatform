"""Seed initial data

Revision ID: 002
Revises: 001
Create Date: 2026-02-10

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from passlib.context import CryptContext
from datetime import datetime
import uuid

# revision identifiers, used by Alembic.
revision: str = '002'
down_revision: Union[str, None] = '001'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

# 密码加密
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def upgrade() -> None:
    # 获取数据库连接
    bind = op.get_bind()
    
    # 创建测试用户 user/123456
    user_id = str(uuid.uuid4())
    password_hash = pwd_context.hash("123456")
    now = datetime.utcnow()
    
    # 插入用户
    bind.execute(
        sa.text("""
            INSERT INTO users (id, username, email, password_hash, points, created_at, updated_at)
            VALUES (:id, :username, :email, :password_hash, :points, :created_at, :updated_at)
        """),
        {
            "id": user_id,
            "username": "user",
            "email": "user@example.com",
            "password_hash": password_hash,
            "points": 1000,
            "created_at": now,
            "updated_at": now,
        }
    )
    
    # 插入注册积分记录
    bind.execute(
        sa.text("""
            INSERT INTO point_transactions (id, user_id, type, amount, balance, description, created_at)
            VALUES (:id, :user_id, :type, :amount, :balance, :description, :created_at)
        """),
        {
            "id": str(uuid.uuid4()),
            "user_id": user_id,
            "type": "register",
            "amount": 1000,
            "balance": 1000,
            "description": "新用户注册奖励",
            "created_at": now,
        }
    )
    
    # 创建5个兼职信息
    jobs_data = [
        {
            "title": "周末餐厅服务员",
            "description": "招聘周末兼职服务员，工作时间灵活，包吃。主要负责点餐、上菜、清理桌面等工作。环境良好，同事友善，适合学生兼职。",
            "contact_info": "张经理 138-1234-5678",
            "salary_range": "100-150元/天",
            "location": "北京市朝阳区",
            "job_type": "周末",
        },
        {
            "title": "线上英语家教",
            "description": "招聘线上英语家教，辅导初中学生英语作业和提升口语能力。要求英语六级以上，有耐心，表达能力强。时间灵活，可远程工作。",
            "contact_info": "李老师 微信: english_tutor",
            "salary_range": "80-120元/小时",
            "location": "线上远程",
            "job_type": "线上",
        },
        {
            "title": "展会临时促销员",
            "description": "大型展会招聘临时促销员，工作3天。负责展台接待、产品介绍、发放宣传资料。提供培训，有展会经验者优先。",
            "contact_info": "王主管 电话: 139-8765-4321",
            "salary_range": "200-250元/天",
            "location": "上海市浦东新区",
            "job_type": "短期",
        },
        {
            "title": "数据录入员",
            "description": "招聘长期兼职数据录入员，在家即可工作。要求打字速度快、细心认真、有电脑。按件计费，多劳多得，时间自由。",
            "contact_info": "HR邮箱: hr@dataentry.com",
            "salary_range": "3000-5000元/月",
            "location": "线上远程",
            "job_type": "长期",
        },
        {
            "title": "摄影助理",
            "description": "婚纱摄影工作室招聘周末摄影助理。协助摄影师进行拍摄工作，包括灯光调整、道具准备等。热爱摄影、有相关经验者优先。",
            "contact_info": "刘老师 156-2222-3333",
            "salary_range": "150-200元/天",
            "location": "广州市天河区",
            "job_type": "周末",
        },
        # 新增10条兼职信息
        {
            "title": "外卖配送员",
            "description": "招聘兼职外卖配送员，自带电动车优先。工作时间灵活，可选择午餐或晚餐高峰时段。单量充足，多劳多得，当天结算。",
            "contact_info": "配送站点 李站长 187-6543-2100",
            "salary_range": "8-12元/单",
            "location": "深圳市南山区",
            "job_type": "长期",
        },
        {
            "title": "翻译兼职",
            "description": "招聘英语翻译兼职，负责商务文档、合同等翻译工作。要求英语专八或同等水平，翻译准确流畅。可在家办公，按字数计费。",
            "contact_info": "翻译部 陈经理 trans@company.com",
            "salary_range": "100-200元/千字",
            "location": "线上远程",
            "job_type": "线上",
        },
        {
            "title": "超市理货员",
            "description": "连锁超市招聘晚班理货员，负责货架整理、商品补充、价签维护等工作。工作环境好，有空调，适合学生晚间兼职。",
            "contact_info": "人事部 周主管 010-88887777",
            "salary_range": "15-18元/小时",
            "location": "北京市海淀区",
            "job_type": "长期",
        },
        {
            "title": "活动礼仪人员",
            "description": "招聘大型商业活动礼仪人员，负责嘉宾接待、引导签到等工作。身高165cm以上，形象气质佳，有礼仪经验者优先。",
            "contact_info": "活动公司 赵小姐 微信: event_hr",
            "salary_range": "300-500元/场",
            "location": "杭州市西湖区",
            "job_type": "短期",
        },
        {
            "title": "平面设计兼职",
            "description": "招聘兼职平面设计师，负责海报、宣传册、banner等设计工作。熟练使用PS、AI等软件，有创意，能独立完成设计稿。",
            "contact_info": "设计总监 孙先生 design@creative.cn",
            "salary_range": "200-500元/张",
            "location": "线上远程",
            "job_type": "线上",
        },
        {
            "title": "快递分拣员",
            "description": "快递站点招聘临时分拣员，双十一期间急需大量人手。工作简单，主要负责快递包裹分拣和搬运。包三餐，日结工资。",
            "contact_info": "快递站 吴经理 135-7890-1234",
            "salary_range": "180-220元/天",
            "location": "成都市武侯区",
            "job_type": "短期",
        },
        {
            "title": "儿童编程助教",
            "description": "少儿编程培训机构招聘周末助教，协助主讲老师管理课堂、辅导学生。计算机相关专业，有耐心，喜欢与孩子交流。",
            "contact_info": "教务部 林老师 159-3333-4444",
            "salary_range": "120-150元/课时",
            "location": "南京市鼓楼区",
            "job_type": "周末",
        },
        {
            "title": "问卷调查员",
            "description": "市场调研公司招聘兼职问卷调查员，在商场、社区等地进行问卷调查收集。形象良好，沟通能力强，有调查经验者优先。",
            "contact_info": "调研部 郑主管 survey@market.com",
            "salary_range": "10-15元/份",
            "location": "武汉市江汉区",
            "job_type": "短期",
        },
        {
            "title": "视频剪辑师",
            "description": "自媒体团队招聘兼职视频剪辑师，负责短视频后期剪辑、配乐、字幕等工作。熟练使用Pr、剪映等软件，有自己的作品展示。",
            "contact_info": "内容负责人 黄总 微信: video_edit",
            "salary_range": "100-300元/条",
            "location": "线上远程",
            "job_type": "线上",
        },
        {
            "title": "宠物店店员",
            "description": "宠物店招聘周末兼职店员，负责宠物喂养照料、店内清洁、顾客接待等工作。喜欢小动物，有责任心，工作环境温馨。",
            "contact_info": "店长 钱女士 177-8888-9999",
            "salary_range": "100-130元/天",
            "location": "西安市雁塔区",
            "job_type": "周末",
        },
    ]
    
    for job in jobs_data:
        bind.execute(
            sa.text("""
                INSERT INTO jobs (id, user_id, title, description, contact_info, salary_range, location, job_type, status, created_at, updated_at)
                VALUES (:id, :user_id, :title, :description, :contact_info, :salary_range, :location, :job_type, :status, :created_at, :updated_at)
            """),
            {
                "id": str(uuid.uuid4()),
                "user_id": user_id,
                "title": job["title"],
                "description": job["description"],
                "contact_info": job["contact_info"],
                "salary_range": job["salary_range"],
                "location": job["location"],
                "job_type": job["job_type"],
                "status": "active",
                "created_at": now,
                "updated_at": now,
            }
        )


def downgrade() -> None:
    bind = op.get_bind()
    bind.execute(sa.text("DELETE FROM jobs WHERE user_id IN (SELECT id FROM users WHERE username = 'user')"))
    bind.execute(sa.text("DELETE FROM point_transactions WHERE user_id IN (SELECT id FROM users WHERE username = 'user')"))
    bind.execute(sa.text("DELETE FROM users WHERE username = 'user'"))
