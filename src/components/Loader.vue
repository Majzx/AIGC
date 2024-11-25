<template>
    <!-- transition 是 Vue 内置的组件，在这里我们使用了 fade 类名，它会在元素插入和删除时自动应用淡入淡出的效果。 -->
    <transition name="fade">
        <div v-if="showLoader" class="loader-wrapper">
            <span class="loader"><span class="loader-inner"></span></span>
        </div>
    </transition>
</template>

<script setup>
import { showLoader } from '../assets/js/loader';

// 把数据暴露给父组件
// const emits = defineEmits(['emits-showLoader']);
// emits('emits-showLoader', showLoader);

</script>

<style scoped>
.loader-wrapper {
    width: 100%;
    height: 100%;
    position: absolute;
    top: 0;
    left: 0;
    background-color: #242f3f;
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 9999;
}

.loader {
    display: inline-block;
    width: 30px;
    height: 30px;
    position: relative;
    border: 4px solid #fff;
    animation: loader 2s infinite ease;
}

.loader-inner {
    vertical-align: top;
    display: inline-block;
    width: 100%;
    background-color: #fff;
    animation: loader-inner 2s infinite ease-in;
}

@keyframes loader {
    0% {
        transform: rotate(0deg);
    }

    25% {
        transform: rotate(180deg);
    }

    50% {
        transform: rotate(180deg);
    }

    75% {
        transform: rotate(360deg);
    }

    100% {
        transform: rotate(360deg);
    }
}

@keyframes loader-inner {
    0% {
        height: 0%;
    }

    25% {
        height: 0%;
    }

    50% {
        height: 100%;
    }

    75% {
        height: 100%;
    }

    100% {
        height: 0%;
    }
}

/* 定义淡入淡出效果的类 */
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.5s;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}
</style>