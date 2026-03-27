import api from './api'
import type { Job, JobDetail, JobListResponse } from '../types'

// 获取兼职列表
export async function getJobs(params: {
  page?: number
  page_size?: number
  search?: string
  job_type?: string
  location?: string
  sort_by?: string
}): Promise<JobListResponse> {
  const response = await api.get('/jobs', { params })
  return response.data
}

// 获取兼职详情
export async function getJobDetail(id: string): Promise<JobDetail> {
  const response = await api.get(`/jobs/${id}`)
  return response.data
}

// 发布兼职
export async function createJob(data: {
  title: string
  description: string
  contact_info: string
  salary_range?: string
  location?: string
  job_type?: string
}): Promise<Job> {
  const response = await api.post('/jobs', data)
  return response.data
}

// 解锁联系方式
export async function unlockContact(jobId: string): Promise<JobDetail> {
  const response = await api.post(`/jobs/${jobId}/unlock`)
  return response.data
}

// 获取我发布的兼职（分页）
export async function getMyJobs(params: {
  page?: number
  page_size?: number
}): Promise<JobListResponse> {
  const response = await api.get('/users/me/jobs', { params })
  return response.data
}

// 获取我解锁的记录（分页）
export async function getMyUnlocks(params: {
  page?: number
  page_size?: number
}): Promise<import('../types').UnlockListResponse> {
  const response = await api.get('/users/me/unlocks', { params })
  return response.data
}

// 关闭兼职
export async function closeJob(id: string): Promise<void> {
  await api.delete(`/jobs/${id}`)
}
