// api/order.js
import request from '../utils/http'

// 订单列表
export function orderList (data) {
  return request.get('/order/list', data)
}

// 订单列表详情
export function orderDetail (data) {
  return request.get('/order/detail', data)
}
