// src/router/index.js
import Vue from 'vue'
import VueRouter from 'vue-router'
// 引入组件
import Login from '@/views/login/DENGLU.vue' // 登
import Layout from '@/views/layout/LaLayout.vue' // 后台布局页
// 引入本地存储工具
import storage from '@/utils/storage'

Vue.use(VueRouter)

// 不需要做权限控制的路由
const routes = [
  // 登录页
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    component: Login
  },
  // 后台首页
  {
    path: '/layout',
    component: Layout,
    redirect: '/layout/index',
    meta: { title: '后台首页' },
    children: [
      // 后台首页
      {
        path: '/layout/index',
        component: () => import('../views/home/HomeS.vue'),
        meta: { title: '后台首页' }
      }
    ]
  },
  {
    path: '/404',
    component: () => import('../components/ErrorS404.vue')
  },
  {
    path: '*',
    redirect: '/404'
  }
]

// 动态路由（计算的所有数据都是在动态路由中）
const dynamicRoutes = [
  // 订单管理
  {
    path: '/order',
    component: Layout,
    redirect: '/order/OrderSs',
    meta: { title: '订单管理', roles: ['super', 'normal'] },
    children: [
      // 订单列表
      {
        path: '/order/OrderSs',
        component: () => import('../views/order/OrderSs.vue'),
        meta: { title: '订单列表', roles: ['super', 'normal'] }
      },
      // 订单详情
      {
        path: '/order/detail',
        meta: { title: '订单详情', hidden: true, roles: ['super', 'normal'] },
        component: () => import('../views/order/DetailS.vue')
      }
    ]
  },
  // 商品管理
  {
    path: '/good',
    component: Layout,
    redirect: '/good/Lists',
    meta: { title: '商品管理', roles: ['super', 'normal'] },
    children: [
      // 商品列表
      {
        path: '/good/Lists',  // 修复路径
        component: () => import('../views/good/ListS.vue'),
        meta: { title: '商品列表', roles: ['super', 'normal'] }
      },
      // 商品添加
      {
        path: '/good/add',    // 修复路径
        component: () => import('../views/good/AddS.vue'),
        meta: { title: '商品添加', roles: ['super', 'normal'] }
      },
      // 商品分类
      {
        path: '/good/type',   // 修复路径
        component: () => import('../views/good/TypeS.vue'),
        meta: { title: '商品分类', roles: ['super'] }
      }
    ]
  },
  // 店铺管理
  {
    path: '/shop',
    component: Layout,
    redirect: '/shop/Shops',
    meta: { title: '店铺管理', roles: ['super'] },
    children: [
      {
        path: '/shop/Shops',  // 修复路径（注意大小写）
        component: () => import('../views/shop/ShopS.vue'),
        meta: { title: '店铺管理', roles: ['super'] }
      }
    ]
  },
  // 账号管理
  {
    path: '/acc',
    component: Layout,
    redirect: '/acc/list',
    meta: { title: '账号管理', roles: ['super', 'normal'] },
    children: [
      // 账号列表
      {
        path: '/acc/list',
        component: () => import('../views/acc/ListS.vue'),
        meta: { title: '账号列表', roles: ['super', 'normal'] }
      },
      // 账号添加
      {
        path: '/acc/add',
        component: () => import('../views/acc/AddS.vue'),
        meta: { title: '账号添加', roles: ['super'] }
      },
      // 修改密码
      {
        path: '/acc/pwd',
        component: () => import('../views/acc/PwdS.vue'),
        meta: { title: '修改密码', roles: ['super', 'normal'] }
      },
      // 个人中心
      {
        path: '/acc/center',
        component: () => import('../views/acc/CenterS.vue'),
        meta: { title: '个人中心', roles: ['super', 'normal'] }
      }
    ]
  },
  // 销售统计
{
  path: '/total',
  component: Layout,
  redirect: '/total/goods',
  meta: { title: '销售统计', roles: ['super'] },
  children: [
    // 商品统计
    {
      path: '/total/goods',
      component: () => import('../views/total/GoodS.vue'),
      meta: { title: '商品统计', roles: ['super'] }
    },
    // 订单统计
    {
      path: '/total/orders',
      component: () => import('../views/total/OrderS.vue'),
      meta: { title: '订单统计', roles: ['super'] }
    }
  ]
}
]

