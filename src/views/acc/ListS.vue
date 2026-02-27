// d:\专业\vue\takeout\src\views\acc\ListS.vue
<template>
  <div id="list">
    <my-card>
      <div slot="title" class="df aic jcsb">
        <span>账号列表</span>
        <div class="df aic jcc">
          <a :href="downloadUrl">模板下载</a>
          <el-upload
            class="m-r-10 m-l-10"
            action="http://26.70.233.39:5000/users/acc_upload"
            :on-success="handleAccSuccess"
            :show-file-list="false">
            <el-button size="small" type="success">导入</el-button>
          </el-upload>
          <el-button size="small" type="primary" @click="handleDownload">导出</el-button>
        </div>
      </div>
      <div slot="content">
        <el-table
          ref="multipleTable"
          :data="tableData"
          tooltip-effect="dark"
          style="width: 100%"
          @selection-change="handleSelectionChange"
        >
          <!-- 复选框 -->
          <el-table-column type="selection" width="55"></el-table-column>
          <!-- 账号 -->
          <el-table-column prop="account" label="账号" width="120"></el-table-column>
          <!-- 用户组 -->
          <el-table-column prop="userGroup" label="用户组" width="120"></el-table-column>
          <!-- 创建时间 -->
          <el-table-column label="创建时间">
            <template slot-scope="scope">{{ scope.row.ctime | dateFormat }}</template>
          </el-table-column>
          <!-- 操作 -->
          <el-table-column label="操作">
            <template slot-scope="scope">
              <el-button size="mini" @click="handleEdit(scope.$index, scope.row)">编辑</el-button>
              <el-button size="mini" type="danger" @click="handleDelete(scope.$index, scope.row)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
          style="margin-top: 20px"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="currentPage"
          :page-sizes="[1, 3, 5, 10]"
          :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
        ></el-pagination>

        <div style="margin-top: 20px">
          <el-button type="danger" @click="batchDel">批量删除</el-button>
          <el-button type="primary" @click="clear">取消选择</el-button>
        </div>
      </div>
    </my-card>

    <!-- 编辑弹框 -->
    <el-dialog title="帐号编辑" :visible.sync="dialogFormVisible">
      <el-form :model="form">
        <el-form-item label="帐号" :label-width="formLabelWidth">
          <el-input v-model="form.account" autocomplete="off"></el-input>
        </el-form-item>
        <el-form-item label="用户组" :label-width="formLabelWidth">
          <el-select v-model="form.userGroup" placeholder="请选择用户组">
            <el-option label="超级管理员" value="超级管理员"></el-option>
            <el-option label="普通管理员" value="普通管理员"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogFormVisible = false">取 消</el-button>
        <el-button type="primary" @click="submit">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import MyCard from '@/components/MyCard.vue'
import { accList, accDel, accDels, editAcc, accDownload } from '@/api/account'
import dayjs from 'dayjs'
export default {
  components: {
    MyCard
  },
  mounted () {
    this.getData() // 第一次请求
  },
  data () {
    return {
      tableData: [], // 表格数据
      multipleSelection: [],
      currentPage: 1, // 当前页
      pageSize: 5, // 每页条数
      total: 0, // 总共多少条数据
      formLabelWidth: '120px', // 弹框宽度
      dialogFormVisible: false, // 弹框是否显示
      form: {
        id: '', // id
        account: '', // 帐号
        userGroup: '' // 用户组
      }, // 编辑弹框数据
      downloadUrl: 'http://26.70.233.39:5000/users/download' // 模板下载地址（示例）
    }
  },
  
  // 过滤器：对指定数据进行处理，不会产生新的数据
  filters: {
    dateFormat (val) {
      return dayjs(val).format('YYYY-MM-DD HH:mm:ss')
    }
  },
  methods: {
    // 导入帐号
    handleAccSuccess (res) {
      if (res.code === 0) {
        this.$message.success(res.msg)
        this.getData()
      } else {
        this.$message.error(res.msg || '导入失败')
      }
    },
    // 导出帐号
    handleDownload () {
      accDownload({ currentPage: this.currentPage, pageSize: this.pageSize })
        .then(res => {
          if (res.code === 0) {
            window.open(res.url, '_blank')
          } else {
            this.$message.error(res.msg || '导出失败')
          }
        })
        .catch(err => {
          console.error('导出错误:', err)
          if (err.message && err.message.includes('Network Error')) {
            this.$message.error('网络连接失败，请检查后端服务是否正常运行')
          } else {
            this.$message.error('导出失败：' + (err.message || '未知错误'))
          }
        })
    },
    // 批量删除功能
    batchDel () {
      if (!this.multipleSelection.length) {
        this.$message.error('请选择要删除的帐号！')
        return false
      }
      this.$confirm('此操作将永久删除该数据, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          const ids = JSON.stringify(this.multipleSelection.map((v) => v.id))
          const res = await accDels({ ids })
          if (res.code === 0) {
            this.getData() // 调一次列表接口
            this.$message.success(res.msg)
          }
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消删除'
          })
        })
    },
    // 清空选择
    clear () {
      this.$refs.multipleTable.clearSelection()
    },
    // 选择
    handleSelectionChange (val) {
      this.multipleSelection = val
    },
    // 编辑功能
    handleEdit (index, row) {
      // 把当前行的数据赋值给弹框里表单绑定的数据form，编辑功能数据回显
      this.form.id = row.id
      this.form.account = row.account
      this.form.userGroup = row.userGroup
      this.dialogFormVisible = true // 显示编辑弹框
    },
    // 删除功能
    handleDelete (index, row) {
      this.$confirm('此操作将永久删除数据, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(async () => {
          // 点击确认的时候会执行的回调
          const res = await accDel({ id: row.id })
          if (res.code === 0) {
            this.$message({
              message: res.msg,
              type: 'success'
            })
            this.getData() // 删除后要刷新页面，获取最新的数据
          }
        })
        .catch(() => {
          // 点击取消的时候会执行的回调
          this.$message({
            type: 'info',
            message: '已取消删除'
          })
        })
    },
    // 修改提交
    submit () {
      this.dialogFormVisible = false // 隐藏弹框
      editAcc({
        id: this.form.id,
        account: this.form.account,
        userGroup: this.form.userGroup
      }).then(res => {
        if (res.code === 0) {
          this.getData() // 调一次列表接口
          this.$message.success(res.msg) // 成功提示
        }
      })
    },
    async getData () {
      const res = await accList({ currentPage: this.currentPage, pageSize: this.pageSize })
      this.tableData = res.data
      this.total = res.total
    },
    // 修改列表每页条数
    handleSizeChange (val) {
      console.log(`每页 ${val} 条`)
      this.pageSize = val
      // 用新的分页信息请求数据
      this.getData() // 第二次请求
    },
    // 修改当前页码
    handleCurrentChange (val) {
      console.log(`当前页: ${val}`)
      this.currentPage = val
      // 用新的分页信息请求数据
      this.getData() // 第三次请求
    }
  }
}
</script>

<style lang="scss" scoped>
#list {
  box-sizing: border-box;
  padding: 20px;
  flex: 1;
}
.el-input,
.el-select {
  width: 400px;
}
</style>