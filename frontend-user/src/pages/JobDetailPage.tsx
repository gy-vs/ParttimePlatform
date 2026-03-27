import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getJobDetail, unlockContact } from '../services/jobs'
import { useAuthStore } from '../store/auth'
import { useToast } from '../components/Toast'
import type { JobDetail } from '../types'
import {
  MapPin,
  Coins,
  Clock,
  User,
  Phone,
  Lock,
  Unlock,
  Loader2,
  Home,
  ChevronRight,
  MessageCircle,
  Send,
} from 'lucide-react'

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const toast = useToast()
  const { isAuthenticated, user, updateUser } = useAuthStore()
  const [job, setJob] = useState<JobDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [unlocking, setUnlocking] = useState(false)
  const [error, setError] = useState('')
  const [replyMessage, setReplyMessage] = useState('')
  const [showReplyForm, setShowReplyForm] = useState(false)

  useEffect(() => {
    if (id) {
      loadJob()
    }
  }, [id])

  const loadJob = async () => {
    try {
      setLoading(true)
      const data = await getJobDetail(id!)
      setJob(data)
    } catch (error) {
      console.error('Failed to load job:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApply = () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    setShowReplyForm(true)
  }

  const handleSubmitReply = async () => {
    if (!job) return

    if (!replyMessage.trim()) {
      setError('请输入申请/回复内容')
      return
    }

    if (user && user.points < job.unlock_cost) {
      setError(`积分不足，申请需要 ${job.unlock_cost} 积分，当前积分 ${user.points}`)
      return
    }

    try {
      setUnlocking(true)
      setError('')
      const updatedJob = await unlockContact(job.id)
      setJob(updatedJob)
      setShowReplyForm(false)
      setReplyMessage('')
      // 更新用户积分
      if (user) {
        updateUser({ points: user.points - job.unlock_cost })
      }
      toast.success('申请成功，已获取联系方式！')
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || err.response?.data?.error?.message || '申请失败，请重试'
      setError(errorMsg)
      toast.error(errorMsg)
    } finally {
      setUnlocking(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (loading) {
    return (
      <div className="flex-1 flex justify-center items-center py-20 bg-[#f5f5f5]">
        <Loader2 className="h-8 w-8 text-orange-500 animate-spin" />
      </div>
    )
  }

  if (!job) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20 bg-[#f5f5f5]">
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <p className="text-gray-500 text-lg mb-4">兼职信息不存在</p>
          <button
            onClick={() => navigate('/')}
            className="text-orange-500 hover:text-orange-600 font-medium"
          >
            返回首页
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 bg-[#f5f5f5]">
      <div className="page-container py-6">
        {/* 居中容器 - 包含面包屑和卡片 */}
        <div className="max-w-3xl mx-auto">
          {/* 面包屑导航 */}
          <nav className="mb-4">
            <ol className="flex items-center text-sm">
              <li className="flex items-center">
                <Link
                  to="/"
                  className="flex items-center gap-1 text-gray-500 hover:text-orange-500 transition-colors"
                >
                  <Home className="h-4 w-4" />
                  <span>首页</span>
                </Link>
              </li>
              <li className="flex items-center">
                <ChevronRight className="h-4 w-4 text-gray-400 mx-2" />
                <span className="text-gray-700 font-medium">兼职详情</span>
              </li>
            </ol>
          </nav>

          {/* 主卡片 */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {/* 头部 */}
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-8">
              <h1 className="text-2xl font-bold text-white mb-4">{job.title}</h1>
              <div className="flex flex-wrap items-center gap-4 text-orange-100">
                {job.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {job.location}
                  </span>
                )}
                {job.salary_range && (
                  <span className="flex items-center gap-1 bg-white/20 px-3 py-1 rounded-full text-white">
                    <Coins className="h-4 w-4" />
                    {job.salary_range}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {formatDate(job.created_at)}
                </span>
              </div>
            </div>

            {/* 内容 */}
            <div className="p-6 space-y-6">
              {/* 发布者信息 */}
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                  <User className="h-6 w-6 text-orange-500" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{job.publisher_name}</p>
                  <p className="text-sm text-gray-500">发布者</p>
                </div>
              </div>

              {/* 兼职描述 */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-3">兼职内容</h2>
                <div className="text-gray-600 whitespace-pre-wrap leading-relaxed">
                  {job.description}
                </div>
              </div>

              {/* 联系方式 */}
              <div className="border-t pt-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  联系方式
                </h2>

                {error && (
                  <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg mb-4 text-sm">
                    {error}
                  </div>
                )}

                {job.is_unlocked ? (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-green-700 mb-2">
                      <Unlock className="h-5 w-5" />
                      <span className="font-medium">已获取联系方式</span>
                    </div>
                    <p className="text-green-800 text-lg font-medium">
                      {job.contact_info}
                    </p>
                  </div>
                ) : showReplyForm ? (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                    <div className="flex items-center gap-2 text-gray-700 mb-4">
                      <MessageCircle className="h-5 w-5" />
                      <span className="font-medium">申请获取联系方式</span>
                    </div>
                    <p className="text-gray-500 text-sm mb-4">
                      请简单介绍一下自己，说明申请原因（发布者可能会看到您的申请信息）
                    </p>
                    <textarea
                      value={replyMessage}
                      onChange={(e) => setReplyMessage(e.target.value)}
                      placeholder="例如：您好，我对这份兼职很感兴趣，希望能了解更多详情..."
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all resize-none"
                      rows={3}
                    />
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center gap-2 text-orange-500 text-sm">
                        <Coins className="h-4 w-4" />
                        <span>需要 {job.unlock_cost} 积分</span>
                      </div>
                      <div className="flex gap-3">
                        <button
                          onClick={() => {
                            setShowReplyForm(false)
                            setReplyMessage('')
                            setError('')
                          }}
                          className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          取消
                        </button>
                        <button
                          onClick={handleSubmitReply}
                          disabled={unlocking || !replyMessage.trim()}
                          className="px-6 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 focus:ring-4 focus:ring-orange-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                          {unlocking ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              提交中...
                            </>
                          ) : (
                            <>
                              <Send className="h-4 w-4" />
                              提交申请
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
                    <Lock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">回复/申请后即可查看联系方式</p>
                    <div className="flex items-center justify-center gap-2 text-orange-500 mb-4">
                      <Coins className="h-5 w-5" />
                      <span className="font-medium">需要 {job.unlock_cost} 积分</span>
                    </div>
                    <button
                      onClick={handleApply}
                      className="px-8 py-3 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 focus:ring-4 focus:ring-orange-200 transition-all flex items-center justify-center gap-2 mx-auto"
                    >
                      <MessageCircle className="h-5 w-5" />
                      我要申请
                    </button>
                    {!isAuthenticated && (
                      <p className="text-gray-500 text-sm mt-3">
                        请先登录后再申请
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
