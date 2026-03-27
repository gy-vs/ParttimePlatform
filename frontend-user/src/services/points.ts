import api from './api'
import type { 
  PointBalance, 
  PointTransactionListResponse, 
  RechargeOrder,
  RechargeOrderListResponse,
  WechatPayOrderResponse,
  WechatCallbackRequest
} from '../types'

// 获取积分余额
export async function getPointBalance(): Promise<PointBalance> {
  const response = await api.get('/points/balance')
  return response.data
}

// 获取积分明细
export async function getPointTransactions(params: {
  page?: number
  page_size?: number
}): Promise<PointTransactionListResponse> {
  const response = await api.get('/points/transactions', { params })
  return response.data
}

// 创建充值订单（返回微信支付参数）
export async function createRechargeOrder(amountYuan: number): Promise<WechatPayOrderResponse> {
  const response = await api.post('/points/recharge', { amount_yuan: amountYuan })
  return response.data
}

// 模拟微信支付回调
export async function wechatPayCallback(data: WechatCallbackRequest): Promise<RechargeOrder> {
  const response = await api.post('/points/recharge/wechat-callback', data)
  return response.data
}

// 确认充值（兼容旧接口）
export async function confirmRecharge(orderId: string): Promise<RechargeOrder> {
  const response = await api.post(`/points/recharge/${orderId}/confirm`)
  return response.data
}

// 获取充值记录（分页）
export async function getRechargeOrders(params: {
  page?: number
  page_size?: number
}): Promise<RechargeOrderListResponse> {
  const response = await api.get('/points/recharge/orders', { params })
  return response.data
}
