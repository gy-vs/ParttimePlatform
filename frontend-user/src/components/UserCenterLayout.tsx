import { NavLink, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/auth'
import {
  User,
  Briefcase,
  Unlock,
  FileText,
  CreditCard,
  Coins,
  ChevronRight,
} from 'lucide-react'

interface UserCenterLayoutProps {
  children: React.ReactNode
  title: string
}

const menuItems = [
  {
    icon: User,
    label: '账户概览',
    path: '/profile',
  },
  {
    icon: Briefcase,
    label: '我的发布',
    path: '/my-jobs',
  },
  {
    icon: Unlock,
    label: '我的获取',
    path: '/my-unlocks',
  },
  {
    icon: FileText,
    label: '积分明细',
    path: '/points',
  },
  {
    icon: CreditCard,
    label: '积分充值',
    path: '/recharge',
  },
]

export default function UserCenterLayout({ children, title }: UserCenterLayoutProps) {
  const { user } = useAuthStore()
  const location = useLocation()

  if (!user) {
    return null
  }

  return (
    <div className="flex-1 bg-[#f5f5f5]">
      {/* 居中容器内的两栏布局 */}
      <div className="page-container-wide py-6">
        <div className="flex gap-6 min-h-content">
          {/* 左侧菜单 - 桌面端，充满整个容器高度 */}
          <aside className="hidden lg:flex lg:flex-col w-64 bg-white rounded-xl shadow-sm flex-shrink-0">
          {/* 用户信息卡片 */}
          <div className="p-5">
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl px-4 py-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <User className="h-6 w-6 text-white" />
                </div>
                <div className="text-white min-w-0">
                  <p className="font-semibold truncate">{user.username}</p>
                  <p className="text-xs text-orange-100 truncate">{user.email}</p>
                </div>
              </div>
            </div>
            <div className="mt-4 px-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">积分余额</span>
                <div className="flex items-center gap-1 text-orange-500">
                  <Coins className="h-4 w-4" />
                  <span className="font-bold">{user.points}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 导航菜单 */}
          <nav className="flex-1 py-2 border-t border-gray-100">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-5 py-3 text-sm transition-colors rounded-lg mx-2 my-0.5 ${
                    isActive
                      ? 'bg-orange-50 text-orange-600'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <item.icon className={`h-5 w-5 ${isActive ? 'text-orange-500' : 'text-gray-400'}`} />
                  <span className={isActive ? 'font-medium' : ''}>{item.label}</span>
                </NavLink>
              )
            })}
          </nav>
        </aside>

          {/* 右侧内容区 */}
          <main className="flex-1 min-w-0">
            {/* 面包屑导航 - 移动端 */}
            <div className="lg:hidden px-4 py-3 bg-white rounded-xl shadow-sm mb-4">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <span>个人中心</span>
                <ChevronRight className="h-4 w-4" />
                <span className="text-gray-900 font-medium">{title}</span>
              </div>
            </div>

            {/* 页面标题 - 桌面端 */}
            <div className="hidden lg:block mb-5">
              <h1 className="text-xl font-bold text-gray-900">{title}</h1>
            </div>

            {/* 内容区域 - 确保最小高度 */}
            <div className="min-h-[500px]">
              {children}
            </div>
          </main>
        </div>
      </div>

      {/* 移动端底部导航 */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40">
        <div className="flex">
          {menuItems.slice(0, 5).map((item) => {
            const isActive = location.pathname === item.path
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={`flex-1 flex flex-col items-center gap-1 py-2 text-xs ${
                  isActive ? 'text-orange-500' : 'text-gray-500'
                }`}
              >
                <item.icon className="h-5 w-5" />
                <span>{item.label.slice(0, 2)}</span>
              </NavLink>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
