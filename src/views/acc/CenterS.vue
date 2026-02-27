// d:\专业\vue\takeout\src\views\acc\CenterS.vue
<template>
  <div id="center">
    <my-card>
      <template #title>
        <span>管理员信息</span>
      </template>
      <template #content>
        <p>管理员ID：{{ info.id }}</p>
        <el-divider></el-divider>
        <p>账号：{{ info.account }}</p>
        <el-divider></el-divider>
        <p>用户组：{{ info.userGroup }}</p>
        <el-divider></el-divider>
        <p>创建时间：{{ info.ctime | dateFormat }}</p>
        <el-divider></el-divider>
        <p>管理员头像：</p>
        <!--
          上传图片的逻辑
          1、上传图片到服务器上，获取图片的信息
          2、把图片的信息保存在数据库里
        -->
        <el-upload 
          class="avatar-uploader" 
          action="http://26.70.233.39:5000/users/avatar_upload"
          :show-file-list="false" 
          :on-success="handleAvatarSuccess" 
          :before-upload="beforeAvatarUpload">
          <img v-if="info.imgUrl" :src="info.imgUrl" class="avatar">
          <i v-else class="el-icon-plus avatar-uploader-icon"></i>
        </el-upload>
        <el-button type="primary" @click="upload">确定上传</el-button>
      </template>
    </my-card>
  </div>
</template>

<script>
import MyCard from '@/components/MyCard.vue'
import { getInfo, editAvatar } from '@/api/account'
import dayjs from 'dayjs'
export default {
  components: {
    MyCard
  },
  data() {
    return {
      info: {},
      baseUrl: 'http://26.70.233.39:5000/upload/imgs/acc_img/' // 图片的服务器目录基础地址
    }
  },
  filters: {
    dateFormat (value) {
      return dayjs(value).format('YYYY-MM-DD HH:mm:ss')
    }
  },
  async created () {
    await this.asyncAccInfo()
  },
  methods: {
    // 个人中心异步请求
    async asyncAccInfo() {
      const res = await getInfo()
      this.info = res.accountInfo
    },
    // 选择图片成功回调
    handleAvatarSuccess(res) {
      this.info.imgUrl = this.baseUrl + res.imgUrl
    },
    // 上传图片之前的回调，一般是对文件做校验
    beforeAvatarUpload(file) {
      const isJPG = file.type === 'image/jpeg';
      const isLt2M = file.size / 1024 / 1024 < 2;

      if (!isJPG) {
        this.$message.error('上传头像图片只能是 JPG 格式!');
      }
      if (!isLt2M) {
        this.$message.error('上传头像图片大小不能超过 2MB!');
      }
      return isJPG && isLt2M;
    },
    // 确认上传图片
    async upload() {
      // 实际数据：http://26.70.233.39:5000/upload/imgs/acc_img/1590373347907.jpg
      // baseUrl：http://26.70.233.39:5000/upload/imgs/acc_img/
      // 期望的数据：1590373347907.jpg
      const res = await editAvatar({ imgUrl: this.info.imgUrl.slice(this.baseUrl.length) })
      if(res.code === 0) {
        // 图片上传成功后发出一个通知
        this.$bus.$emit('updateImg')
        this.$message.success(res.msg)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
#center {
  padding: 20px;
  box-sizing: border-box;
}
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
</style>