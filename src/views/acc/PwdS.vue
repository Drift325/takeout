// d:\专业\vue\takeout\src\views\acc\PwdS.vue
<template>
  <div id="pwd">
    <my-card>
      <div slot="title">
        <span>修改密码</span>
      </div>
      <div slot="content">
        <el-form
          :model="ruleForm"
          :rules="rules"
          ref="ruleForm"
          label-width="100px"
          class="demo-ruleForm"
        >
          <el-form-item label="原密码" prop="oldPass">
            <el-input type="password" v-model="ruleForm.oldPass" autocomplete="off"></el-input>
          </el-form-item>
          <el-form-item label="新密码" prop="newPass">
            <el-input type="password" v-model="ruleForm.newPass" autocomplete="off"></el-input>
          </el-form-item>
          <el-form-item label="确认新密码" prop="checkPass">
            <el-input type="password" v-model="ruleForm.checkPass" autocomplete="off"></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="submitForm('ruleForm')">提交</el-button>
          </el-form-item>
        </el-form>
      </div>
    </my-card>
  </div>
</template>

<script>
import MyCard from '@/components/MyCard.vue'
import { checkPwd, editPwd } from '@/api/account'
import storage from '@/utils/storage'
export default {
  components: {
    MyCard
  },
  data () {
    // 校验原密码的方法
    const validateOldPass = async (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请输入原密码'))
      } else if (!/^[a-zA-Z0-9_]{3,12}$/.test(value)) {
        callback(new Error('密码必须是3-12位字母、数字或下划线'))
      } else {
        // 校验旧密码是否正确
        try {
          const { code, msg } = await checkPwd({ oldPwd: value })
          if (code !== '00') {
            callback(new Error(msg))
          } else {
            callback()
          }
        } catch (error) {
          callback(new Error('验证原密码时出错'))
        }
      }
    }
    
    // 校验新密码
    const validateNewPass = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请输入新密码'))
      } else if (!/^[a-zA-Z0-9_]{3,12}$/.test(value)) {
        callback(new Error('新密码必须是3-12位字母、数字或下划线'))
      } else {
        // 如果确认新密码不为空，则验证一致性
        if (this.ruleForm.checkPass !== '') {
          this.$refs.ruleForm.validateField('checkPass')
        }
        callback()
      }
    }
    
    // 校验确认新密码
    const validateCheckPass = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请再次输入新密码'))
      } else if (value !== this.ruleForm.newPass) {
        callback(new Error('两次输入的新密码不一致!'))
      } else {
        callback()
      }
    }
    
    return {
      // 数据对象
      ruleForm: {
        oldPass: '', // 原密码
        newPass: '', // 新密码
        checkPass: '' // 确认新密码
      },
      // 规则对象
      rules: {
        oldPass: [{ validator: validateOldPass, trigger: 'blur' }],
        newPass: [{ validator: validateNewPass, trigger: 'blur' }],
        checkPass: [{ validator: validateCheckPass, trigger: 'blur' }]
      }
    }
  },
  methods: {
    // 提交
    submitForm (formName) {
      this.$refs[formName].validate(async (valid) => {
        if (valid) {
          // 校验通过了
          try {
            // 检查新密码和原密码是否相同
            if (this.ruleForm.oldPass === this.ruleForm.newPass) {
              this.$message.warning('新密码不能与原密码相同')
              return
            }
            
            const { code, msg } = await editPwd({ newPwd: this.ruleForm.checkPass })
            if (code === 0) {
              this.$message.success(msg)
              // 修改密码后要求用户重新登录
              // 清空登录信息
              storage.clear()
              // 跳转到登录页
              this.$router.push('/login')
            }else {
              this.$message.error(msg || '修改密码失败')
            }
          } catch (error) {
            console.error('修改密码错误:', error)
            this.$message.error('修改密码失败：' + (error.message || '网络错误'))
          }
        } else {
          // 校验没通过
          this.$message.warning('请检查表单填写是否正确')
          return false
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
#pwd {
  padding: 20px;
  box-sizing: border-box;
}
.el-input {
  width: 200px;
}
</style>