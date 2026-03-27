import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getMyJobs, closeJob } from '../services/jobs'
import { useToast } from '../components/Toast'
import type { Job } from '../types'
import UserCenterLayout from '../components/UserCenterLayout'
import {
  Briefcase,
  MapPin,
  Coins,
  Clock,
  Eye,
  XCircle,
  Loader2,
  Plus,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

export default function MyJobsPage() {
  const toast = useToast()
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [closingId, setClosingId] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const pageSize = 10

  useEffect(() => {
    loadJobs()
  }, [page])

  const loadJobs = async () => {
    try {
      setLoading(true)
      const response = await getMyJobs({ page, page_size: pageSize })
      setJobs(response.items)
      setTotal(response.total)
    } catch (error) {
      console.error('Failed to load jobs:', error)
    } finally {
      setLoading(false)
    }
  }

  const totalPages = Math.ceil(total / pageSize)

  const handleClose = async (job: Job) => {
    if (!confirm(`确定要关闭「${job.title}」吗？`)) return

    try {
      setClosingId(job.id)
      await closeJob(job.id)
      // 更新列表
      setJobs(jobs.map((j) => (j.id === job.id ? { ...j, status: 'closed' } : j)))
      toast.success(`「${job.title}」已成功关闭`)
    } catch (error: any) {
      console.error('Failed to close job:', error)
      toast.error(error.response?.data?.error?.message || '关闭失败，请重试')
    } finally {
      setClosingId(null)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <UserCenterLayout title="我的发布">
      {/* 顶部操作栏 */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-gray-500">
          共 <span className="font-medium text-gray-900">{total}</span> 条发布记录
        </p>
        <Link
          to="/post"
          className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-sm"
        >
          <Plus className="h-4 w-4" />
          发布兼职
        </Link>
      </div>

      {/* 列表 */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 text-orange-500 animate-spin" />
        </div>
      ) : jobs.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm flex flex-col items-center justify-center min-h-[400px]">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
            <Briefcase className="h-10 w-10 text-gray-300" />
          </div>
          <p className="text-gray-500 text-lg mb-4">还没有发布过兼职信息</p>
          <Link
            to="/post"
            className="inline-flex items-center gap-2 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
          >
            <Plus className="h-5 w-5" />
            发布第一条兼职
          </Link>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl shadow-sm divide-y divide-gray-100">
            {jobs.map((job) => (
              <div
                key={job.id}
                className={`p-4 hover:bg-gray-50 transition-colors ${
                  job.status === 'closed' ? 'opacity-60' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  {/* 左侧主要信息 */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h2 className="text-base font-semibold text-gray-900 truncate">
                        {job.title}
                      </h2>
                      {job.status === 'closed' && (
                        <span className="flex-shrink-0 px-2 py-0.5 bg-gray-100 text-gray-500 text-xs rounded">
                          已关闭
                        </span>
                      )}
                      {job.status === 'active' && (
                        <span className="flex-shrink-0 px-2 py-0.5 bg-green-50 text-green-600 text-xs rounded">
                          招聘中
                        </span>
                      )}
                    </div>
                    <p className="text-gray-500 text-sm line-clamp-1 mb-2">
                      {job.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400">
                      {job.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {job.location}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDate(job.created_at)}
                      </span>
                      <span className="text-gray-500">
                        联系方式: {job.contact_info}
                      </span>
                    </div>
                  </div>

                  {/* 右侧薪资和操作 */}
                  <div className="flex-shrink-0 flex items-center gap-3">
                    {job.salary_range && (
                      <span className="text-orange-500 font-semibold">
                        {job.salary_range}
                      </span>
                    )}
                    <Link
                      to={`/jobs/${job.id}`}
                      className="flex items-center gap-1 px-3 py-1.5 text-gray-500 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-colors text-sm"
                    >
                      <Eye className="h-4 w-4" />
                      查看
                    </Link>
                    {job.status === 'active' && (
                      <button
                        onClick={() => handleClose(job)}
                        disabled={closingId === job.id}
                        className="flex items-center gap-1 px-3 py-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors text-sm disabled:opacity-50"
                      >
                        {closingId === job.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <XCircle className="h-4 w-4" />
                        )}
                        关闭
                      </button>
                    )}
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
