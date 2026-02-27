// api/shop.js
import request from '../utils/http'

// 商铺信息
export function shopInfo () {
  return request.get('/shop/info')
}

// 商铺图片上传
export function shopUpload (data) {
  return request.post('/shop/upload', data)
}

// 商铺编辑
export function shopEdit (data) {
  return request.post('/shop/edit', data)
}