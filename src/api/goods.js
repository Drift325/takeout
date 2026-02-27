import request from '../utils/http'

// 商品分类
export function goodsCateList (data) {
  return request.get('/goods/catelist', data)
}

// 修改分类
export function goodsCateEdit (data) {
  return request.post('/goods/editcate', data)
}
// 商品列表
export function goodsList (data) {
  return request.get('/goods/list', data)
}

// 删除商品
export function goodsDel (data) {
  return request.get('/goods/del', data)
}

// 修改商品
export function goodsEdit (data) {
  return request.post('/goods/edit', data)
}
export function goodsCategories () {
  return request.get('/goods/categories')
}
// 添加商品
export function goodsAdd (data) {
  return request.post('/goods/add', data)
}