// components/MyButton.vue
<template>
  <div>
    <button 
      @click="clickBtn" 
      :style="{ backgroundColor: bColor, color: fColor }" 
      class="btn"
      :loading="loading"
      :disabled="loading"
    >
      <slot></slot>
    </button>
  </div>
</template>

<script>
export default {
  props: {
    type: {
      type: String,
      default: 'default'
    },
    // 添加loading属性用于防抖节流
    loading: {
      type: Boolean,
      default: false
    }
  },
  methods: {
    clickBtn() {
      // 只有在非loading状态下才触发点击事件
      if (!this.loading) {
        this.$emit('click', '子组件传到父组件的参数')
      }
    }
  },
  data() {
    return {
      bColor: '',
      fColor: ''
    }
  },
  created() {
    if (this.type === 'primary') {
      this.bColor = '#409eff'
      this.fColor = '#FFF'
    } else if (this.type === 'danger') {
      this.bColor = '#f56c6c'
      this.fColor = '#FFF'
    } else if (this.type === 'info') {
      this.bColor = '#909399'
      this.fColor = '#FFF'
    } else {
      this.bColor = '#FFF'
      this.fColor = '#999'
    }
  }
}
</script>

<style lang="scss" scoped>
.btn {
  border: none;
  margin-top: 20px;
  // 添加loading状态样式
  &[disabled] {
    opacity: 0.6;
    cursor: not-allowed;
  }
}
</style>