const router = new VueRouter({
  mode: 'history', // 确保使用history模式
  base: process.env.BASE_URL,
  routes
})

// 解决重复点击路由报错问题
const originalPush = VueRouter.prototype.push
// 修改原型对象中的push方法
VueRouter.prototype.push = function push(location) {
  return originalPush.call(this, location).catch(err => err)
}

/**
 * 计算权限的方法
 */
function calcPermission(route, role) {
  if (!route.meta || !route.meta.roles) return true
  return route.meta.roles.includes(role)
}

/**
 * 计算菜单
 */
function calcMenus(routes) {
  return routes.filter(route => {
    // 路由配置里有hidden代表菜单里不显示，没有hidden代表菜单里要显示
    if (route?.meta?.hidden) {
      return false
    } else {
      if (route?.children?.length) {
        route.children = route.children.filter(r => {
          if (r?.meta?.hidden) {
            return false
          } else {
            return true
          }
        })
      }
      return true
    }
  })
}

/**
 * 创建动态路由的方法
 */
/**
 * 创建动态路由的方法
 */
export async function createDynamicRoutes() {
  try {
    console.log('开始创建动态路由')
    
    // 1 取当前用户角色
    const role = await storage.get('role')
    console.log('当前用户角色:', role)
    
    if (!role) {
      console.warn('未获取到用户角色')
      return []
    }
    
    // 2 计算路由
    const accessRoutes = dynamicRoutes.filter(route => {
      if (route?.meta?.roles) { // 如果路由对象里配置了roles
        if (calcPermission(route, role)) { // 如果roles包含了当前用户角色，就代表有权限
          // 判断二级路由里该用户是否有权限
          if (route?.children?.length) {
            route.children = route.children.filter(r => {
              if (r?.meta?.roles) {
                if (calcPermission(r, role)) { // 如果roles包含了当前用户角色，就代表有权限
                  return true
                } else {
                  return false
                }
              } else {
                return true // 如果二级路由没有配置roles，代表有权限
              }
            })
          }
          return true // 有权限，保留
        } else {
          return false // 没有权限，删除
        }
      } else { // 如果路由对象里没有配置roles，默认为有权限
        return true
      }
    })
    
    console.log('计算后的路由:', accessRoutes)
    
    // 3 添加路由
    accessRoutes.forEach(route => {
      router.addRoute(route)
    })
    
    // 4 保存计算好的路由数组供菜单渲染
    const menuRoutes = calcMenus(accessRoutes)
    storage.set('menus', menuRoutes)
    console.log('菜单路由:', menuRoutes)
    
    return accessRoutes; // 返回计算后的路由
  } catch (error) {
    console.error('创建动态路由时出错:', error)
    return []
  }
}

// 全局路由钩子函数（全局前置导航守卫）
// 全局路由钩子函数（全局前置导航守卫）
router.beforeEach(async (to, from, next) => {
  console.log('路由守卫触发:', from.path, '->', to.path);
  
  // 对于不需要权限验证的路由直接放行
  const whiteList = ['/login', '/404'] // 白名单
  if (whiteList.includes(to.path) || to.path === '/') {
    console.log('白名单路由，直接放行');
    next()
    return
  }
  
  const token = storage.get('token')
  console.log('token:', token);
  
  if (token) { // 有token
    // 如果是登录页，重定向到首页
    if (to.path === '/login') {
      console.log('已登录用户访问登录页，重定向到首页');
      next('/layout/index')
    } else {
      next() // 允许访问
    }
  } else { // 没有token
    // 如果访问的是白名单路由，直接放行
    if (whiteList.includes(to.path) || to.path === '/') {
      console.log('访问白名单路由，直接放行');
      next()
    } else {
      // 否则重定向到登录页
      console.log('无token访问受保护路由，重定向到登录页');
      next('/login')
    }
  }
})

export default router