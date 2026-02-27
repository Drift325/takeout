// src/api/total.js
import request from '../utils/http'

// 订单列表
export function orderTotal (data) {
  return request.get('/order/ordertotal', data)
}

// 首页报表接口
export function totalData (data) {
  return request.get('/order/totaldata', data)
}

// 获取商品统计数据
export function getGoodsStatistics() {
  return request.get('/order/statistics/goods')
}

// 获取订单统计数据
export function getOrderStatistics() {
  return request.get('/order/statistics/orders')
}