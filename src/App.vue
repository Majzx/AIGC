<script setup>
import { ref, reactive } from 'vue';
import BackgroundDisplay from '@/components/BackgroundDisplay.vue';
import Header from './components/Header.vue';
import Loader from './components/Loader.vue';
import Sidebar from './components/Sidebar.vue';
import ModelParams from './components/ModelParams.vue';
import GalleryView from './components/GalleryView.vue';
import Details from './components/Details.vue';
import { loader } from './assets/js/loader';

const sharedData = reactive({
    asleep: (s) => new Promise(resolve => setTimeout(resolve, s * 1000)),
    loader: loader


});
const currentView = ref("aigcDraw"); // 默认显示“AI绘画”页面
const workType = ref(localStorage.getItem('WorkType') || 'aigcDraw')
const updateWorkType = (type) => {
    workType.value = type;
    localStorage.setItem('WorkType', type);
};
const start = ref(false)
const startClick = (payload) => {
    if (payload.status === 'painting') {
        start.value = { status: 'painting' };
    } else if (payload.status === 'done') {
        start.value = { status: 'done', imageUrl: payload.imageUrl };
    } else if (payload.status === 'error') {
        start.value = { status: 'error' };
    }
    // console.log('绘图状态:', start.value);
};

</script>
<template>
    <div id="app">
        <!-- 加载器 -->
        <Loader />
        <!-- 顶部导航栏 -->
        <Header v-bind="sharedData" @updateWorkType="updateWorkType" />
        <!-- 主内容布局 -->
        <div class="container-fluid h-100">
            <div class="row height-except-nav">
                <!-- 侧边栏 -->
                <Sidebar class="col-2 col-lg-1 h-100" v-bind="sharedData" @updateWorkType="updateWorkType"
                    v-show="workType === 'aigcDraw' || workType === 'myWorks'" />
                <!-- 参数面板 -->
                <ModelParams class="col-10 col-lg-3 modelwidth rounded h-100" v-bind="sharedData"
                    v-show="workType === 'aigcDraw'" @startClick="startClick" />
                <!-- 背景显示区 -->
                <BackgroundDisplay class="col-12 col-lg-8 h-100" v-show="workType === 'aigcDraw'"
                    @updateWorkType="updateWorkType" :start="start" />
                <!-- 我的作品 -->
                <GalleryView v-bind="sharedData" class="col-11 h-100" v-show="workType === 'myWorks'"></GalleryView>
                <Details @updateWorkType="updateWorkType" v-show="workType === 'Details'"></Details>
            </div>
        </div>
    </div>
</template>
<style>
/* 重置默认样式 */
#app {
    -webkit-user-select: none;
    user-select: none;
}

ul,
li {
    margin: 0;
    padding: 0;
    list-style: none;
}

.container-fluid {
    height: auto;
    /* overflow: hidden; */
}

/* 实用工具类 */
.clickable {
    cursor: pointer;
}

.unselectable {
    user-select: none;
    -webkit-user-select: none;
    -moz-user-select: none;
    -ms-user-select: none;
}

/* 布局相关 */
.height-except-nav {
    height: calc(100vh - 80px);
    /* 80px 是导航栏高度 */
}

/* 配色定义（可抽取到单独文件中） */
:root {
    --primary: #0d6efd;
    --secondary: #6c757d;
    --success: #198754;
    --danger: #dc3545;
    --warning: #ffc107;
    --info: #0dcaf0;
    --light: #f8f9fa;
    --dark: #212529;
}
</style>