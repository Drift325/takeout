<template>
  <div id="layout">
    <!-- 左侧菜单 -->
    <left-menu></left-menu>
    <div class="right-content">
      <!-- 右侧顶部 -->
      <right-header></right-header>
      <!-- 右侧主体，二级路由出口 -->
      <div class="router-view-wrapper">
        <router-view></router-view>
      </div>
    </div>
  </div>
</template>

<script>
  import LeftMenu from '@/views/layout/LeftMenu.vue';
  import RightHeader from '@/views/layout/RightHeader.vue';
  import { createDynamicRoutes } from '@/router'
  export default {
    async created() {
    // 确保每次进入布局页时都重新计算路由
    await createDynamicRoutes()
  },
    components: {
      LeftMenu,
      RightHeader
    }
  }
</script>

<style lang="scss" scoped>
#layout {
  height: 100vh;
  display: flex;
  overflow: hidden;
}

.right-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.router-view-wrapper {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  box-sizing: border-box;
}
</style>