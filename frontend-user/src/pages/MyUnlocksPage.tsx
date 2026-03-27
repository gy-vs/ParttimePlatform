import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getMyUnlocks } from '../services/jobs'
import type { UnlockRecord } from '../types'
import UserCenterLayout from '../components/UserCenterLayout'
import { Unlock, Phone, Clock, Eye, Loader2, ChevronLeft, ChevronRight } from 'lucide-react'

export default function MyUnlocksPage() {
  const [unlocks, setUnlocks] = useState<UnlockRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const pageSize = 10

  useEffect(() => {
    loadUnlocks()
  }, [page])

  const loadUnlocks = async () => {
    try {
      setLoading(true)
      const response = await getMyUnlocks({ page, page_size: pageSize })
      setUnlocks(response.items)
      setTotal(response.total)
    } catch (error) {
      console.error('Failed to load unlocks:', error)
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

  return (
    <UserCenterLayout title="我的获取">
      {/* 说明 */}
      <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
        <p className="text-green-700 text-sm">
          以下是您已解锁的兼职联系方式，每条记录消耗 300 积分，您可以随时查看这些信息。
        </p>
      </div>

      {/* 统计 */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-gray-500">
          共 <span className="font-medium text-gray-900">{total}</span> 条获取记录
        </p>
      </div>

      {/* 列表 */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 text-orange-500 animate-spin" />
        </div>
      ) : unlocks.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm flex flex-col items-center justify-center min-h-[400px]">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
            <Unlock className="h-10 w-10 text-gray-300" />
          </div>
          <p className="text-gray-500 text-lg mb-4">还没有获取过联系方式</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
          >
            浏览兼职信息
          </Link>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl shadow-sm divide-y divide-gray-100">
            {unlocks.map((unlock) => (
              <div
                key={unlock.id}
                className="p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between gap-4">
                  {/* 左侧信息 */}
                  <div className="flex-1 min-w-0">
                    <h2 className="text-base font-semibold text-gray-900 truncate mb-1">
                      {unlock.job_title}
                    </h2>
                    <div className="flex items-center gap-4 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDate(unlock.created_at)}
                      </span>
                    </div>
                  </div>

                  {/* 右侧联系方式和操作 */}
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg">
                      <Phone className="h-4 w-4" />
                      <span className="font-medium">{unlock.contact_info}</span>
                    </div>
                    <Link
                      to={`/jobs/${unlock.job_id}`}
                      className="flex items-center gap-1 px-3 py-1.5 text-gray-500 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-colors text-sm"
                    >
                      <Eye className="h-4 w-4" />
                      详情
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* 分页 */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="flex items-center gap-1 px-4 py-2 text-sm text-gray-600 hover:text-orange-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors bg-white rounded-lg shadow-sm"
              >
                <ChevronLeft className="h-4 w-4" />
                上一页
              </button>
              <span className="px-4 py-2 text-gray-600 text-sm bg-white rounded-lg shadow-sm">
                {page} / {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="flex items-center gap-1 px-4 py-2 text-sm text-gray-600 hover:text-orange-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors bg-white rounded-lg shadow-sm"
              >
                下一页
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </UserCenterLayout>
  )
}
