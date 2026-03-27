import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register } from '../services/auth'
import { Briefcase, Eye, EyeOff, Loader2 } from 'lucide-react'

export default function RegisterPage() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // 邮箱格式验证
  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  // 解析后端错误信息
  const parseError = (err: any): string => {
    const responseData = err.response?.data
    
    // 新格式：{ success: false, error: { code, message, detail } }
    if (responseData?.error) {
      const errorObj = responseData.error
      
      // 如果有详细的验证错误
      if (Array.isArray(errorObj.detail) && errorObj.detail.length > 0) {
        const firstError = errorObj.detail[0]
        const field = firstError.field
        const msg = firstError.message
        
        // 字段名映射
        const fieldNames: Record<string, string> = {
          email: '邮箱',
          username: '用户名',
          password: '密码',
        }
        
        // 常见错误消息映射
        if (msg?.includes('at least')) {
          return '密码长度至少 6 位'
        }
        if (msg?.includes('email')) {
          return '请输入有效的邮箱地址'
        }
        
        return `${fieldNames[field] || field}：${msg}`
      }
      
      // 返回通用错误消息
      return errorObj.message || '注册失败，请重试'
    }
    
    // 旧格式兼容：{ detail: ... }
    const detail = responseData?.detail
    if (!detail) return '注册失败，请重试'
    
    // 如果是字符串，直接返回
    if (typeof detail === 'string') return detail
    
    // 如果是数组（验证错误），解析第一个错误
    if (Array.isArray(detail) && detail.length > 0) {
      const firstError = detail[0]
      const field = firstError.loc?.[1]
      const msg = firstError.msg
      
      // 字段名映射
      const fieldNames: Record<string, string> = {
        email: '邮箱',
        username: '用户名',
        password: '密码',
      }
      
      // 常见错误消息映射
      if (msg?.includes('email address')) {
        return '请输入有效的邮箱地址（例如：example@example.com）'
      }
      
      return `${fieldNames[field] || field}格式不正确`
    }
    
    return '注册失败，请重试'
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // 验证
    if (!formData.username || !formData.email || !formData.password) {
      setError('请填写所有必填字段')
      return
    }

    if (formData.username.length < 2) {
      setError('用户名至少 2 个字符')
      return
    }

    if (!isValidEmail(formData.email)) {
      setError('请输入有效的邮箱地址（例如：example@example.com）')
      return
    }

    if (formData.password.length < 6) {
      setError('密码长度至少 6 位')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError('两次输入的密码不一致')
      return
    }

    try {
      setLoading(true)
      await register({
        username: formData.username,
        email: formData.email,
        password: formData.password,
      })
      // 立即跳转到登录页，通过 state 传递成功消息
      navigate('/login', { state: { message: '注册成功！恭喜获得 1000 积分' } })
    } catch (err: any) {
      setError(parseError(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center py-8 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-xl shadow-sm p-8">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-orange-100 rounded-xl mb-4">
              <Briefcase className="h-7 w-7 text-orange-500" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">注册兼职平台</h1>
            <p className="text-gray-500 mt-2 text-sm">
              注册即送 <span className="text-orange-500 font-bold">1000</span> 积分
            </p>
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
                用户名 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.username}
                onChange={(e) =>
                  setFormData({ ...formData, username: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                placeholder="请输入用户名"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                邮箱 <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                placeholder="请输入邮箱"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                密码 <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all pr-12"
                  placeholder="请输入密码（至少 6 位）"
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

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                确认密码 <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                value={formData.confirmPassword}
                onChange={(e) =>
                  setFormData({ ...formData, confirmPassword: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                placeholder="请再次输入密码"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 focus:ring-4 focus:ring-orange-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  注册中...
                </>
              ) : (
                '立即注册'
              )}
            </button>
          </form>

          {/* 登录链接 */}
          <p className="text-center text-gray-600 mt-6 text-sm">
            已有账户？
            <Link
              to="/login"
              className="text-orange-500 hover:text-orange-600 font-medium ml-1"
            >
              立即登录
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
