import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createJob } from '../services/jobs'
import { useAuthStore } from '../store/auth'
import { useToast } from '../components/Toast'
import { Briefcase, Coins, Loader2, AlertCircle } from 'lucide-react'

export default function PostJobPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { user, updateUser } = useAuthStore()
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    contact_info: '',
    salary_range: '',
    location: '',
    job_type: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const POST_COST = 200 // 发布消耗积分

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // 验证
    if (!formData.title || !formData.description || !formData.contact_info) {
      setError('请填写所有必填字段')
      return
    }

    if (formData.description.length < 10) {
      setError('兼职内容描述至少 10 个字符')
      return
    }

    if (user && user.points < POST_COST) {
      setError(`积分不足，发布兼职需要 ${POST_COST} 积分，当前积分 ${user.points}`)
      return
    }

    try {
      setLoading(true)
      await createJob({
        title: formData.title,
        description: formData.description,
        contact_info: formData.contact_info,
        salary_range: formData.salary_range || undefined,
        location: formData.location || undefined,
        job_type: formData.job_type || undefined,
      })
      // 更新用户积分
      if (user) {
        updateUser({ points: user.points - POST_COST })
      }
      toast.success('兼职信息发布成功！')
      navigate('/my-jobs')
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || err.response?.data?.error?.message || '发布失败，请重试'
      setError(errorMsg)
      toast.error(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex-1 bg-[#f5f5f5]">
      <div className="page-container py-6">
        <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-sm p-6 md:p-8">
        {/* 标题 */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
            <Briefcase className="h-6 w-6 text-orange-500" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">发布兼职信息</h1>
            <p className="text-gray-500 text-sm flex items-center gap-1">
              <Coins className="h-4 w-4 text-orange-500" />
              消耗 {POST_COST} 积分
            </p>
          </div>
        </div>

        {/* 积分提示 */}
        {user && user.points < POST_COST && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-orange-800">积分不足</p>
              <p className="text-orange-700 text-sm">
                发布兼职需要 {POST_COST} 积分，当前积分 {user.points}。
                <button
                  onClick={() => navigate('/recharge')}
                  className="text-orange-600 hover:underline ml-1"
                >
                  立即充值
                </button>
              </p>
            </div>
          </div>
        )}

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
              兼职标题 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
              placeholder="例如：周末家教招聘"
              maxLength={200}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              兼职内容 <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all resize-none"
              placeholder="详细描述兼职内容、工作要求、工作时间等信息..."
              rows={6}
            />
            <p className="text-gray-400 text-sm mt-1">至少 10 个字符</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              联系方式 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.contact_info}
              onChange={(e) =>
                setFormData({ ...formData, contact_info: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
              placeholder="手机号/微信号/邮箱等"
            />
            <p className="text-gray-400 text-sm mt-1">
              联系方式将被隐藏，其他用户需消耗积分解锁
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                薪资范围
              </label>
              <input
                type="text"
                value={formData.salary_range}
                onChange={(e) =>
                  setFormData({ ...formData, salary_range: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                placeholder="例如：100-150元/小时"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                工作地点
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                placeholder="例如：北京市朝阳区"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              兼职类型
            </label>
            <select
              value={formData.job_type}
              onChange={(e) =>
                setFormData({ ...formData, job_type: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
            >
              <option value="">请选择类型</option>
              <option value="家教">家教</option>
              <option value="促销">促销</option>
              <option value="服务员">服务员</option>
              <option value="派单">派单</option>
              <option value="线上">线上兼职</option>
              <option value="翻译">翻译</option>
              <option value="设计">设计</option>
              <option value="其他">其他</option>
            </select>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={loading || (user && user.points < POST_COST)}
              className="w-full py-3 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 focus:ring-4 focus:ring-orange-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  发布中...
                </>
              ) : (
                <>
                  发布兼职（消耗 {POST_COST} 积分）
                </>
              )}
            </button>
          </div>
        </form>
        </div>
      </div>
    </div>
  )
}
