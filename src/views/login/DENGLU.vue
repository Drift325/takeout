// src/views/login/DENGLU.vue
<template>
  <div id="login">
    <h3>厚博外卖系统</h3>
    <div class="wrapper">
      <el-form
        :model="formData"
        :rules="rules"
        status-icon
        size="medium"
        class="demo-ruleForm"
        ref="loginForm"
      >
        <!-- 账号 -->
        <el-form-item prop="account">
          <!-- iconfont 基类 -->
          <el-input
            prefix-icon="iconfont icon-ziyuanxhdpi"
            v-model="formData.account"
          ></el-input>
        </el-form-item>
        <!-- 密码 -->
        <el-form-item prop="password">
          <el-input
            type="password"
            prefix-icon="iconfont icon-mima"
            v-model="formData.password"
            show-password
          ></el-input>
        </el-form-item>
        <el-form-item>
          <!-- 添加 loading 状态防止重复点击 -->
          <el-button 
            class="submit-btn" 
            type="primary" 
            @click="submit"
            :loading="loading"
          >
            登录
          </el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script>
// 引入登录接口方法
import { login } from '@/api/account';
// 引入本地存储工具
import storage from '@/utils/storage';
// 引入创建动态路由的方法
import { createDynamicRoutes } from '@/router';

export default {
  data() {
    return {
      loading: false, // 添加 loading 状态
      formData: {
        account: 'admin',
        password: '12345'
      },
      rules: {
        // 账号校验
        account: [
          { required: true, message: '请输入用户名', trigger: 'blur' },
          { min: 3, max: 10, message: '长度在 3 到 10 个字符', trigger: 'blur' }
        ],
        // 密码校验
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          { min: 2, max: 10, message: '长度在 2 到 10 个字符', trigger: 'blur' }
        ]
      }
    }
  },
  methods: {
    async submit() {
      // 如果正在加载中，阻止重复提交
      if (this.loading) return;
      
      this.$refs.loginForm.validate(async (valid) => {
        if (valid) {
          try {
            // 设置 loading 状态
            this.loading = true;
            
            console.log('发送登录请求数据:', this.formData);
            // 调用封装好的登录接口
            const result = await login(this.formData);
            console.log('登录响应结果:', result);
            
            // 根据接口返回结果判断登录是否成功
            if (result.code === 0) {
              // 保存用户身份令牌到本地存储
              storage.set('token', result.token);
              // 保存用户角色令牌
              await storage.set('role', result.role);
              
              // 用户登录的时候就要调用一次计算动态路由的方法
              await createDynamicRoutes();
              
              this.$message.success('登录成功');
              // 修改跳转路径为具体的首页路径
              this.$router.push('/layout/index');
            } else {
              this.$message.error(result.msg || '登录失败');
            }
          } catch (error) {
            console.error('登录详细错误:', error);
            if (error.response) {
              // 服务器返回了错误响应
              this.$message.error(`服务器错误: ${error.response.status} - ${error.response.statusText}`);
            } else if (error.request) {
              // 请求已发出但没有收到响应
              this.$message.error('无法连接到服务器，请检查后端服务是否启动');
            } else {
              // 其他错误
              this.$message.error(`请求错误: ${error.message}`);
            }
          } finally {
            // 重置 loading 状态
            this.loading = false;
          }
        } else {
          this.$message.error('请正确填写表单');
          return false;
        }
      });
    }
  }
}
</script>

<style lang="scss" scoped>
#login {
  height: 100vh;  /* 使用视口高度 */
  background-color: #89bafb;  /* 整个页面的背景色 */
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  
  h3 {
    color: #0b0b0b;
    background-color: #409eff;  /* 登录标题区域背景色 */
    padding: 20px 40px;
    border-radius: 8px 8px 0 0;
    width: 362px;
    text-align: center;
    margin-bottom: 0;
  }
  
  .wrapper {
    width: 400px;
    background-color: #fff;  /* 表单区域背景色 */
    padding: 20px;
    border-radius: 0 0 8px 8px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    
    .demo-ruleForm {
      width: 100%;
    }
    
    .submit-btn {
      width: 100%;
    }
  }
}
</style>