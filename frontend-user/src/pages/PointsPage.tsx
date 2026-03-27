import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getPointTransactions } from '../services/points'
import { useAuthStore } from '../store/auth'
import type { PointTransaction } from '../types'
import UserCenterLayout from '../components/UserCenterLayout'
import {
  FileText,
  Coins,
  ArrowUp,
  ArrowDown,
  Loader2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
} from 'lucide-react'

export default function PointsPage() {
  const { user } = useAuthStore()
  const [transactions, setTransactions] = useState<PointTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const pageSize = 20

  useEffect(() => {
    loadTransactions()
  }, [page])

  const loadTransactions = async () => {
    try {
      setLoading(true)
      const response = await getPointTransactions({ page, page_size: pageSize })
      setTransactions(response.items)
      setTotal(response.total)
    } catch (error) {
      console.error('Failed to load transactions:', error)
    } finally {
      setLoading(false)
    }
  }

  const totalPages = Math.ceil(total / pageSize)

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      register: '注册赠送',
      post_job: '发布兼职',
      unlock_contact: '解锁联系方式',
      recharge: '积分充值',
    }
    return labels[type] || type
  }

  return (
    <UserCenterLayout title="积分明细">
      <div className="space-y-4">
        {/* 顶部：余额卡片 + 快捷操作 + 规则 */}
        <div className="bg-white rounded-xl shadow-sm p-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            {/* 余额显示 */}
            <div className="flex items-center gap-4 flex-1">
              <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
                <Coins className="h-7 w-7 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-500">当前余额</p>
                <p className="text-2xl font-bold text-gray-900">{user?.points || 0} <span className="text-sm font-normal text-gray-500">积分</span></p>
              </div>
            </div>
            {/* 快捷充值按钮 */}
            <Link
              to="/recharge"
              className="flex items-center justify-center gap-2 px-6 py-2.5 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors text-sm"
            >
              <CreditCard className="h-4 w-4" />
              立即充值
            </Link>
          </div>
          {/* 积分规则 - 横向排列 */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <span className="text-gray-500">积分规则：</span>
              <span className="text-gray-600">新用户注册 <span className="text-green-600 font-medium">+1000</span></span>
              <span className="text-gray-600">发布兼职 <span className="text-red-600 font-medium">-200</span></span>
              <span className="text-gray-600">获取联系方式 <span className="text-red-600 font-medium">-300</span></span>
              <span className="text-gray-600">充值比例 <span className="text-orange-500 font-medium">1元=100积分</span></span>
            </div>
          </div>
        </div>

        {/* 交易记录 */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-gray-900">积分变动记录</h2>
              <p className="text-sm text-gray-500">共 {total} 条记录</p>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-16">
              <Loader2 className="h-8 w-8 text-orange-500 animate-spin" />
            </div>
          ) : transactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <FileText className="h-12 w-12 text-gray-300 mb-3" />
              <p className="text-gray-500 text-sm">暂无积分记录</p>
            </div>
          ) : (
            <>
              <div className="divide-y divide-gray-50">
                {transactions.map((t) => (
                  <div key={t.id} className="px-5 py-3.5 flex items-center justify-between hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                          t.amount > 0 ? 'bg-green-100' : 'bg-red-100'
                        }`}
                      >
                        {t.amount > 0 ? (
                          <ArrowDown className="h-4 w-4 text-green-600" />
                        ) : (
                          <ArrowUp className="h-4 w-4 text-red-600" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 text-sm">
                          {getTypeLabel(t.type)}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatDate(t.created_at)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={`font-semibold ${
                          t.amount > 0 ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        {t.amount > 0 ? '+' : ''}
                        {t.amount}
                      </p>
                      <p className="text-xs text-gray-400">余额 {t.balance}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* 分页 */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 px-5 py-3 border-t border-gray-100">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="px-3 py-1 text-gray-600 text-sm">
                    {page} / {totalPages}
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </UserCenterLayout>
  )
}
