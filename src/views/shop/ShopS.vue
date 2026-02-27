<template>
  <div id="shop">
    <my-card>
      <template #title>
        <div class="title">
          <span>店铺管理</span>
          <!-- 使用自定义的 MyButton 组件替换原来的 el-button -->
          <my-button @click="save" type="primary">{{ flag ? '编辑' : '保存' }}</my-button>
        </div>
      </template>
      <template #content>
        <el-form ref="form" :model="form" label-width="80px" :disabled="flag">
          <!-- 表单内容保持不变 -->
          <!-- 店铺名称 -->
          <el-form-item label="店铺名称">
            <el-input v-model="form.name"></el-input>
          </el-form-item>
          <!-- 店铺公告 -->
          <el-form-item label="店铺公告">
            <el-input type="textarea" v-model="form.bulletin"></el-input>
          </el-form-item>
          <!-- 店铺头像 -->
          <el-form-item label="店铺头像">
            <el-upload
              class="avatar-uploader"
              :action="uploadUrl"
              :show-file-list="false"
              :on-success="handleAvatarSuccess"
              :before-upload="beforeAvatarUpload"
            >
              <img v-if="form.avatar" :src="form.avatar" class="avatar" />
              <i v-else class="el-icon-plus avatar-uploader-icon"></i>
            </el-upload>
          </el-form-item>
          <!-- 店铺图片 -->
          <el-form-item label="店铺图片">
            <el-upload
              :action="uploadUrl"
              list-type="picture-card"
              :file-list="form.pics"
              :on-success="handlePicSuccess"
              :on-preview="handlePictureCardPreview"
              :on-remove="handleRemove"
            >
              <i class="el-icon-plus"></i>
            </el-upload>
            <el-dialog :visible.sync="dialogVisible">
              <img width="100%" :src="dialogImageUrl" alt="" />
            </el-dialog>
          </el-form-item>
          <!-- 配送费 -->
          <el-form-item label="配送费">
            <el-input v-model="form.deliveryPrice"></el-input>
          </el-form-item>
          <!-- 配送时间 -->
          <el-form-item label="配送时间">
            <el-input v-model="form.deliveryTime"></el-input>
          </el-form-item>
          <!-- 配送描述 -->
          <el-form-item label="配送描述">
            <el-input v-model="form.description"></el-input>
          </el-form-item>
          <!-- 店铺评分 -->
          <el-form-item label="店铺评分">
            <el-input v-model="form.score"></el-input>
          </el-form-item>
          <!-- 销量 -->
          <el-form-item label="销量">
            <el-input v-model="form.sellCount"></el-input>
          </el-form-item>
          <!-- 活动 -->
          <el-form-item label="活动">
            <el-checkbox-group v-model="form.supports">
              <el-checkbox label="在线支付满28减5" name="supports"></el-checkbox>
              <el-checkbox
                label="VC无限橙果汁全场8折"
                name="type"
              ></el-checkbox>
              <el-checkbox label="单人精彩套餐" name="supports"></el-checkbox>
              <el-checkbox label="特价饮品8折抢购" name="supports"></el-checkbox>
              <el-checkbox label="单人特色套餐" name="supports"></el-checkbox>
            </el-checkbox-group>
          </el-form-item>
          <!-- 营业时间 -->
          <el-form-item label="营业时间">
            <el-time-picker
              is-range
              v-model="form.date"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              placeholder="选择时间范围"
            >
            </el-time-picker>
          </el-form-item>
        </el-form>
      </template>
    </my-card>
  </div>
</template>

