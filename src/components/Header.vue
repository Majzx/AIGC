<template>
    <!-- 
    navbar: 导航栏
    navbar-expend-lg：指定导航栏在大屏幕设备（即屏幕宽度大于992px，也就是 lg 断点）上展开。在小屏幕设备上，导航栏会折叠
    -->
    <nav class="navbar navbar-expand-lg">
        <!-- navbar-brand: 用于高亮显示品牌名称或导航栏的主页链接 -->
        <a class="navbar-brand ms-1 ms-lg-3" href="#">
            <img id="logo" src='/src/assets/images/page_unit/logo.png' alt="logo">
        </a>
        <!-- 
        navbar-toggler: 导航栏的切换按钮
        data-bs-toggle="collapse": 告诉 Bootstrap，点击这个按钮时应该触发一个折叠动作
        data-bs-target="#navbarSupportedContent": 指定按钮点击时目标折叠元素的选择器
        -->
        <button class="navbar-toggler me-3" type="button" data-bs-toggle="collapse"
            data-bs-target="#navbarSupportedContent">
            <!-- navbar-toggler-icon: 汉堡包按钮图标 -->
            <span class="navbar-toggler-icon"></span>
        </button>

        <!-- 
        collapse：表明这是一个可折叠的容器，在小屏幕上会折叠。
        navbar-collapse：表示这是导航栏的折叠内容。 
        -->
        <div class="collapse navbar-collapse ms-lg-4" id="navbarSupportedContent">
            <!-- navbar-nav：用于创建水平的导航列表。 -->
            <ul class="navbar-nav me-auto">
                <!-- nav-item：用于导航项。 -->
                <li class="nav-item mt-2 mt-lg-0 ms-5 ms-lg-3 unselectable">
                    <a id="gallery" class="nav-link fw-bold fs-5" href="#">作品画廊</a>
                </li>

                <li class="nav-item ms-5 ms-lg-3 unselectable">
                    <a id="operation-manual" class="nav-link fw-bold fs-5" href="#">操作指南</a>
                </li>

                <li class="nav-item ms-5 ms-lg-3 unselectable">
                    <a id="more-product" class="nav-link fw-bold fs-5" href="#">更多产品</a>
                </li>
            </ul>

            <ul class="navbar-nav ms-auto">

                <!-- 设置了 d-flex，display: none 不会生效 -->
                <li id="left-coin"
                    class="nav-item d-none d-lg-flex align-items-center me-4 fs-5 clickable unselectable">
                    <span>剩余金币&nbsp;</span>
                    <img src="/src/assets/images/page_unit/coin.png" alt="coin">
                    <span>:&nbsp{{ coins }}</span>
                </li>

                <li class="nav-item d-none d-lg-block me-4 my-auto">
                    <button id="buy-meal" class="btn btn-md btn-warning" type="button" @click="buyMeal">购买套餐</button>
                </li>

                <li class="nav-item d-none d-lg-block me-5">
                    <a id="head" href="#">
                        <img src="/src/assets/images/head.jpg" alt="头像" class="rounded-circle">
                    </a>
                </li>

                <li class="nav-item d-lg-none ms-5">
                    <a id="buy-meal-" class="nav-link fw-bold fs-5" href="#" @click="buyMeal">购买套餐</a>
                </li>

                <li class="nav-item d-lg-none ms-5 mb-2">
                    <a id="head-" class="nav-link fw-bold fs-5" href="#">个人</a>
                </li>

            </ul>

        </div>

    </nav>
</template>


<script setup>
import { ref } from 'vue'

// 接收父组件传递的数据
const props = defineProps({
    'asleep': Function,
    'loader': Object    
})

// 剩余金币
const coins = ref(0)

// 点击购买套餐
const buyMeal = async () => {
    props.loader.fadeIn()
    await props.asleep(1)
    coins.value++
    props.loader.fadeOut()
}
</script>

<style scoped>
@media (max-width: 991.98px) {

    #navbarSupportedContent {
        background-color: #6c757d;
    }
}

nav {
    height: 80px;
    background: #444;
}

#logo {
    height: 60px;
}

#head img {
    height: 45px;
}

#left-coin img {
    width: 35px;
}

#left-coin:hover span {
    color: orangered
}

#operation-manual,
#more-product,
#gallery,
#buy-meal-,
#head-,
#left-coin span {
    color: #fff
}

#operation-manual:hover,
#more-product:hover,
#gallery:hover,
#buy-meal-:hover,
#head-:hover {
    color: #ffc107
}
</style>