// d:\专业\vue\takeout\src\api\account.js
import request from '../utils/http';

// 登录方法
export function login(data) {
  return request.post('/users/checkLogin', data)
}

// 添加账号
export function addAcc(data) {
  return request.post('/users/add', data)
}

// 账号列表
export function accList(data) {
  return request.get('/users/list', data)
}

// 删除账号
export function accDel(data) {
  return request.get('/users/del', data)
}

// 批量删除账号
export function accDels(data) {
  return request.get('/users/batchdel', data)
}

// 修改账号
export function editAcc(data) {
  return request.post('/users/edit', data)
}

// 修改密码
export function editPwd(data) {
  return request.post('/users/editpwd', data)
}

// 验证旧密码
export function checkPwd(data) {
  return request.get('/users/checkoldpwd', data)
}

// 个人中心
export function getInfo() {
  return request.get('/users/info')
}

// 修改用户头像
export function editAvatar(data) {
  return request.get('/users/avataredit', data)
}

// 导出账号
export function accDownload(data) {
  return request.get('/users/download', data)
}