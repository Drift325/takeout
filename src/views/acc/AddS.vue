// d:\专业\vue\takeout\src\views\acc\AddS.vue
<template>
  <div id="add">
    <my-card>
      <template v-slot:title>
        <span>添加账号</span>
      </template>
      <template #content>
        <el-form
          :model="ruleForm"
          status-icon
          :rules="rules"
          ref="ruleForm"
          label-width="100px"
          class="demo-ruleForm"
        >
          <!-- 账号 -->
          <el-form-item label="账号" prop="account">
            <el-input
              type="text"
              v-model="ruleForm.account"
              autocomplete="off"
            ></el-input>
          </el-form-item>
          <!-- 密码 -->
          <el-form-item label="密码" prop="password">
            <el-input
              type="password"
              v-model="ruleForm.password"
              autocomplete="off"
            ></el-input>
          </el-form-item>
          <!-- 用户组 -->
          <el-form-item label="用户组" prop="userGroup">
            <el-select v-model="ruleForm.userGroup" placeholder="请选择用户组">
              <el-option label="超级管理员" value="超级管理员"></el-option>
              <el-option label="普通管理员" value="普通管理员"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="submitForm('ruleForm')">添加</el-button>
            <el-button @click="resetForm('ruleForm')">重置</el-button>
          </el-form-item>
        </el-form>
      </template>
    </my-card>
  </div>
</template>

<script>
// 1.1 引入自定义组件
import MyCard from '@/components/MyCard.vue'
import { addAcc } from '@/api/account'
export default {
  // 2.1 注册自定义组件
  components: {
    MyCard
  },
  data() {
    var validateAccount = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请输入账号'))
      } else if(!/^[a-zA-z]\w{3,15}$/.test(value)) {
        callback(new Error('字母、数字、下划线组成，字母开头，4-16位'))
      } else {
        callback()
      }
    }
    
    var validatePass = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请输入密码'))
      } else if(value.length < 3 || value.length > 15) {
        callback(new Error('密码必须是3-15位之间'))
      } else {
        callback()
      }
    }
    
    return {
      // 数据对象，就是表单绑定的数据
      ruleForm: {
        account: '', // 账号
        password: '', // 密码
        userGroup: '' // 用户组
      },
      // 规则对象，就是用来校验表单数据的
      rules: {
        account: [{ required: true, validator: validateAccount, trigger: 'blur' }],
        password: [{ required: true, validator: validatePass, trigger: 'blur' }],
        userGroup: [
          { required: true, message: '请选择用户组', trigger: 'blur' }
        ]
      }
    }
  },
  methods: {
    submitForm(formName) {
      // 点击添加按钮会执行表单的总体校验
      this.$refs[formName].validate(async valid => {
        if (valid) { // 校验通过了
          // 校验通过了
          const { code, msg } = await addAcc(this.ruleForm)
          if (code === 0) {
            this.$message.success({
              message: msg,
              onClose: () => {
                // 跳转到账号列表页
                this.$router.push('/acc/list')
              }
            })
          }
        } else { // 校验没通过
          console.log('error submit!!')
          return false
        }
      })
    },
    resetForm(formName) {
      this.$refs[formName].resetFields()
    }
  }
}
</script>

<style lang="scss" scoped>
#add {
  box-sizing: border-box;
  padding: 20px;
}
.el-input,
.el-select {
  width: 400px;
}
</style>