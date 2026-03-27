import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/auth'
import UserCenterLayout from '../components/UserCenterLayout'
import {
  Coins,
  Briefcase,
  Unlock,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Calendar,
} from 'lucide-react'
import { getPointTransactions } from '../services/points'
import { getMyJobs, getMyUnlocks } from '../services/jobs'
import type { PointTransaction, Job, UnlockRecord } from '../types'

export default function ProfilePage() {
  const { user } = useAuthStore()
  const [recentTransactions, setRecentTransactions] = useState<PointTransaction[]>([])
  const [recentJobs, setRecentJobs] = useState<Job[]>([])
  const [recentUnlocks, setRecentUnlocks] = useState<UnlockRecord[]>([])
  const [stats, setStats] = useState({
    totalJobs: 0,
    totalUnlocks: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      const [transactionsRes, jobsRes, unlocksRes] = await Promise.all([
        getPointTransactions({ page: 1, page_size: 5 }),
        getMyJobs(),
        getMyUnlocks(),
      ])
      setRecentTransactions(transactionsRes.items)
      setRecentJobs(jobsRes.slice(0, 3))
      setRecentUnlocks(unlocksRes.slice(0, 3))
      setStats({
        totalJobs: jobsRes.length,
        totalUnlocks: unlocksRes.length,
      })
    } catch (error) {
      console.error('Failed to load dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getTransactionLabel = (type: string) => {
    const labels: Record<string, string> = {
      register: '注册奖励',
      post: '发布兼职',
      unlock: '获取联系方式',
      recharge: '积分充值',
    }
    return labels[type] || type
  }

  if (!user) return null

  return (
    <UserCenterLayout title="账户概览">
      {loading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-xl p-6 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-20 mb-3"></div>
                <div className="h-8 bg-gray-200 rounded w-24"></div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* 数据概览卡片 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* 积分余额 */}
            <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white">
              <div className="flex items-center gap-2 mb-2">
                <Coins className="h-5 w-5 text-orange-200" />
                <span className="text-sm text-orange-100">积分余额</span>
              </div>
              <p className="text-3xl font-bold">{user.points}</p>
              <Link
                to="/recharge"
                className="inline-flex items-center gap-1 mt-3 text-sm text-orange-100 hover:text-white transition-colors"
              >
                去充值 <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* 已发布 */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                  <Briefcase className="h-4 w-4 text-blue-500" />
                </div>
                <span className="text-sm text-gray-500">已发布</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.totalJobs}</p>
              <Link
                to="/my-jobs"
                className="inline-flex items-center gap-1 mt-3 text-sm text-gray-500 hover:text-orange-500 transition-colors"
              >
                查看全部 <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* 已获取 */}
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center">
                  <Unlock className="h-4 w-4 text-green-500" />
                </div>
                <span className="text-sm text-gray-500">已获取</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">{stats.totalUnlocks}</p>
              <Link
                to="/my-unlocks"
                className="inline-flex items-center gap-1 mt-3 text-sm text-gray-500 hover:text-orange-500 transition-colors"
              >
                查看全部 <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* 下方两列布局 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 最近积分变动 */}
            <div className="bg-white rounded-xl shadow-sm flex flex-col">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900">最近积分变动</h2>
                <Link
                  to="/points"
                  className="text-sm text-orange-500 hover:text-orange-600"
                >
                  查看全部
                </Link>
              </div>
              <div className="divide-y divide-gray-50 flex-1">
                {recentTransactions.length === 0 ? (
                  <div className="flex items-center justify-center h-full min-h-[200px] text-gray-400 text-sm">
                    暂无积分记录
                  </div>
                ) : (
                  recentTransactions.slice(0, 4).map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between px-6 py-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          tx.amount > 0 ? 'bg-green-50' : 'bg-red-50'
                        }`}>
                          {tx.amount > 0 ? (
                            <TrendingUp className="h-4 w-4 text-green-500" />
                          ) : (
                            <TrendingDown className="h-4 w-4 text-red-500" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm text-gray-900">{getTransactionLabel(tx.type)}</p>
                          <p className="text-xs text-gray-400">{formatDate(tx.created_at)}</p>
                        </div>
                      </div>
                      <span className={`text-sm font-medium ${
                        tx.amount > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {tx.amount > 0 ? '+' : ''}{tx.amount}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* 最近发布 */}
            <div className="bg-white rounded-xl shadow-sm flex flex-col">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900">最近发布</h2>
                <Link
                  to="/my-jobs"
                  className="text-sm text-orange-500 hover:text-orange-600"
                >
                  查看全部
                </Link>
              </div>
              <div className="divide-y divide-gray-50 flex-1">
                {recentJobs.length === 0 ? (
                  <div className="flex items-center justify-center h-full min-h-[200px] text-gray-400 text-sm">
                    暂无发布记录
                  </div>
                ) : (
                  recentJobs.slice(0, 4).map((job) => (
                    <Link
                      key={job.id}
                      to={`/jobs/${job.id}`}
                      className="block px-6 py-3 hover:bg-gray-50 transition-colors"
                    >
                      <p className="text-sm text-gray-900 truncate">{job.title}</p>
                      <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatDate(job.created_at)}
                      </p>
                    </Link>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* 积分规则说明 */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="font-semibold text-gray-900 mb-4">积分规则</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-green-600 font-bold text-lg">+1000</p>
                <p className="text-sm text-gray-500 mt-1">新用户注册</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-red-600 font-bold text-lg">-200</p>
                <p className="text-sm text-gray-500 mt-1">发布兼职</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-red-600 font-bold text-lg">-300</p>
                <p className="text-sm text-gray-500 mt-1">获取联系方式</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-orange-500 font-bold text-lg">1:100</p>
                <p className="text-sm text-gray-500 mt-1">充值比例(元:积分)</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </UserCenterLayout>
  )
}
