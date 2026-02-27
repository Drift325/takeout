// src/views/total/GoodS.vue
<template>
  <div id="goods-statistics">
    <my-card>
      <template #title>
        <span>商品统计</span>
      </template>
      <template #content>
        <div class="chart-container">
          <div ref="chart" class="chart"></div>
        </div>
        
        <!-- 数据表格 -->
        <el-table :data="tableData" style="width: 100%; margin-top: 20px;">
          <el-table-column prop="name" label="商品类别" width="180"></el-table-column>
          <el-table-column prop="sales" label="销售量" width="180"></el-table-column>
          <el-table-column prop="revenue" label="销售额"></el-table-column>
        </el-table>
      </template>
    </my-card>
  </div>
</template>

<script>
import MyCard from '@/components/MyCard.vue'
import * as echarts from 'echarts'
import { getGoodsStatistics } from '../../api/total'

export default {
  name: 'GoodS',
  components: {
    MyCard
  },
  data() {
    return {
      chart: null,
      tableData: [],
      chartData: []
    }
  },
  async mounted() {
    await this.fetchData()
    this.initChart()
  },
  beforeDestroy() {
    if (this.chart) {
      this.chart.dispose()
    }
  },
  methods: {
    async fetchData() {
  try {
    console.log('开始获取商品统计数据...')
    // 获取商品统计数据
    const res = await getGoodsStatistics()
    console.log('商品统计数据响应:', res)
    
    // 检查响应是否成功 - 更宽松的判断条件
    if (res && res.code === 0 && res.data) {
      // 处理图表数据
      this.chartData = res.data.map(item => ({
        value: item.sales,
        name: item.name
      }))
      
      // 处理表格数据，确保有revenue字段
      this.tableData = res.data.map(item => ({
        name: item.name,
        sales: item.sales,
        revenue: item.revenue || `¥${(item.sales * 500).toLocaleString()}`
      }))
      
      this.$message.success('数据加载成功')
    } else {
      // API返回错误，显示模拟数据
      this.showMockData()
      this.$message.warning(res.msg || 'API数据不可用，使用演示数据')
    }
  } catch (error) {
    console.error('获取数据失败:', error)
    // API调用失败，显示模拟数据
    this.showMockData()
    this.$message.warning('API调用失败，使用演示数据')
  }
},
    
    showMockData() {
      const mockData = [
        { name: '手机', sales: 1048, revenue: '¥524,000' },
        { name: '电脑', sales: 735, revenue: '¥735,000' },
        { name: '平板', sales: 580, revenue: '¥290,000' },
        { name: '耳机', sales: 484, revenue: '¥96,800' },
        { name: '配件', sales: 300, revenue: '¥60,000' }
      ];
      
      // 处理图表数据
      this.chartData = mockData.map(item => ({
        value: item.sales,
        name: item.name
      }))
      
      // 处理表格数据
      this.tableData = mockData
    },
    
    initChart() {
      this.chart = echarts.init(this.$refs.chart)
      
      const option = {
        title: {
          text: '商品销售统计',
          subtext: '各类商品销售情况',
          left: 'center'
        },
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        legend: {
          orient: 'vertical',
          left: 'left'
        },
        series: [
          {
            name: '销量',
            type: 'pie',
            radius: '50%',
            data: this.chartData,
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            }
          }
        ]
      }
      
      this.chart.setOption(option)
      
      // 监听窗口大小变化，自适应图表
      window.addEventListener('resize', this.resizeChart)
    },
    
    resizeChart() {
      if (this.chart) {
        this.chart.resize()
      }
    }
  },
  
  watch: {
    chartData: {
      handler() {
        if (this.chart) {
          this.chart.setOption({
            series: [{
              data: this.chartData
            }]
          })
        }
      },
      deep: true
    }
  }
}
</script>

<style lang="scss" scoped>
#goods-statistics {
  padding: 20px;
  box-sizing: border-box;
}

.chart-container {
  width: 100%;
  height: 500px;
}

.chart {
  width: 100%;
  height: 100%;
}
</style>