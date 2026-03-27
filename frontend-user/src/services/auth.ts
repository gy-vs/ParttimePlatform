import api from './api'
import type { LoginResponse, User } from '../types'

// 注册
export async function register(data: {
  username: string
  email: string
  password: string
}): Promise<User> {
  const response = await api.post('/auth/register', data)
  return response.data
}

// 登录
export async function login(data: {
  username: string
  password: string
}): Promise<LoginResponse> {
  const response = await api.post('/auth/login', data)
  return response.data
}

// 获取当前用户信息
export async function getCurrentUser(): Promise<User> {
  const response = await api.get('/users/me')
  return response.data
}
