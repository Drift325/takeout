// src/utils/http.js
import axios from 'axios'
import qs from 'qs'
import storage from './storage'
import { Message } from 'element-ui'

// axios的公共配置
axios.defaults.baseURL = 'http://26.70.233.39:5000/'
axios.defaults.timeout = 5000

// 拦截器
// 添加请求拦截器
axios.interceptors.request.use(
  function (config) {
    // 在发送请求之前把用户身份令牌携带过去，存入请求头
    const token = storage.get('token')
    if (token) {
      config.headers.Authorization = token
    }
    return config
  },
  function (error) {
    // 对请求错误做些什么
    return Promise.reject(error)
  }
)

// 添加响应拦截器
axios.interceptors.response.use(
  function (response) {
    // 对响应数据做点什么
    return response
  },
  function (error) {
    // 对响应错误做点什么
    if (error?.response?.data?.code === 401) {
      Message.error({
        message: '登录已过期，请重新登录',
        onClose() { // token失效后强制跳转到登录页要求重新登录
          storage.clear()
          window.location.href = '/login'
        }
      })
    }
    return Promise.reject(error)
  }
)

function post (url, data, config = {}) {
  return new Promise((resolve, reject) => {
    return axios
      .post(url, qs.stringify(data), config)
      .then(function (res) {
        // 全局成功提示
        resolve(res.data)
      })
      .catch(function (error) {
        // 全局失败提示
        console.log(error, 'error')
        reject(error)
      })
  })
}

function put (url, data, config = {}) {
  return new Promise((resolve, reject) => {
    return axios
      .put(url, qs.stringify(data), config)
      .then(function (res) {
        // 全局成功提示
        resolve(res.data)
      })
      .catch(function (error) {
        // 全局失败提示
        console.log(error, 'error')
        reject(error)
      })
  })
}

function get(url, params, config = {}) {
  return new Promise((resolve, reject) => {
    return axios
      .get(url, {
        params, // 直接传递params，而不是嵌套在config中
        ...config // 合并其他配置
      })
      .then(function (res) {
        // 全局成功提示
        resolve(res.data)
      })
      .catch(function (error) {
        // 全局失败提示
        console.log(error, 'error')
        reject(error)
      })
  })
}

function del (url, params, config = {}) {
  return new Promise((resolve, reject) => {
    return axios
      .delete(url, {
        params,
        config
      })
      .then(function (res) {
        // 全局成功提示
        resolve(res.data)
      })
      .catch(function (error) {
        // 全局失败提示
        console.log(error, 'error')
        reject(error)
      })
  })
}

export default {
  post,
  get,
  del,
  put
}