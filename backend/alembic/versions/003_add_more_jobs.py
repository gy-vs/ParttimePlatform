"""Add 10 more job listings

Revision ID: 003
Revises: 002
Create Date: 2026-02-10

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from datetime import datetime
import uuid

# revision identifiers, used by Alembic.
revision: str = '003'
down_revision: Union[str, None] = '002'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 获取数据库连接
    bind = op.get_bind()
    now = datetime.utcnow()
    
    # 获取测试用户ID
    result = bind.execute(sa.text("SELECT id FROM users WHERE username = 'user'"))
    row = result.fetchone()
    if not row:
        return
    user_id = str(row[0])
    
    # 新增10条兼职信息
    jobs_data = [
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
    # 删除新增的10条兼职信息（根据标题匹配）
    titles = [
        "外卖配送员", "翻译兼职", "超市理货员", "活动礼仪人员", "平面设计兼职",
        "快递分拣员", "儿童编程助教", "问卷调查员", "视频剪辑师", "宠物店店员"
    ]
    for title in titles:
        bind.execute(sa.text("DELETE FROM jobs WHERE title = :title"), {"title": title})
