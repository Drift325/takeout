<template>
  <div id="add">
    <my-card>
      <span slot="title">商品添加</span>
      <div slot="content">
        <el-form :model="form">
          <el-form-item label="商品名称" label-width="100px">
            <el-input v-model="form.name" autocomplete="off"></el-input>
          </el-form-item>
          <el-form-item label="所属分类" label-width="100px">
            <el-select v-model="form.category" placeholder="请选择所属分类">
              <el-option v-for="item in goodsCates" :key="item.cateName" :label="item.cateName" :value="item.cateName"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="商品价格" label-width="100px">
            <el-input-number v-model="form.price" :min="1" :step="10"></el-input-number>
          </el-form-item>
          <el-form-item label="商品描述" label-width="100px">
            <el-input v-model="form.goodsDesc" type="textarea" :rows="2" autocomplete="off"></el-input>
          </el-form-item>
          <el-form-item label="商品图片" label-width="100px">
            <el-upload
              class="avatar-uploader"
              :action="UPLOAD_URL"
              :show-file-list="false"
              :on-success="handleAvatarSuccess"
              :before-upload="beforeAvatarUpload">
              <img v-if="form.imgUrl" :src="IMG_URL + form.imgUrl" class="avatar">
              <i v-else class="el-icon-plus avatar-uploader-icon"></i>
            </el-upload>
          </el-form-item>
          <el-form-item label-width="100px">
            <el-button type="primary" @click="handleSubmit">添加商品</el-button>
          </el-form-item>
        </el-form>
      </div>
    </my-card>
  </div>
</template>

<script>
import MyCard from '@/components/MyCard.vue'
import { goodsAdd, goodsCategories } from '@/api/goods'
export default {
  components: {
    MyCard
  },
  data () {
    return {
      UPLOAD_URL: 'http://127.0.0.1:5000/goods/goods_img_upload', // 接口基础地址
      IMG_URL:'http://127.0.0.1:5000/upload/imgs/goods_img/', // 图片基础地址
      form: {
        name: '', // 商品名称
        category: '', // 商品分类
        price: '', // 商品价格
        imgUrl: '', // 商品图片
        goodsDesc: '' // 商品描述
      }, // 编辑弹框数据
      goodsCates: [] // 所有商品分类
    }
  },
  mounted () {
    this.fetchGoodsCates()
  },
  methods: {
    // 请求所有商品分类
    async fetchGoodsCates () {
      const res = await goodsCategories()
      this.goodsCates = res.categories
    },
    // 编辑提交方法
    handleSubmit () {
      this.fetchGoodsAdd()
    },
    // 上传成功方法
    handleAvatarSuccess (res) {
      this.form.imgUrl = res.imgUrl
    },
    // 上传前的回调方法，一般做文件校验
    beforeAvatarUpload (file) {
      const isJPG = file.type === 'image/jpeg'
      const isLt2M = file.size / 1024 / 1024 < 2

      if (!isJPG) {
        this.$message.error('上传头像图片只能是 JPG 格式!')
      }
      if (!isLt2M) {
        this.$message.error('上传头像图片大小不能超过 2MB!')
      }
      return isJPG && isLt2M
    },
    // 添加商品异步方法
    async fetchGoodsAdd () {
      const { code, msg } = await goodsAdd(this.form)
      if (code === 0) {
        this.$message.success(msg) // 成功提示
        this.$router.push('/good/Lists') // 跳转到列表页(根据实际路由调整)
      } else {
        this.$message.error(msg)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
#add {
  box-sizing: border-box;
  padding: 20px;
}
.el-select {
  width: 100%;
}
::v-deep {
  .avatar-uploader .el-upload {
    border: 1px dashed #d9d9d9;
    border-radius: 6px;
    cursor: pointer;
    position: relative;
    overflow: hidden;
  }
  .avatar-uploader .el-upload:hover {
    border-color: #409EFF;
  }
  .avatar-uploader-icon {
    font-size: 28px;
    color: #8c939d;
    width: 178px;
    height: 178px;
    line-height: 178px;
    text-align: center;
  }
  .avatar {
    width: 178px;
    height: 178px;
    display: block;
  }
}
</style>