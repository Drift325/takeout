<template>
  <div id="home">
    <el-row :gutter="20">
      <el-col
        v-for="item in arr"
        :key="item.title"
        :span="6"
        :xs="12"
        :sm="6"
        :md="6"
        :lg="6"
        :xl="6"
      >
        <home-card :item="item" />
      </el-col>
    </el-row>
    <!-- echarts -->
    <!-- 为ECharts准备一个具备大小（宽高）的Dom -->
    <div id="main" style="width: 1000px; height: 600px; margin-top: 20px"></div>
  </div>
</template>

<script>
import * as echarts from 'echarts'
import HomeCard from '@/components/HomeCard.vue'
import { totalData } from '@/api/total'
export default {
  components: {
    HomeCard
  },
  data () {
    return {
      arr: [
        {
          icon: 'icon-quanbudingdan',
          title: '总订单',
          count: '',
          color: '#40c9c6',
          bgColor: '#FFF'
        },
        {
          icon: 'icon-dangrixiaoshoue',
          title: '总销售额',
          count: '',
          color: '#36a3f7',
          bgColor: '#FFF'
        },
        {
          icon: 'icon-quanbudingdan',
          title: '今日订单数',
          count: '',
          color: '#f4516c',
          bgColor: '#FFF'
        },
        {
          icon: 'icon-dangrixiaoshoue',
          title: '今日销售额',
          count: '',
          color: '#34bfa3',
          bgColor: '#FFF'
        }
      ]
    }
  },
  // 异步问题最优解决方案
  // watch: {
  //   arr: {
  //     handler() {
  //       this.getTotalData()
  //     },
  //     deep: true
  //   }
  // },
  methods: {
    async getTotalData () {
      const res = await totalData()
      setTimeout(() => {
        this.arr[0].count = res.totalOrder
        this.arr[1].count = res.totalAmount
        this.arr[2].count = res.todayOrder
        this.arr[3].count = res.totayAmount

        const chartDom = document.getElementById('main')
        const myChart = echarts.init(chartDom)
        const option = {
          title: {
            text: '数据统计'
          },
          backgroundColor: 'white',
          tooltip: {
            trigger: 'axis',
            backgroundColor: 'rgba(1, 13, 19, 0.5)',
            borderWidth: 0,
            axisPointer: {
              // 坐标轴指示器，坐标轴触发有效
              type: 'shadow' // 默认为直线，可选为：'line' | 'shadow'
            },
            confine: true
          },
          grid: {
            top: '25%',
            left: '5%',
            right: '5%',
            bottom: '8%',
            containLabel: true
          },
          legend: {
            data: ['订单', '销售额'],
            left: 'center',
            top: 30,
            itemWidth: 15,
            itemHeight: 10,
            itemGap: 15,
            borderRadius: 4
          },
          xAxis: {
            type: 'category',
            data: res.xData,
            axisLine: {
              show: false,
              lineStyle: {
                color: '#ECECEC'
              }
            },
            axisTick: {
              show: false
            },
            axisLabel: {
              show: true
            }
          },

          yAxis: {
            nameTextStyle: {
              color: '#000',
              fontFamily: 'Alibaba PuHuiTi',
              fontSize: 14,
              fontWeight: 600,
              padding: [10, 0, 0, -30]
            },
            type: 'value',
            axisLine: {
              show: false,
              lineStyle: {
                color: '#666666'
              }
            },
            splitLine: {
              show: true,
              lineStyle: {
                color: '#ECECEC'
              }
            }
          },
          series: [
            {
              name: '订单',
              type: 'bar',
              barWidth: '25',
              data: res.orderData
            },
            {
              name: '销售额',
              type: 'bar',
              barWidth: '25',
              data: res.amountData
            }
          ]
        }
        option && myChart.setOption(option)
      }, 500)
    }
  },
  mounted () {
    this.getTotalData()
  }
}
</script>

<style lang="scss" scoped>
#home {
  box-sizing: border-box;
  padding: 20px;
}
</style>