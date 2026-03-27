import { useState, useEffect } from 'react'
import { createRechargeOrder, wechatPayCallback, getRechargeOrders } from '../services/points'
import { useAuthStore } from '../store/auth'
import { useToast } from '../components/Toast'
import type { RechargeOrder, WechatPayOrderResponse } from '../types'
import UserCenterLayout from '../components/UserCenterLayout'
import {
  CreditCard,
  Coins,
  Check,
  Clock,
  Loader2,
  Sparkles,
  X,
  Smartphone,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

const RECHARGE_OPTIONS = [
  { yuan: 10, points: 1000, popular: false },
  { yuan: 50, points: 5000, popular: true },
  { yuan: 100, points: 10000, popular: false },
  { yuan: 200, points: 20000, popular: false },
]

export default function RechargePage() {
  const toast = useToast()
  const { user, updateUser } = useAuthStore()
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null)
  const [customAmount, setCustomAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [orders, setOrders] = useState<RechargeOrder[]>([])
  const [loadingOrders, setLoadingOrders] = useState(true)
  const [successOrder, setSuccessOrder] = useState<RechargeOrder | null>(null)
  const [orderPage, setOrderPage] = useState(1)
  const [orderTotal, setOrderTotal] = useState(0)
  const orderPageSize = 10
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'wechat_pay' | 'processing' | 'success'>('idle')
  const [currentOrder, setCurrentOrder] = useState<WechatPayOrderResponse | null>(null)

  useEffect(() => {
    loadOrders()
  }, [orderPage])

  const loadOrders = async () => {
    try {
      setLoadingOrders(true)
      const response = await getRechargeOrders({ page: orderPage, page_size: orderPageSize })
      setOrders(response.items)
      setOrderTotal(response.total)
    } catch (error) {
      console.error('Failed to load orders:', error)
    } finally {
      setLoadingOrders(false)
    }
  }

  const orderTotalPages = Math.ceil(orderTotal / orderPageSize)

  const getRechargeAmount = () => {
    if (selectedAmount) return selectedAmount
    if (customAmount) return parseFloat(customAmount)
    return 0
  }

  const getPointsToAdd = () => {
    return Math.floor(getRechargeAmount() * 100)
  }

  const handleRecharge = async () => {
    const amount = getRechargeAmount()
    if (amount <= 0) {
      toast.warning('请选择或输入充值金额')
      return
    }

    try {
      setLoading(true)
      
      // 创建订单并获取微信支付参数
      const orderResponse = await createRechargeOrder(amount)
      setCurrentOrder(orderResponse)
      setPaymentStatus('wechat_pay')
      
    } catch (error: any) {
      const errorMsg = error.response?.data?.detail || error.response?.data?.error?.message || '创建订单失败，请重试'
      toast.error(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  // 模拟微信支付确认
  const handleWechatPayConfirm = async () => {
    if (!currentOrder) return

    try {
      setPaymentStatus('processing')
      
      // 生成模拟的微信交易号
      const transactionId = `wx${Date.now()}${Math.random().toString(36).slice(2, 10)}`
      
      // 调用微信支付回调接口
      const confirmedOrder = await wechatPayCallback({
        order_id: currentOrder.order_id,
        transaction_id: transactionId,
        pay_result: 'SUCCESS'
      })
      
      setPaymentStatus('success')
      setSuccessOrder(confirmedOrder)
      setCurrentOrder(null)
      
      // 更新用户积分
      if (user) {
        updateUser({ points: user.points + confirmedOrder.points_added })
      }
      // 刷新订单列表
      loadOrders()
      toast.success(`充值成功！已获得 ${confirmedOrder.points_added} 积分`)
    } catch (error: any) {
      const errorMsg = error.response?.data?.detail || error.response?.data?.error?.message || '支付失败，请重试'
      toast.error(errorMsg)
      setPaymentStatus('idle')
      setCurrentOrder(null)
    }
  }

  // 取消支付
  const handleCancelPay = () => {
    setPaymentStatus('idle')
    setCurrentOrder(null)
    toast.info('已取消支付')
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  // 模拟微信支付弹窗
  if (paymentStatus === 'wechat_pay' && currentOrder) {
    return (
      <UserCenterLayout title="积分充值">
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl mx-4 max-w-sm w-full overflow-hidden">
            {/* 微信支付头部 */}
            <div className="bg-[#07C160] px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-white">
                <Smartphone className="h-5 w-5" />
                <span className="font-medium">微信支付</span>
              </div>
              <button 
                onClick={handleCancelPay}
                className="text-white/80 hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            {/* 支付内容 */}
            <div className="p-6">
              <div className="text-center mb-6">
                <p className="text-gray-500 text-sm mb-1">支付金额</p>
                <p className="text-3xl font-bold text-gray-900">
                  ¥{currentOrder.amount_yuan.toFixed(2)}
                </p>
                <p className="text-orange-500 text-sm mt-1 flex items-center justify-center gap-1">
                  <Coins className="h-3.5 w-3.5" />
                  可获得 {currentOrder.points_added} 积分
                </p>
              </div>
              
              {/* 二维码区域 */}
              <div className="bg-gray-50 rounded-xl p-6 mb-6">
                <div className="w-40 h-40 mx-auto bg-white rounded-lg flex items-center justify-center overflow-hidden">
                  <img 
                    src="/images/wechat-pay-qrcode.png" 
                    alt="微信支付二维码"
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      // 图片加载失败时显示占位符
                      e.currentTarget.style.display = 'none'
                      e.currentTarget.parentElement!.innerHTML = '<div class="flex items-center justify-center w-full h-full border-2 border-dashed border-gray-200 rounded-lg"><svg class="h-16 w-16 text-gray-300" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 7h.01M7 12h.01M12 7h.01M12 12h.01M17 7h.01M7 17h.01M12 17h.01M17 12h.01M17 17h.01"/></svg></div>'
                    }}
                  />
                </div>
                <p className="text-center text-gray-400 text-xs mt-3">
                  请使用微信扫码支付
                </p>
              </div>
              
              {/* 订单信息 */}
              <div className="bg-gray-50 rounded-lg p-3 mb-6 text-xs text-gray-500 space-y-1">
                <div className="flex justify-between">
                  <span>订单号</span>
                  <span className="text-gray-700 font-mono">{currentOrder.order_id.slice(0, 8)}...</span>
                </div>
                <div className="flex justify-between">
                  <span>预支付ID</span>
                  <span className="text-gray-700 font-mono">{currentOrder.wechat_params.prepay_id.slice(0, 16)}...</span>
                </div>
              </div>
              
              {/* 操作按钮 */}
              <div className="space-y-3">
                <button
                  onClick={handleWechatPayConfirm}
                  className="w-full py-3 bg-[#07C160] text-white rounded-xl font-medium hover:bg-[#06AD56] transition-colors flex items-center justify-center gap-2"
                >
                  <Check className="h-4 w-4" />
                  模拟支付成功
                </button>
                <button
                  onClick={handleCancelPay}
                  className="w-full py-3 bg-gray-100 text-gray-600 rounded-xl font-medium hover:bg-gray-200 transition-colors"
                >
                  取消支付
                </button>
              </div>
            </div>
          </div>
        </div>
      </UserCenterLayout>
    )
  }

  // 支付处理中弹窗
  if (paymentStatus === 'processing') {
    return (
      <UserCenterLayout title="积分充值">
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-8 mx-4 max-w-sm w-full">
            <div className="flex flex-col items-center text-center">
              {/* 微信绿色加载动画 */}
              <div className="w-20 h-20 bg-[#07C160]/10 rounded-full flex items-center justify-center mb-6 relative">
                <Loader2 className="h-10 w-10 text-[#07C160] animate-spin" />
              </div>
              
              <h2 className="text-xl font-semibold text-gray-900 mb-2">支付确认中</h2>
              <p className="text-gray-500 text-sm">
                正在与微信服务器通信...
              </p>
            </div>
          </div>
        </div>
      </UserCenterLayout>
    )
  }

  // 充值成功弹窗
  if (successOrder) {
    return (
      <UserCenterLayout title="积分充值">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex flex-col items-center text-center">
            {/* 成功图标 */}
            <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center mb-4">
              <Check className="h-7 w-7 text-orange-500" strokeWidth={2.5} />
            </div>
            
            <h2 className="text-lg font-semibold text-gray-900 mb-1">充值成功</h2>
            <p className="text-gray-500 text-sm">
              已成功充值 <span className="text-orange-500 font-medium">{successOrder.points_added}</span> 积分
            </p>
            
            {/* 当前余额 */}
            <div className="w-full mt-5 mb-5 py-4 bg-orange-50 rounded-xl">
              <p className="text-sm text-gray-500 mb-1">当前余额</p>
              <p className="text-2xl font-bold text-orange-500">
                {user?.points} <span className="text-sm font-normal text-gray-500">积分</span>
              </p>
            </div>
            
            <button
              onClick={() => setSuccessOrder(null)}
              className="w-full py-3 bg-orange-500 text-white rounded-xl font-medium hover:bg-orange-600 transition-colors"
            >
              继续充值
            </button>
          </div>
        </div>
      </UserCenterLayout>
    )
  }

  return (
    <UserCenterLayout title="积分充值">
      <div className="space-y-4">
        {/* 顶部：当前余额 */}
        <div className="bg-white rounded-xl shadow-sm p-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
              <Coins className="h-7 w-7 text-white" />
            </div>
            <div>
              <p className="text-sm text-gray-500">当前余额</p>
              <p className="text-2xl font-bold text-gray-900">{user?.points || 0} <span className="text-sm font-normal text-gray-500">积分</span></p>
            </div>
          </div>
        </div>

        {/* 充值选项 */}
        <div className="bg-white rounded-xl shadow-sm p-5">
          <h2 className="font-semibold text-gray-900 mb-4">选择充值金额</h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
            {RECHARGE_OPTIONS.map((option) => (
              <button
                key={option.yuan}
                onClick={() => {
                  setSelectedAmount(option.yuan)
                  setCustomAmount('')
                }}
                className={`relative p-4 rounded-xl border-2 transition-all ${
                  selectedAmount === option.yuan
                    ? 'border-orange-500 bg-orange-50'
                    : 'border-gray-200 hover:border-orange-300'
                }`}
              >
                {option.popular && (
                  <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Sparkles className="h-3 w-3" />
                    热门
                  </div>
                )}
                <p className="text-xl font-bold text-gray-900">{option.yuan}<span className="text-sm font-normal text-gray-500 ml-0.5">元</span></p>
                <p className="text-orange-500 flex items-center justify-center gap-1 mt-1 text-sm font-medium">
                  <Coins className="h-3.5 w-3.5" />
                  {option.points}
                </p>
              </button>
            ))}
          </div>

          {/* 自定义金额与充值按钮 - 一行 */}
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-end">
            <div className="flex-1 w-full sm:w-auto">
              <label className="block text-sm font-medium text-gray-700 mb-0.5">
                自定义金额
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                  ¥
                </span>
                <input
                  type="number"
                  value={customAmount}
                  onChange={(e) => {
                    setCustomAmount(e.target.value)
                    setSelectedAmount(null)
                  }}
                  className="w-full sm:w-40 pl-8 pr-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                  placeholder="输入金额"
                  min="1"
                />
              </div>
              {customAmount && parseFloat(customAmount) > 0 && (
                <p className="text-orange-500 text-xs mt-1 flex items-center gap-1">
                  <Coins className="h-3 w-3" />
                  可获得 {Math.floor(parseFloat(customAmount) * 100)} 积分
                </p>
              )}
            </div>
            <button
              onClick={handleRecharge}
              disabled={loading || getRechargeAmount() <= 0}
              className="w-full sm:w-auto px-6 py-2.5 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 focus:ring-4 focus:ring-orange-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  处理中...
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4" />
                  立即充值
                  {getRechargeAmount() > 0 && ` ¥${getRechargeAmount()}`}
                </>
              )}
            </button>
          </div>

          <p className="text-gray-400 text-xs mt-3">
            充值比例：1 元 = 100 积分，充值即时到账
          </p>
        </div>

        {/* 充值记录 */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">充值记录</h2>
            <p className="text-sm text-gray-500">共 {orderTotal} 条记录</p>
          </div>

          {loadingOrders ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-6 w-6 text-orange-500 animate-spin" />
            </div>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500 text-sm">
              暂无充值记录
            </div>
          ) : (
            <>
              <div className="divide-y divide-gray-50">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="px-5 py-3 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900 text-sm">
                          ¥{order.amount_yuan}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatDate(order.created_at)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-orange-500 font-medium flex items-center gap-1 text-sm">
                          <Coins className="h-3.5 w-3.5" />+{order.points_added}
                        </p>
                        <p
                          className={`text-xs ${
                            order.status === 'success'
                              ? 'text-green-600'
                              : order.status === 'pending'
                              ? 'text-orange-500'
                              : 'text-red-600'
                          }`}
                        >
                          {order.status === 'success' && (
                            <span className="flex items-center gap-1 justify-end">
                              <Check className="h-3 w-3" /> 成功
                            </span>
                          )}
                          {order.status === 'pending' && (
                            <span className="flex items-center gap-1 justify-end">
                              <Clock className="h-3 w-3" /> 待支付
                            </span>
                          )}
                          {order.status === 'failed' && '失败'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* 分页 */}
              {orderTotalPages > 1 && (
                <div className="flex items-center justify-center gap-2 px-5 py-3 border-t border-gray-100">
                  <button
                    onClick={() => setOrderPage((p) => Math.max(1, p - 1))}
                    disabled={orderPage === 1}
                    className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="px-3 py-1 text-gray-600 text-sm">
                    {orderPage} / {orderTotalPages}
                  </span>
                  <button
                    onClick={() => setOrderPage((p) => Math.min(orderTotalPages, p + 1))}
                    disabled={orderPage === orderTotalPages}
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
