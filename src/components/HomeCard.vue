<template>
  <div class="grid-content bg-white" :style="{ background: item.bgColor }">
    <i class="left iconfont" :class="item.icon" :style="{ color: item.color }"></i>
    <div class="right">
      <p class="title">{{ item.title }}</p>
      <p class="num">{{ item.count }}</p>
    </div>
  </div>
</template>

<script>
export default {
  // props: ['item'], // 数组的写法，不推荐使用，但是工作中会看到
  props: {
    item: {
      type: Object,
      default: () => ({})
    }
  }
}
</script>

<style lang="scss" scoped>
.bg-purple-dark {
  background: #99a9bf;
}
.bg-white {
  background: #fff;
}
.bg-purple-light {
  background: #e5e9f2;
}
.grid-content {
  border-radius: 4px;
  min-height: 80px;
  display: flex;
  justify-content: space-around;
  align-items: center;
  border: 1px solid #ccc;
  box-shadow: 2px 2px 5px #CCC;
  .left {
    font-size: 80px;
    color: #00f;
  }
  .right {
    color: #666;
    font-weight: 700;
  }
}
.row-bg {
  padding: 10px 0;
  background-color: #f9fafc;
}
</style>