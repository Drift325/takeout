// d:\专业\vue\takeout\src\views\layout\RightHeader.vue
<template>
  <div id="rightHeader">
    <el-row class="row">
      <!-- 左侧的面包屑 -->
      <el-col :xs="12" :sm="12" :md="12" :lg="12" :xl="12" style="height: 100%;">
        <el-breadcrumb class="breadcrumb" separator-class="el-icon-arrow-right">
          <el-breadcrumb-item 
            v-for="item in arr" 
            :key="item.title" 
            :to="{ path: item.path }"
          >
              {{ item.title }}
          </el-breadcrumb-item>
        </el-breadcrumb>
      </el-col>
      <!-- 右侧的个人信息 -->
      <el-col :xs="12" :sm="12" :md="12" :lg="12" :xl="12" class="tar m-r-10">
        <el-dropdown @command="handleCommand">
          <span class="el-dropdown-link"> 欢迎你，{{info.account}} </span>
          <img style="width: 50px; height: 50px; border-radius: 50%" :src="info.imgUrl" alt="" />
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item command="center">个人中心</el-dropdown-item>
            <el-dropdown-item command="logout">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import storage from '@/utils/storage'
import { getInfo } from '@/api/account'

export default {
  name: 'RightHeader',
  data() {
    return {
      info: {},
      arr: []
    }
  },
  // 在切换页面时侦听路由的变化，重新计算面包屑
  watch: {
    '$route.path'() {
      this.calc()
    }
  },
  created() {
    // 页面第一次加载的时候计算面包屑
    this.calc()
    // 获取用户信息
    this.asyncAccInfo()
    // 接收$bus发出的通知
    this.$bus.$on('updateImg', () => {
      this.asyncAccInfo() // 调接口拿账号数据
    })
  },
  methods: {
    // 个人中心异步请求
    async asyncAccInfo () {
      const res = await getInfo()
      this.info = res.accountInfo
    },
    // 面包屑计算
    calc() {
      // map方法的使用场景是：遍历一个数组，返回一个崭新的计算过后的数组
      const res = this.$route.matched
        .map((v) => {
          return { title: v.meta.title, path: v.path }
        })
        .filter((v) => v.title) // filter应用场景，对指定的数据进行筛选
      this.arr = [{ title: '首页', path: '/layout/index' }, ...res]
    },
    // 下拉菜单处理
    handleCommand(command) {
      switch (command) {
        case 'center':
          this.$router.push('/acc/center')
          break
        case 'logout':
          storage.clear()
          this.$router.push('/login')
          break
      }
    }
  }
}
</script>

<style lang="scss" scoped>
#rightHeader {
  height: 80px;
  background-color: #FFF;
  .row {
    height: 100%;
    display: flex;
    align-items: center;
    .breadcrumb {
      height: 100%;
      display: flex;
      align-items: center;
      margin-left: 20px;
    }
  }
  .el-dropdown-link {
    cursor: pointer;
    color: #409EFF;
  }
  .tar {
    text-align: right;
    display: flex;
    justify-content: flex-end;
    align-items: center;
    height: 100%;
  }
  .m-r-10 {
    margin-right: 10px;
  }
}
</style>