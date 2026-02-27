// d:\专业\vue\takeout\src\main.js
import Vue from 'vue';
import ElementUI from 'element-ui';
import 'element-ui/lib/theme-chalk/index.css';
import App from './App.vue';
import router from './router';
import './assets/iconfonts/iconfont.css'
// 引用重置样式
import './assets/css/reset.css'; 
// 引用全局样式
import './assets/css/global.scss';
// 引入自定义指令
import '@/directives/auth'

Vue.use(ElementUI);
Vue.config.productionTip = false

// 使用eventbus，在Vue原型上声明一个空的vue实例
Vue.prototype.$bus = new Vue()

new Vue({
  router,
  render: h => h(App)
}).$mount('#app');

new Vue({
  router,
  render: h => h(App)
}).$mount('#app')