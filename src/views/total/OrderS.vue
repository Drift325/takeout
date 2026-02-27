<template>
  <div id="order">
    <!-- 查询表单 -->
    <el-form>
      <el-form-item label="时间范围">
        <el-date-picker
          v-model="date"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        >
        </el-date-picker>
        <el-button class="btn" @click="searchBtn" type="primary">查询</el-button>
      </el-form-item>
    </el-form>
    <!-- 为ECharts准备一个具备大小（宽高）的Dom -->
    <div id="main" style="width: 1000px; height: 400px"></div>
  </div>
</template>

<script>
import * as echarts from 'echarts'
import { orderTotal } from '../../api/total'
import dayjs from 'dayjs'
export default {
  data () {
    return {
      info: {
        dateArr: [],
        amountArr: []
      }, // 订单统计的数据
      date: ['2023-01-20 00:00:00', '2023-09-21 00:00:00'],
      myChart: null
    }
  },
  mounted () {
    this.initEcahrts()
    this.getInfo()
  },
  // 异步最优解决方案
  watch: {
    info: {
      handler () {
        this.initEcahrts()
      },
      deep: true
    }
  },
  methods: {
    // 查询
    searchBtn () {
      this.getInfo()
    },
    // 初始化echarts
    initEcahrts () {
      // 替代解决方案
      // setTimeout(() => {
      if (this.myChart) {
        this.myChart.dispose() // 如果echarts实例存在就先销毁掉再初始化
      }
      const chartDom = document.getElementById('main')
      this.myChart = echarts.init(chartDom)
      const option = {
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'cross',
            crossStyle: {
              color: '#999'
            }
          }
        },
        toolbox: {
          feature: {
            dataView: { show: true, readOnly: false },
            magicType: { show: true, type: ['line', 'bar'] },
            restore: { show: true },
            saveAsImage: { show: true }
          }
        },
        legend: {
          data: ['订单统计']
        },
        xAxis: [
          {
            type: 'category',
            data: this.info.dateArr, // 时间
            axisLabel: {
              rotate: -45 // 逆时针旋转45度
            },
            axisPointer: {
              type: 'shadow'
            }
          }
        ],
        yAxis: [
          {
            type: 'value',
            name: '个',
            min: 0,
            max: 150,
            interval: 30,
            axisLabel: {
              formatter: '{value}'
            }
          }
        ],
        series: [
          {
            name: '订单统计',
            type: 'line',
            data: this.info.amountArr
          }
        ]
      }
      option && this.myChart.setOption(option)
      // }, 5000)
    },
    // 获取接口数据方法
    async getInfo () {
      const date = JSON.stringify(this.date)
      const res = await orderTotal({ date })
      this.info.dateArr = res.data
        .sort((a, b) => new Date(a.orderTime).getTime() - new Date(b.orderTime).getTime())
        .map(item => dayjs(item.orderTime).format('YYYY-MM-DD'))
      this.info.amountArr = res.data.map(item => item.orderAmount)
    }
  }
}
</script>

<style lang="scss" scoped>
#order {
  box-sizing: border-box;
  padding: 20px;
  .btn {
    margin-left: 10px;
  }
}
</style>