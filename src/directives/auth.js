import Vue from 'vue'

const authList = ['super']

Vue.directive('auth', {
  inserted: (el, binding) => {
    const value = binding.value
    if (!authList.some((v) => value.includes(v))) {
      el.parentNode.removeChild(el)
    }
  }
})