// 用户类型
export interface User {
  id: string
  username: string
  email: string
  points: number
  created_at: string
}

// 兼职信息类型
export interface Job {
  id: string
  title: string
  description: string
  contact_info: string
  salary_range: string | null
  location: string | null
  job_type: string | null
  status: 'active' | 'closed'
  created_at: string
  user_id: string
  is_unlocked: boolean
  is_owner: boolean
}

// 兼职详情类型
export interface JobDetail extends Job {
  publisher_name: string
  unlock_cost: number
}

// 兼职列表响应
export interface JobListResponse {
  items: Job[]
  total: number
  page: number
  page_size: number
}

// 解锁记录类型
export interface UnlockRecord {
  id: string
  job_id: string
  job_title: string
  contact_info: string
  created_at: string
}

// 解锁记录列表响应
export interface UnlockListResponse {
  items: UnlockRecord[]
  total: number
  page: number
  page_size: number
}

// 积分余额响应
export interface PointBalance {
  balance: number
  post_cost: number
  unlock_cost: number
  recharge_rate: number
}

// 积分交易记录
export interface PointTransaction {
  id: string
  type: 'register' | 'post_job' | 'unlock_contact' | 'recharge'
  amount: number
  balance: number
  description: string | null
  created_at: string
}

// 积分交易列表响应
export interface PointTransactionListResponse {
  items: PointTransaction[]
  total: number
  page: number
  page_size: number
}

// 充值订单
export interface RechargeOrder {
  id: string
  amount_yuan: number
  points_added: number
  status: 'pending' | 'success' | 'failed'
  created_at: string
  paid_at: string | null
}

// 充值订单列表响应
export interface RechargeOrderListResponse {
  items: RechargeOrder[]
  total: number
  page: number
  page_size: number
}

// 模拟微信支付参数
export interface WechatPayParams {
  appid: string
  mch_id: string
  nonce_str: string
  prepay_id: string
  sign: string
  timestamp: string
}

// 微信支付订单响应
export interface WechatPayOrderResponse {
  order_id: string
  amount_yuan: number
  points_added: number
  status: 'pending' | 'success' | 'failed'
  wechat_params: WechatPayParams
}

// 微信支付回调请求
export interface WechatCallbackRequest {
  order_id: string
  transaction_id: string
  pay_result: 'SUCCESS' | 'FAIL'
}

// 登录响应
export interface LoginResponse {
  access_token: string
  token_type: string
  user: User
}
