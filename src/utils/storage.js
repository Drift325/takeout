export default {
  get (key) {
    return JSON.parse(localStorage.getItem(key))
  }, // 获取本地存储中的数据
  set (key, value) {
    return localStorage.setItem(key, JSON.stringify(value))
  }, // 设置本地存储中的数据
  remove (key) {
    return localStorage.removeItem(key)
  }, // 删除本地存储中指定的数据
  clear () {
    return localStorage.clear()
  } // 清空本地存储所有数据
}