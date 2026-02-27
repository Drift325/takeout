// layout/LeftMenu.vue
<template>
  <div id="leftMenu">
    <el-menu
      :default-active="active"
      class="el-menu-vertical-demo"
      @open="handleOpen"
      @close="handleClose"
      background-color="#315ba8"
      text-color="#fff"
      unique-opened
      :router="true"
      active-text-color="black"
    >
      <div>
        <img src="../../assets/img/sy.png" alt="" style="width: 100%;">
      </div>
      
      <template v-for="menu in menus">
        <!-- 有子菜单 -->
        <el-submenu
          v-if="menu && menu.children && menu.children.length > 1"
          :key="menu.path"
          :index="menu.path"
        >
          <template slot="title">
            <i class="el-icon-location"></i>
            <span>{{ menu.meta.title }}</span>
          </template>
          <template v-for="subMenu in menu.children">
            <el-menu-item
              v-if="!subMenu.meta || subMenu.meta.isShow !== false"
              :index="subMenu.path"
              :key="subMenu.path"
            >
              {{ subMenu.meta && subMenu.meta.title }}
            </el-menu-item>
          </template>
        </el-submenu>
        <!-- 没有子菜单 -->
        <el-menu-item v-else :key="menu.path" :index="menu.path">
          <i class="el-icon-menu"></i>
          <span slot="title">{{ menu.meta && menu.meta.title }}</span>
        </el-menu-item>
      </template>
    </el-menu>
  </div>
</template>

// src/views/layout/LeftMenu.vue
<script>
import storage from '@/utils/storage'
export default {
  computed: {
    active () {
      // 手动解决菜单高亮显示不正常的情况
      if (this.$route.path.indexOf('/order/order-detail') !== -1) {
        return '/order/order'
      }
      return this.$route.path
    }
  },
  data () {
    return {
      menus: []
    }
  },
  created () {
    // 页面创建时从本地存储获取菜单
    this.loadMenus()
    
    // 监听路由变化，确保菜单正确加载
    this.$router.afterEach(() => {
      this.loadMenus()
    })
  },
  methods: {
    loadMenus() {
      try {
        const menus = storage.get('menus') // 从本地存储里取出菜单
        console.log('加载菜单:', menus)
        this.menus = menus || []
      } catch (error) {
        console.error('加载菜单失败:', error)
        this.menus = []
      }
    },
    // 展开菜单
    handleOpen(key, keyPath) {
      console.log(key, keyPath)
    },
    // 关闭菜单
    handleClose(key, keyPath) {
      console.log(key, keyPath)
    }
  }
}
</script>

<style lang="scss" scoped>
#leftMenu {
  height: 100%;
  background-color: #315ba8;
  flex: 0 0 200px; //  复合属性 是否放大  是否缩小   基准值
}
</style>