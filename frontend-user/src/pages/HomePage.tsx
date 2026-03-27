import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Search, MapPin, Clock, ChevronLeft, ChevronRight, Briefcase, Filter, X, SlidersHorizontal } from 'lucide-react'
import { getJobs } from '../services/jobs'
import type { Job } from '../types'

// 兼职类型选项
const JOB_TYPES = [
  { value: '', label: '全部类型' },
  { value: '线上', label: '线上兼职' },
  { value: '线下', label: '线下兼职' },
  { value: '周末', label: '周末兼职' },
  { value: '长期', label: '长期兼职' },
  { value: '短期', label: '短期兼职' },
]

// 排序选项
const SORT_OPTIONS = [
  { value: 'newest', label: '最新发布' },
  { value: 'salary_high', label: '薪资最高' },
  { value: 'salary_low', label: '薪资最低' },
]

export default function HomePage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [showMobileFilter, setShowMobileFilter] = useState(false)
  
  // 筛选条件
  const [jobType, setJobType] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [location, setLocation] = useState('')
  
  const pageSize = 12

  // 用于筛选面板的本地状态（不会立即触发搜索）
  const [filterSearch, setFilterSearch] = useState('')
  const [filterLocation, setFilterLocation] = useState('')
  const [filterJobType, setFilterJobType] = useState('')

  useEffect(() => {
    loadJobs()
  }, [page, sortBy])

  const loadJobs = async () => {
    try {
      setLoading(true)
      const response = await getJobs({
        page,
        page_size: pageSize,
        search: search || undefined,
        job_type: jobType || undefined,
        location: location || undefined,
        sort_by: sortBy,
      })
      setJobs(response.items)
      setTotal(response.total)
    } catch (error) {
      console.error('Failed to load jobs:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    // 同步筛选面板的搜索框
    setFilterSearch(search)
    loadJobs()
  }

  const handleFilter = () => {
    // 应用筛选面板的值到主状态
    setSearch(filterSearch)
    setJobType(filterJobType)
    setLocation(filterLocation)
    setPage(1)
    setShowMobileFilter(false)
  }

  // 应用筛选后重新加载
  useEffect(() => {
    loadJobs()
  }, [search, jobType, location])

  const clearFilters = () => {
    setFilterJobType('')
    setFilterLocation('')
    setFilterSearch('')
    setJobType('')
    setSortBy('newest')
    setLocation('')
    setSearch('')
    setPage(1)
  }

  const totalPages = Math.ceil(total / pageSize)

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    if (days === 0) return '今天'
    if (days === 1) return '昨天'
    if (days < 7) return `${days}天前`
    return date.toLocaleDateString('zh-CN')
  }

  // 筛选面板内容（内联渲染，避免重新创建组件导致失焦）
  const renderFilterPanel = () => (
    <div className="space-y-6">
      {/* 搜索框 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">关键词搜索</label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={filterSearch}
            onChange={(e) => setFilterSearch(e.target.value)}
            placeholder="搜索标题或内容..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          />
        </div>
      </div>

      {/* 兼职类型 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">兼职类型</label>
        <div className="space-y-2">
          {JOB_TYPES.map((type) => (
            <label
              key={type.value}
              className="flex items-center gap-2 cursor-pointer group"
            >
              <input
                type="radio"
                name="filterJobType"
                value={type.value}
                checked={filterJobType === type.value}
                onChange={(e) => setFilterJobType(e.target.value)}
                className="w-4 h-4 text-orange-500 border-gray-300 focus:ring-orange-500"
              />
              <span className={`text-sm ${filterJobType === type.value ? 'text-orange-600 font-medium' : 'text-gray-600 group-hover:text-gray-900'}`}>
                {type.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* 工作地点 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">工作地点</label>
        <input
          type="text"
          value={filterLocation}
          onChange={(e) => setFilterLocation(e.target.value)}
          placeholder="输入城市或地区..."
          className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
        />
      </div>

      {/* 排序方式 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">排序方式</label>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* 操作按钮 */}
      <div className="space-y-2 pt-2">
        <button
          onClick={handleFilter}
          className="w-full py-2.5 bg-orange-500 text-white text-sm font-medium rounded-lg hover:bg-orange-600 transition-colors"
        >
          应用筛选
        </button>
        <button
          onClick={clearFilters}
          className="w-full py-2.5 border border-gray-200 text-gray-600 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
        >
          清除条件
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex-1 flex flex-col">
      {/* 顶部 Banner - 全宽背景，内容居中 */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600">
        <div className="page-container py-8 lg:py-10">
          <h1 className="text-2xl lg:text-3xl font-bold text-white mb-3 text-center">
            发现优质兼职机会
          </h1>
          <p className="text-orange-100 text-center mb-6 text-sm lg:text-base">
            海量兼职信息，轻松找到适合你的工作
          </p>
          {/* 快捷搜索 - 桌面端 */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto hidden lg:block">
            <div className="flex bg-white rounded-lg overflow-hidden shadow-lg">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="搜索兼职标题、内容或地点..."
                  className="w-full px-4 py-4 pl-12 border-0 focus:ring-0 focus:outline-none text-gray-900 placeholder-gray-400"
                />
              </div>
              <button
                type="submit"
                className="px-8 py-4 bg-orange-500 text-white font-medium hover:bg-orange-600 transition-colors"
              >
                搜索
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* 主内容区 - 居中容器内的两栏布局 */}
      <div className="flex-1 flex flex-col bg-[#f5f5f5]">
        <div className="page-container-wide py-6 flex-1 flex flex-col">
          <div className="flex gap-6 flex-1">
            {/* 左侧筛选面板 - 桌面端 */}
            <aside className="hidden lg:flex lg:flex-col w-64 flex-shrink-0">
              <div className="bg-white rounded-xl shadow-sm p-5 flex-1">
                <div className="flex items-center gap-2 mb-5">
                  <Filter className="h-5 w-5 text-orange-500" />
                  <h2 className="font-semibold text-gray-900">筛选条件</h2>
                </div>
                {renderFilterPanel()}
              </div>
            </aside>

            {/* 右侧内容区 */}
            <div className="flex-1 min-w-0 flex flex-col">
          {/* 移动端筛选按钮 + 统计 */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-gray-600 text-sm">
              共找到 <span className="font-semibold text-gray-900">{total}</span> 个兼职信息
            </p>
            
            {/* 移动端筛选触发按钮 */}
            <button
              onClick={() => setShowMobileFilter(true)}
              className="lg:hidden flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 bg-white"
            >
              <SlidersHorizontal className="h-4 w-4" />
              筛选
            </button>

            {/* 桌面端排序快捷选择 */}
            <div className="hidden lg:flex items-center gap-2">
              <span className="text-sm text-gray-500">排序:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 兼职列表 - 列表布局 */}
          {loading ? (
            <div className="bg-white rounded-xl shadow-sm divide-y divide-gray-100">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="p-4 animate-pulse">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="h-5 bg-gray-200 rounded w-1/3 mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                    </div>
                    <div className="h-6 bg-gray-200 rounded w-24 ml-4"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm h-80 flex flex-col items-center justify-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Briefcase className="h-10 w-10 text-gray-300" />
              </div>
              <p className="text-gray-500 text-base font-medium">暂无兼职信息</p>
              <p className="text-gray-400 text-sm mt-1">稍后再来看看吧，或尝试调整筛选条件</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm divide-y divide-gray-100">
              {jobs.map((job) => (
                <Link
                  key={job.id}
                  to={`/jobs/${job.id}`}
                  className="block hover:bg-gray-50 transition-colors group"
                >
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      {/* 左侧主要信息 */}
                      <div className="flex-1 min-w-0">
                        {/* 标题行 */}
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-base font-semibold text-gray-900 group-hover:text-orange-500 transition-colors truncate">
                            {job.title}
                          </h3>
                          {job.job_type && (
                            <span className="flex-shrink-0 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-orange-50 text-orange-600">
                              {job.job_type}
                            </span>
                          )}
                        </div>
                        
                        {/* 描述 */}
                        <p className="text-sm text-gray-500 line-clamp-1 mb-2">
                          {job.description}
                        </p>
                        
                        {/* 底部信息 */}
                        <div className="flex items-center gap-4 text-xs text-gray-400">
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
                          {/* 状态标签 */}
                          {job.is_unlocked ? (
                            <span className="text-green-600">已解锁</span>
                          ) : (
                            <span className="text-gray-400">待解锁</span>
                          )}
                        </div>
                      </div>
                      
                      {/* 右侧薪资 */}
                      <div className="flex-shrink-0 text-right">
                        {job.salary_range ? (
                          <div className="text-orange-500 font-semibold text-lg">
                            {job.salary_range}
                          </div>
                        ) : (
                          <div className="text-gray-400 text-sm">薪资面议</div>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* 分页 */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8 pb-4">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="flex items-center gap-1 px-4 py-2 text-sm text-gray-600 hover:text-orange-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors bg-white rounded-lg shadow-sm"
              >
                <ChevronLeft className="h-4 w-4" />
                上一页
              </button>

              <div className="flex items-center gap-1">
                {[...Array(totalPages)].map((_, i) => {
                  const pageNum = i + 1
                  if (
                    pageNum === 1 ||
                    pageNum === totalPages ||
                    (pageNum >= page - 2 && pageNum <= page + 2)
                  ) {
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setPage(pageNum)}
                        className={`min-w-[40px] h-10 rounded-lg text-sm font-medium transition-colors ${
                          page === pageNum
                            ? 'bg-orange-500 text-white shadow-sm'
                            : 'text-gray-600 hover:bg-white bg-white shadow-sm'
                        }`}
                      >
                        {pageNum}
                      </button>
                    )
                  }
                  if (pageNum === page - 3 || pageNum === page + 3) {
                    return (
                      <span key={pageNum} className="px-2 text-gray-400">
                        ...
                      </span>
                    )
                  }
                  return null
                })}
              </div>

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
            </div>
          </div>
        </div>
      </div>

      {/* 移动端筛选抽屉 */}
      {showMobileFilter && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* 遮罩 */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setShowMobileFilter(false)}
          />
          
          {/* 抽屉 */}
          <div className="absolute right-0 top-0 bottom-0 w-80 max-w-full bg-white shadow-xl">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="font-semibold text-gray-900">筛选条件</h2>
              <button
                onClick={() => setShowMobileFilter(false)}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto h-[calc(100%-60px)]">
              {renderFilterPanel()}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
