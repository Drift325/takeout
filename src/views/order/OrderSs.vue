<template>
  <div id="order">
    <!-- 查询 -->
    <div class="search-form">
      <el-form ref="form" :inline="true" :model="searchForm" label-width="80px" size="mini">
        <!-- 订单号 -->
        <el-form-item label="订单号">
          <el-input v-model="searchForm.orderNo"></el-input>
        </el-form-item>
        <!-- 收货人 -->
        <el-form-item label="收货人">
          <el-input v-model="searchForm.consignee"></el-input>
        </el-form-item>
        <!-- 手机号 -->
        <el-form-item label="手机号">
          <el-input v-model="searchForm.phone"></el-input>
        </el-form-item>
        <!-- 订单状态 -->
        <el-form-item label="订单状态">
          <el-select v-model="searchForm.orderState" placeholder="请选择订单状态">
            <el-option label="全部" value=""></el-option>
            <el-option label="已完成" value="已完成"></el-option>
            <el-option label="已受理" value="已受理"></el-option>
            <el-option label="派送中" value="派送中"></el-option>
          </el-select>
        </el-form-item>
        <!-- 选择时间 -->
        <el-form-item label="下单时间">
          <el-date-picker
            v-model="searchForm.date"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          ></el-date-picker>
        </el-form-item>
        <!-- 查询按钮 -->
        <el-form-item>
          <el-button size="mini" type="primary" @click="onSubmit">查询</el-button>
        </el-form-item>
      </el-form>
    </div>
    <!-- 表格 -->
    <div class="table-list">
      <el-table :data="tableData" border style="width: 90%;">
        <!-- 订单号 -->
        <el-table-column prop="orderNo" label="订单号" width="160"></el-table-column>
        <!-- 下单时间 -->
        <el-table-column label="下单时间" width="160">
    <!-- 单独处理日期时间，用到作用域插槽：接口返回的数据不能直接显示到页面上，需要前端处理的，这个时候就可以用作用域插槽 -->
          <template slot-scope="scope">
            {{ scope.row.orderTime | dateFormat }}
          </template>
        </el-table-column>
        <!-- 手机号 -->
        <el-table-column prop="phone" label="手机号" width="160"></el-table-column>
        <!-- 收货人 -->
        <el-table-column prop="consignee" label="收货人" width="160"></el-table-column>
        <!-- 配送地址 -->
        <el-table-column prop="deliverAddress" label="配送地址" width="160"></el-table-column>
        <!-- 送达时间 -->
        <el-table-column label="送达时间" width="160">
          <template slot-scope="scope">
            {{ scope.row.deliveryTime | dateFormat }}
          </template>
        </el-table-column>
        <!-- 用户备注 -->
        <el-table-column prop="remarks" label="用户备注" width="160"></el-table-column>
        <!-- 订单金额 -->
        <el-table-column prop="orderAmount" label="订单金额" width="160"></el-table-column>
        <!-- 订单状态 -->
        <el-table-column prop="orderState" label="订单状态" width="160"></el-table-column>
        <!-- 操作 -->
        <el-table-column fixed="right" label="操作" width="160">
          <template slot-scope="scope">
            <el-button @click="handleEdit(scope.row, false)" type="text" size="small">查看</el-button>
            <el-button @click="handleEdit(scope.row, true)" type="text" size="small" v-auth="[role]">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <!-- 分页 -->
    <div class="pagination">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page.sync="currentPage"
        :page-size="pageSize"
        :page-sizes="[10, 25, 50, 100]"
        layout="total, sizes, prev, pager, next"
        :total="total"
      ></el-pagination>
    </div>
    <!-- 查看 -->
    <el-dialog
      title="订单详情"
      :visible.sync="dialogVisible"
      width="30%"
      center>
      <el-divider></el-divider>
      <span>订单号：{{current.orderNo}}</span>
      <el-divider></el-divider>
      <span>下单时间：{{current.orderTime | dateFormat}}</span>
      <el-divider></el-divider>
      <span>手机号：{{current.phone}}</span>
      <el-divider></el-divider>
      <span>收货人：{{current.consignee}}</span>
      <el-divider></el-divider>
      <span>配送地址：{{current.deliverAddress}}</span>
      <el-divider></el-divider>
      <span>送达时间：{{current.deliveryTime | dateFormat}}</span>
      <el-divider></el-divider>
      <span>用户备注：{{current.remarks}}</span>
      <el-divider></el-divider>
      <span>订单金额：{{current.orderAmount}}</span>
      <el-divider></el-divider>
      <span>订单状态：{{current.orderState}}</span>
      <el-divider></el-divider>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="dialogVisible = false">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import { orderList } from '../../api/order'
import dayjs from 'dayjs'
import { cloneDeep } from 'lodash'
import storage from '@/utils/storage'
export default {
  data () {
    return {
      dialogVisible: false, // 查看弹框，默认不显示
      current: {}, // 当前查看的数据
      role: '', // 用户角色
      currentPage: 1, // 当前页码
      pageSize: 10, // 每页条数
      total: 0, // 总条数
      searchForm: {
        //  查询表单
        orderNo: '', // 订单号
        consignee: '', // 收货人
        phone: '', // 手机号
        orderState: '', // 订单状态
        date: [] // 选择时间
      },
      tableData: [
        // 列表数据
      ]
    }
  },
  filters: {
    dateFormat (val) {
      return dayjs(val).format('YYYY-MM-DD HH:mm:ss')
    }
  },
  created () {
    this.getOrderList()
    this.role = storage.get('role')
  },
  methods: {
    // 每页显示条数
    handleSizeChange(val) {
      this.pageSize = val
      this.getOrderList()
      console.log(`每页 ${val} 条`)
    },
    // 显示第几页
    handleCurrentChange(val) {
      this.currentPage = val
      this.getOrderList()
      console.log(`当前页: ${val}`)
    },
    // 查询按钮
    onSubmit() {
      this.getOrderList()
    },
    // 编辑按钮
    handleEdit (row, isEdit) {
      if (isEdit) {
        // 路由传参方式一：通过push方法传对象，path + query, 可以类比get请求
        this.$router.push({
          path: '/order/detail',
          query: {
            id: row.id
          }
        })
      } else {
        this.dialogVisible = true
        this.current = row
      }
    },
    // 请求接口方法
      // 单一原则：一个函数/方法/接口只做一件事情，同样的如果只做一件事情的话应该是一个接口/函数/方法
    async getOrderList () {
      // 单独把时间处理一下
      const params = cloneDeep(this.searchForm) // 把对象拷贝一下
      params.date = params.date
        ? params.date.map((item) => {
          return dayjs(item).format('YYYY-MM-DD HH:mm:ss')
        })
        : []
      params.date = JSON.stringify(params.date)
      const { data, total } = await orderList({
        ...params,
        currentPage: this.currentPage,
        pageSize: this.pageSize
      })
      this.tableData = data
      this.total = total
    },
  }
}
</script>
<style lang="scss" scoped>
#order {
  box-sizing: border-box;
  padding: 20px;
  .search-form {
    box-sizing: border-box;
    padding: 20px;
    background-color: #fff;
  }
  .table-list {
    box-sizing: border-box;
    padding: 0 20px 0px 20px;
    background-color: #fff;
  }
  .pagination {
    box-sizing: border-box;
    padding: 0 20px 20px 20px;
    background-color: #fff;
  }
}
</style>