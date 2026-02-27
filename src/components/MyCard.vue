<template>
  <el-card class="box-card">
    <div slot="header" class="clearfix">
      <slot name="title"></slot>
    </div>
    <slot name="content"></slot>
  </el-card>
</template>

<script>
export default {
  name: 'MyCard'
}
</script>