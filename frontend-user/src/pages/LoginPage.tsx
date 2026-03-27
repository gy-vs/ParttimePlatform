import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Briefcase, Eye, EyeOff, Loader2, CheckCircle } from 'lucide-react'

export default function LoginPage() {
  const { login } = useAuth()
  const location = useLocation()
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState<string | null>(null)

  // 接收注册成功的消息
  useEffect(() => {
    const state = location.state as { message?: string } | null
    if (state?.message) {
      setToast(state.message)
      // 清除 state 防止刷新后重复显示
      window.history.replaceState({}, document.title)
      // 3秒后自动隐藏 toast
      const timer = setTimeout(() => setToast(null), 3000)
      return () => clearTimeout(timer)
    }
  }, [location.state])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!formData.username || !formData.password) {
      setError('请填写用户名和密码')
      return
    }

    try {
      setLoading(true)
      await login(formData.username, formData.password)
    } catch (err: any) {
      setError(err.response?.data?.detail || '登录失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* Toast 提示 - 屏幕上方水平居中 */}
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex items-center gap-2 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg">
            <CheckCircle className="h-5 w-5" />
            <span className="font-medium">{toast}</span>
          </div>
        </div>
      )}
      <div className="flex-1 flex items-center justify-center py-12 px-4 bg-[#f5f5f5]">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-xl shadow-sm p-8">
            {/* Logo */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-14 h-14 bg-orange-100 rounded-xl mb-4">
                <Briefcase className="h-7 w-7 text-orange-500" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">登录兼职平台</h1>
              <p className="text-gray-500 mt-2 text-sm">欢迎回来！请登录您的账户</p>
            </div>

            {/* 错误提示 */}
            {error && (
              <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg mb-6 text-sm">
                {error}
              </div>
            )}

            {/* 表单 */}
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  用户名 / 邮箱
                </label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) =>
                    setFormData({ ...formData, username: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                  placeholder="请输入用户名或邮箱"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  密码
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all pr-12"
                    placeholder="请输入密码"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 focus:ring-4 focus:ring-orange-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    登录中...
                  </>
                ) : (
                  '登录'
                )}
              </button>
            </form>

            {/* 注册链接 */}
            <p className="text-center text-gray-600 mt-6 text-sm">
              还没有账户？
              <Link
                to="/register"
                className="text-orange-500 hover:text-orange-600 font-medium ml-1"
              >
                立即注册
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
