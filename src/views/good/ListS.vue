<template>
  <my-card>
      <span slot="title">商品列表</span>
      <div slot="content">
        <el-table :data="tableData" style="width: 100%">
          <el-table-column type="expand">
            <template slot-scope="props">
              <el-form label-position="left" inline class="demo-table-expand">
                <el-form-item label="商品ID"><span>{{ props.row.id }}</span></el-form-item>
                <el-form-item label="商品名称"><span>{{ props.row.name }}</span></el-form-item>
                <el-form-item label="所属分类"><span>{{ props.row.category }}</span></el-form-item>
                <el-form-item label="商品价格"><span>￥{{ props.row.price.toFixed(2) }}</span></el-form-item>
                <el-form-item label="创建时间"><span>{{ props.row.ctime | dateFormat }}</span></el-form-item>
                <el-form-item label="商品评价"><span>{{ props.row.rating }}分</span></el-form-item>
                <el-form-item label="商品销量"><span>{{ props.row.sellCount }}份</span></el-form-item>
                <el-form-item label="商品描述"><span>{{ props.row.goodsDesc }}</span></el-form-item>
                <el-form-item label="商品图片"><img :src="IMG_URL + props.row.imgUrl" alt=""></el-form-item>
              </el-form>
            </template>
          </el-table-column>
          <el-table-column label="商品名称" prop="name"> </el-table-column>
          <el-table-column label="所属分类" prop="category" width="150"> </el-table-column>
          <el-table-column label="商品价格" width="120">
            <template v-slot="scope">
              <span>￥{{ scope.row.price.toFixed(2) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="商品图片" width="120">
            <template v-slot="scope">
              <img class="img" :src="IMG_URL + scope.row.imgUrl" alt="">
            </template>
          </el-table-column>
          <el-table-column label="商品描述" prop="goodsDesc"> </el-table-column>
          <el-table-column label="操作" prop="name">
            <template v-slot="scope">
              <el-button type="primary" @click="handleEdit(scope.row)">编辑</el-button>
              <el-button type="warn" @click="handleDelete(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <!-- 分页 -->
        <el-pagination
          class="m-t-10"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pageVo.currentPage"
          :page-sizes="pageSizes"
          :page-size="pageVo.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total">
        </el-pagination>
        <!-- 编辑弹框 -->
        <el-dialog title="编辑商品" :visible.sync="dialogFormVisible">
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
              <el-input v-model="form.price" autocomplete="off"></el-input>
            </el-form-item>
            <el-form-item label="商品描述" label-width="100px">
              <el-input v-model="form.goodsDesc" autocomplete="off"></el-input>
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
          </el-form>
          <div slot="footer" class="dialog-footer">
            <el-button @click="dialogFormVisible = false">取 消</el-button>
            <el-button type="primary" @click="handleSubmit">确 定</el-button
            >
          </div>
        </el-dialog>
      </div>
    </my-card>
</template>

<script>
import MyCard from '@/components/MyCard.vue'
import { goodsList, goodsCateList, goodsEdit, goodsDel } from '@/api/goods'
import dayjs from 'dayjs'
export default {
  components: {
    MyCard
  },
  data () {
    return {
      UPLOAD_URL: 'http://127.0.0.1:5000/goods/goods_img_upload', // 接口基础地址
      IMG_URL: 'http://127.0.0.1:5000/upload/imgs/goods_img/', // 图片基础地址
      pageVo: {
        currentPage: 1, // 当前页码
        pageSize: 5 // 每页条数
      },
      total: 0, // 总条数
      formData: {
        name: '', // 商品名称
        category: '' // 商品分类
      }, // 表单数据
      pageSizes: [1, 5, 10, 25], // 每页条数数组
      tableData: [
      ], // 列表数据
      dialogFormVisible: false, // 是否显示编辑弹框
      form: {
        id: '', // 商品id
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
    this.fetchGoodsList()
  },
  filters: {
    dateFormat (val) {
      return dayjs(val).format('YYYY-MM-DD HH:mm')
    }
  },
  methods: {
      // 异步请求列表数据
    async fetchGoodsList () {
      const { code, data, total, msg } = await goodsList({
        ...this.pageVo,
        ...this.formData
      })
      if (code === 0) {
        this.tableData = data
        this.total = total
      } else {
        this.$message.error(msg)
      }
    },
    handleDelete (row) {
      this.$confirm('此操作将永久删除该文件, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.fetchGoodsDel(row.id)
      }).catch(() => {
      })
    },
      // 删除商品异步方法
    async fetchGoodsDel (id) {
      const { code, msg } = await goodsDel({ id })
      if (code === 0) {
        this.$message.success(msg) // 成功提示
        this.fetchGoodsList() // 删除成功后请求一次列表数据
      } else {
        this.$message.error(msg)
      }
    },
    handleEdit (row) {
      this.dialogFormVisible = true
      this.form = { ...row } // 点击时要拷贝一层
    },
       // 编辑提交方法
    handleSubmit () {
      this.fetchGoodsEdit()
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
        handleSizeChange (val) {
      this.pageVo.pageSize = val
      this.fetchGoodsList()
    },
    // 修改当前页码
    handleCurrentChange (val) {
      this.pageVo.currentPage = val
      this.fetchGoodsList()
    },
     // 修改商品异步方法
    async fetchGoodsEdit () {
      const { code, msg } = await goodsEdit(this.form)
      if (code === 0) {
        this.$message.success(msg) // 成功提示
        this.dialogFormVisible = false // 隐藏模态框
        this.fetchGoodsList() // 修改成功后请求一次列表数据
      } else {
        this.$message.error(msg)
      }
    },
    // 请求所有商品分类
    async fetchGoodsCates () {
      const res = await goodsCateList()
      this.goodsCates = res.categories
    },
  }
}
</script>
<style lang="scss" scoped>
#list {
  box-sizing: border-box;
  padding: 20px;
  flex: 1;
  .img {
    width: 50px;
    height: 30px;
  }
}
::v-deep .el-table .el-table__row {
  height: 40px; // 设置您想要的高度
  
  // 如果需要调整单元格内的内边距
  .el-table__cell {
    padding: 4px 0; // 减少上下内边距
  }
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
.demo-table-expand {
  font-size: 0;
}
.demo-table-expand label {
  width: 90px;
  color: #99a9bf;
}
.demo-table-expand .el-form-item {
  margin-right: 0;
  margin-bottom: 0;
  width: 50%;
}
</style>
