<script setup>
import Header from './components/Header.vue'
import Loader from './components/Loader.vue'
import Sidebar from './components/Sidebar.vue';
import ModelParams from './components/ModelParams.vue';
import { onMounted, reactive } from 'vue'
import { loader } from './assets/js/loader';

// 创建一个响应式变量来传递数据给子组件
const data = {
    asleep: (s) => new Promise(resolve => setTimeout(resolve, s * 1000)),
    loader: loader
}
</script>



<template>
    <Loader></Loader>
    <Header v-bind="data"></Header>
    <!-- 
    container-fluid 这个是一个很神奇的 div， 
    如果有时候子元素莫名其妙有 padding 啥的，
    可以试着为父元素加一个 container-fluid 
     -->
    <div class="container-fluid">
        <div class="row height-except-nav">
            <Sidebar class="col-2 col-lg-1 h-100" v-bind="data"></Sidebar>
            <ModelParams class="col-10 col-lg-3 rounded h-100" v-bind="data"></ModelParams>
        </div>
    </div>
</template>

<style>

/* 重置所有元素的样式 */
ul, li {
  all: unset;
}

.clickable {
    cursor: pointer;
}

.cursor-pointer {
    cursor: pointer;
}

.unselectable {
    user-select: none;
    /* 禁止选择文本 */
    -webkit-user-select: none;
    /* 对于 Safari */
    -moz-user-select: none;
    /* 对于 Firefox */
    -ms-user-select: none;
    /* 对于 Internet Explorer/Edge */
}
</style>

<style scoped>
/* 
    Primary: #0d6efd
    Secondary: #6c757d
    Success: #198754
    Danger: #dc3545
    Warning: #ffc107
    Info: #0dcaf0
    Light: #f8f9fa
    Dark: #212529
*/
.height-except-nav {
    /* 80px 是 navbar 的高度 */
    height: calc(100vh - 80px);
}
</style>