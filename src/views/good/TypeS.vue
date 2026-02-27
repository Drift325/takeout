// goods/Type.vue
<template>
  <div id="type">
    <my-card>
      <div slot="title">
        <div class="title">
          <span>商品分类</span>
          <el-button size="mini" type="primary" @click="handleGoodsTypeAdd">添加分类</el-button>
        </div>
      </div>
      <template #content>
        <el-table :data="tableData" style="width: 100%">
          <!-- 序号 -->
          <el-table-column label="序号" type="index"></el-table-column>
          <!-- 分类名称 -->
          <el-table-column label="分类名称">
            <template slot-scope="scope">
              <el-input
                v-if="scope.row.isEdit"
                v-model="scope.row.cateName"
                placeholder="请输入内容"
              ></el-input>
              <span v-else>{{ scope.row.cateName }}</span>
            </template>
          </el-table-column>
          <!-- 是否启用 -->
          <el-table-column label="是否启用">
            <template slot-scope="scope">
              <el-switch
                :disabled="scope.row.isEdit ? false : true"
                v-model="scope.row.state"
                active-color="#13ce66"
                inactive-color="#ff4949"
              >
              </el-switch>
            </template>
          </el-table-column>
          <!-- 操作 -->
          <el-table-column label="操作">
            <template slot-scope="scope">
              <el-button
                size="mini"
                :type="scope.row.isEdit ? 'success' : 'default'"
                @click="handleEdit(scope.$index, scope.row)"
                >{{ scope.row.isEdit ? '完成' : '编辑' }}</el-button
              >
              <el-button size="mini" type="danger" @click="handleDelete(scope.$index, scope.row)"
                >删除</el-button
              >
            </template>
          </el-table-column>
        </el-table>
        <!-- 分页组件 -->
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="currentPage"
          :page-sizes="[1, 5, 10, 25]"
          :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
        >
        </el-pagination>
      </template>
    </my-card>
    <!-- 编辑弹框 -->
    <el-dialog title="添加商品分类" :visible.sync="dialogFormVisible">
      <el-form :model="form">
        <el-form-item label="分类名称" label-width="100px">
          <el-input v-model="form.cateName" autocomplete="off"></el-input>
        </el-form-item>
        <el-form-item label="是否启用" label-width="100px">
          <el-switch
            v-model="form.state"
            active-color="#13ce66"
            inactive-color="#ff4949"
            :active-value="1"
            :inactive-value="0"
          >
          </el-switch>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogFormVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleSubmit">确 定</el-button
        >
      </div>
    </el-dialog>
  </div>
</template>

<script>
import MyCard from '@/components/MyCard.vue'
import { goodsCateList, goodsCateEdit, goodsDel, goodsAdd } from '@/api/goods'
export default {
      mounted () {
    this.fetchGoodsTypeList() // 1 请求第一次
    
  },
  components: {
    MyCard
  },
  data () {
    return {
      tableData: [], // 列表数据
      // 分页信息
      currentPage: 1, // 当前页数
      pageSize: 10, // 每页条数
      total: 0, // 总条数
      form: {
        cateName: '', // 分类名称
        state: 0 // 是否启用 1启用 0不启用
      }, // 商品分类数据
      dialogFormVisible: false // 是否显示模态框
    }
  },
  methods: {

    async fetchGoodsTypeList () {
      const { total, data } = await goodsCateList({
        currentPage: this.currentPage, // 当前页码
        pageSize: this.pageSize // 每页条数
      })
      this.total = total
      this.tableData = data.map((item) => {
        return {
          id: item.id,
          cateName: item.cateName,
          state: item.state === 1,
          isEdit: false // 如果列表每行有独立的状态可以在列表数据里通过增加一个字段来控制
        }
      })
    },
    // 编辑方法
    async handleEdit (index, row) {
      row.isEdit = !row.isEdit // 切换状态
      if (!row.isEdit) {
        // 只有在点击完成的时候才会发送请求
        const { code, msg } = await goodsCateEdit({
          id: row.id,
          cateName: row.cateName,
          state: row.state
        })
        if (code === 0) {
          // 修改成功
          this.$message.success(msg)
        }
      }
    },
    // 显示模态框
    handleGoodsTypeAdd () {
      this.dialogFormVisible = true
    },
    // 新增商品方法
    async handleSubmit () {
      const { code, msg } = await goodsAdd(this.form)
      if (code === 0) { // 添加成功
        this.$message.success(msg)
        this.dialogFormVisible = false
        this.fetchGoodsTypeList()
      } else {
        this.$message.error(msg)
      }
    },
    // 删除商品分类异步方法
    async fetchGoodsTypeDel (id) {
      const { code, msg } = await goodsDel({ id })
      if (code === 0) {
        this.$message.success(msg) // 成功提示
        this.fetchGoodsTypeList() // 删除成功后请求一次列表数据
      } else {
        this.$message.error(msg)
      }
    },
    // 删除商品分类
    handleDelete (index, row) {
      console.log(index, row)
      this.$confirm('此操作将永久删除该文件, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.fetchGoodsTypeDel(row.id)
      }).catch(() => {
      })
    },
    // 修改每页条数方法
    handleSizeChange (val) {
      this.pageSize = val
      this.fetchGoodsTypeList() // 2 请求第二次
    },
    // 修改当前页码方法
    handleCurrentChange (val) {
      this.currentPage = val
      this.fetchGoodsTypeList() // 3 请求第三次
    }
  }
}
</script>

<style lang="scss" scoped>
#type {
  box-sizing: border-box;
  padding: 20px;
  .title {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}
</style>