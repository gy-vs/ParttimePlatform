import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/auth'
import {
  Briefcase,
  User,
  LogOut,
  Coins,
  Plus,
  Home,
  Menu,
  X,
} from 'lucide-react'
import { useState } from 'react'

export default function Layout() {
  const { isAuthenticated, user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f5f5]">
      {/* 顶部导航栏 - 全宽背景，内容居中 */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <nav className="page-container-wide">
          <div className="flex items-center justify-between h-14">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
                <Briefcase className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-bold text-gray-900">兼职平台</span>
            </Link>

            {/* 桌面端导航 */}
            <div className="hidden md:flex items-center">
              <Link
                to="/"
                className="px-4 py-2 text-sm text-orange-600 font-medium"
              >
                首页
              </Link>
            </div>

            {/* 右侧操作区 */}
            <div className="hidden md:flex items-center gap-3">
              {isAuthenticated ? (
                <>
                  {/* 发布按钮 */}
                  <Link
                    to="/post"
                    className="flex items-center gap-1.5 px-4 py-2 bg-orange-500 text-white text-sm font-medium rounded-lg hover:bg-orange-600 transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                    发布兼职
                  </Link>

                  {/* 积分显示 */}
                  <Link
                    to="/points"
                    className="flex items-center gap-1.5 px-3 py-1.5 text-orange-600 text-sm"
                  >
                    <Coins className="h-4 w-4" />
                    <span className="font-medium">{user?.points || 0}</span>
                  </Link>

                  {/* 用户菜单 */}
                  <div className="relative group">
                    <button className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:text-orange-600 transition-colors">
                      <User className="h-4 w-4" />
                      <span className="text-sm">{user?.username}</span>
                    </button>

                    {/* 下拉菜单 */}
                    <div className="absolute right-0 mt-1 w-48 bg-white rounded-lg shadow-lg border opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                      <Link
                        to="/profile"
                        className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        个人中心
                      </Link>
                      <Link
                        to="/my-jobs"
                        className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        我的发布
                      </Link>
                      <Link
                        to="/my-unlocks"
                        className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        我的获取
                      </Link>
                      <Link
                        to="/points"
                        className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        积分明细
                      </Link>
                      <Link
                        to="/recharge"
                        className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        积分充值
                      </Link>
                      <hr className="my-1" />
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                      >
                        <LogOut className="h-4 w-4" />
                        退出登录
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="px-4 py-2 text-sm text-gray-700 hover:text-orange-600 transition-colors"
                  >
                    登录
                  </Link>
                  <Link
                    to="/register"
                    className="px-4 py-2 bg-orange-500 text-white text-sm font-medium rounded-lg hover:bg-orange-600 transition-colors"
                  >
                    注册
                  </Link>
                </>
              )}
            </div>

            {/* 移动端菜单按钮 */}
            <div className="md:hidden flex items-center gap-2">
              {isAuthenticated && (
                <Link
                  to="/points"
                  className="flex items-center gap-1 px-2 py-1 text-orange-600 text-sm"
                >
                  <Coins className="h-3.5 w-3.5" />
                  <span className="font-medium">{user?.points || 0}</span>
                </Link>
              )}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-gray-600"
              >
                {mobileMenuOpen ? (
                  <X className="h-6 w-6" />
                ) : (
                  <Menu className="h-6 w-6" />
                )}
              </button>
            </div>
          </div>
        </nav>

        {/* 移动端菜单 */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t bg-white">
            <div className="py-2">
              <Link
                to="/"
                className="block px-4 py-3 text-gray-700 hover:bg-gray-50"
                onClick={() => setMobileMenuOpen(false)}
              >
                首页
              </Link>
              
              {isAuthenticated ? (
                <>
                  <Link
                    to="/post"
                    className="block px-4 py-3 text-orange-600 hover:bg-orange-50"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    发布兼职
                  </Link>
                  <Link
                    to="/profile"
                    className="block px-4 py-3 text-gray-700 hover:bg-gray-50"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    个人中心
                  </Link>
                  <Link
                    to="/my-jobs"
                    className="block px-4 py-3 text-gray-700 hover:bg-gray-50"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    我的发布
                  </Link>
                  <Link
                    to="/my-unlocks"
                    className="block px-4 py-3 text-gray-700 hover:bg-gray-50"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    我的获取
                  </Link>
                  <Link
                    to="/points"
                    className="block px-4 py-3 text-gray-700 hover:bg-gray-50"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    积分明细
                  </Link>
                  <Link
                    to="/recharge"
                    className="block px-4 py-3 text-gray-700 hover:bg-gray-50"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    积分充值
                  </Link>
                  <hr className="my-2" />
                  <button
                    onClick={() => {
                      handleLogout()
                      setMobileMenuOpen(false)
                    }}
                    className="w-full text-left px-4 py-3 text-red-600 hover:bg-red-50"
                  >
                    退出登录
                  </button>
                </>
              ) : (
                <div className="px-4 py-3 space-y-2">
                  <Link
                    to="/login"
                    className="block w-full py-2 text-center text-gray-700 border border-gray-300 rounded-lg"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    登录
                  </Link>
                  <Link
                    to="/register"
                    className="block w-full py-2 text-center text-white bg-orange-500 rounded-lg"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    注册
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* 主内容 - 占满剩余空间 */}
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>

      {/* 页脚 - 全宽背景，内容居中 */}
      <footer className="bg-[#333] text-gray-400 mt-auto">
        <div className="page-container py-6">
          <p className="text-center text-sm">
            © 2026 兼职平台 All Rights Reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}
