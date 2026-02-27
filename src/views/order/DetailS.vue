<template>
  <div id="order-detail">
    <my-card>
      <span slot="title">订单编辑</span>
      <div slot="content">
        <el-form
          :model="info"
          :rules="rules"
          ref="ruleForm"
          label-width="100px"
          class="demo-ruleForm"
        >
          <el-form-item label="订单号">
            <span>{{ info.orderNo }}</span>
          </el-form-item>
          <el-form-item label="下单时间">
            <span>{{ info.orderTime | dateFormat }}</span>
          </el-form-item>
          <el-form-item label="手机号" prop="phone">
            <el-input v-model="info.phone"></el-input>
          </el-form-item>
          <el-form-item label="收货人" prop="consignee">
            <el-input v-model="info.consignee"></el-input>
          </el-form-item>
          <el-form-item label="配送地址" prop="deliverAddress">
            <el-input v-model="info.deliverAddress"></el-input>
          </el-form-item>
          <el-form-item label="送达时间">
            <span>{{ info.deliveryTime | dateFormat }}</span>
          </el-form-item>
          <el-form-item label="用户备注" prop="remarks">
            <el-input v-model="info.remarks"></el-input>
          </el-form-item>
          <el-form-item label="订单金额">
            <span>￥{{ info.orderAmount }}</span>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="submitForm">确定修改</el-button>
          </el-form-item>
        </el-form>
      </div>
    </my-card>
  </div>
</template>

<script>
import MyCard from '@/components/MyCard.vue'
import { orderDetail, orderEdit } from '@/api/order'
import dayjs from 'dayjs'

export default {
  name: 'OrderDetail', // 使用多单词组件名
  components: {
    MyCard
  },
  filters: {
    dateFormat (val) {
      return dayjs(val).format('YYYY-MM-DD HH:mm:ss')
    }
  },
  data () {
    return {
      info: {}, // 详情数据
      rules: {
        phone: [
          { required: true, message: '请输入手机号', trigger: 'blur' },
          { min: 10, max: 11, message: '长度在 10 到 11 个字符', trigger: 'blur' }
        ],
        consignee: [
          { required: true, message: '请输入收货人', trigger: 'blur' },
          { min: 2, max: 5, message: '长度在 2 到 5 个字符', trigger: 'blur' }
        ],
        deliverAddress: [
          { required: true, message: '请输入配送地址', trigger: 'blur' },
          { min: 2, max: 20, message: '长度在 5 到 20 个字符', trigger: 'blur' }
        ],
        remarks: [
          { required: true, message: '请输入备注', trigger: 'blur' },
          { min: 2, max: 20, message: '长度在 5 到 20 个字符', trigger: 'blur' }
        ]
      }
    }
  },
  async created () {
    const { data } = await orderDetail({ id: this.$route.query.id })
    this.info = data
  },
  methods: {
    submitForm () {
      this.$refs.ruleForm.validate(async (valid) => {
        if (valid) {
          this.info.orderTime = dayjs(this.info.orderTime).format('YYYY-MM-DD HH:mm:ss')
          this.info.deliveryTime = dayjs(this.info.deliveryTime).format('YYYY-MM-DD HH:mm:ss')
          const { code, msg } = await orderEdit(this.info)
          if (code === 0) {
            this.$message.success(msg)
            this.$router.push('/order/OrderSs')
          } else {
            this.$message.error('修改失败')
          }
        } else {
          console.log('error submit!!')
          return false
        }
      })
    }
  }
}
</script>