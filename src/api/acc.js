// src/api/acc.js
import request from '@/utils/http'

// 获取账号列表
export function getAccountList(params) {
  return request.get('/api/account/list', params)
}