<script>
import MyCard from '../../components/MyCard.vue'
import MyButton from '../../components/MyButton.vue'  // 引入自定义按钮组件
import { shopInfo, shopEdit } from '../../api/shop'
import cloneDeep from 'lodash/cloneDeep'
export default {
  components: {
    MyCard,
    MyButton  // 注册自定义按钮组件
  },
  data () {
    return {
      flag: true, // 表单是否禁用，true为禁用，false为不禁用，默认为true
      // 店铺详情数据
      form: {
        id: '', // 商铺id，修改数据时需要
        name: '', // 店铺名称
        bulletin: '', // 店铺公告
        avatar: '', // 店铺头像
        deliveryPrice: '', // 配送费
        deliveryTime: '', // 配送时间
        description: '', // 配送描述
        score: '', // 店铺评分
        sellCount: '', // 销量
        supports: [], // 活动
        date: [], // 营业时间
        pics: [] // 店铺图片
      },
      baseUrl: 'http://127.0.0.1:5000/upload/shop/', // 图片基础地址
      uploadUrl: 'http://127.0.0.1:5000/shop/upload', // 图片上传地址
      dialogImageUrl: '',
      dialogVisible: false
    }
  },
  created () {
    this.getShopInfo()
  },
  methods: {
    async save () {
      // 1 确定事件是否绑定上
      // console.log('test');
      // 2 改数据
      this.flag = !this.flag // 表单是否禁用状态切换
      if (!this.flag) return false // 如果是禁用状态，则不执行下面的代码

      const params = cloneDeep(this.form) // 如果修改提交的时候需要对表单数据单独处理，就要做深拷贝
      params.avatar = params.avatar.slice(this.baseUrl.length)
      params.pics = params.pics.map(item => {
        return item.url.slice(this.baseUrl.length)
      })
      // 把数组转为字符串
      params.pics = JSON.stringify(params.pics)
      params.supports = JSON.stringify(params.supports)
      params.date = JSON.stringify(params.date)
      // 3 调接口
      const res = await shopEdit(params)
      if (res.code === 0) {
        this.$message.success(res.msg)
      }
    },
    // 请求店铺详情数据接口
    async getShopInfo () {
      const res = await shopInfo()
      this.form = res.data
      // 查看互联网上的图片文件，那么这个图片文件一定是一个完整的url
      this.form.avatar = this.baseUrl + this.form.avatar // 对店铺头像单独处理
      // 接口返回的数据格式和组件需要的数据格式不匹配，这个时候就需要对接口数据做一些处理
      this.form.pics = this.form.pics.map(item => {
        return {
          name: item,
          url: this.baseUrl + item
        }
      })
    },
    // 上传店铺头像成功的回调函数
    handleAvatarSuccess (res, file) {
      this.imageUrl = URL.createObjectURL(file.raw)
      this.form.avatar = this.baseUrl + res.imgUrl
    },
    // 上传店铺图片成功的回调函数
    handlePicSuccess (res) {
      this.form.pics = [...this.form.pics, { name: res.imgUrl, url: this.baseUrl + res.imgUrl }]
    },
    beforeAvatarUpload (file) {
      const isJPGorPNG = file.type === 'image/jpeg' || file.type === 'image/png'
      const isLt2M = file.size / 1024 / 1024 < 2

      if (!isJPGorPNG) {
        this.$message.error('上传头像图片只能是 JPG/PNG 格式!')
      }
      if (!isLt2M) {
        this.$message.error('上传头像图片大小不能超过 2MB!')
      }
      return isJPGorPNG && isLt2M
    },
    // 删除店铺图片成功的回调
    handleRemove (file) {
      this.form.pics = this.form.pics.filter(item => {
        return item.url !== file.url
      })
    },
    handlePictureCardPreview (file) {
      this.dialogImageUrl = file.url
      this.dialogVisible = true
    }
  }
}
</script>

<style lang="scss" scoped>
#shop {
  box-sizing: border-box;
  padding: 20px;
  .title {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  ::v-deep.avatar-uploader .el-upload {
    border: 1px dashed #d9d9d9;
    border-radius: 6px;
    cursor: pointer;
    position: relative;
    overflow: hidden;
  }
  .avatar-uploader .el-upload:hover {
    border-color: #409eff;
  }
  .avatar-uploader-icon {
    font-size: 28px;
    color: #8c939d;
    width: 120px;
    height: 120px;
    line-height: 120px;
    text-align: center;
  }
  .avatar {
    width: 120px;
    height: 120px;
    display: block;
  }
}
</style>