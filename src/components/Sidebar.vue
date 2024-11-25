<template>
    <div id="sidebar">
        <!-- AI作图 -->
        <div id="aigc-draw" class="text-center pt-2 pb-2 mt-2 rounded cursor-pointer unselectable"
            @click="handleClick('aigcDraw')">
            <img :src="aigcDrawSrc" alt="aigc draw">
            <span :class="{ 'text-white': !isAigcDrawFocused, 'text-warning': isAigcDrawFocused }"
                class="mt-1 d-block">AI作图</span>
        </div>

        <!-- 我的作品 -->
        <div id="my-works" class="text-center pt-2 pb-2 mt-2 rounded cursor-pointer unselectable"
            @click="handleClick('myWorks')">
            <img :src="myWorksSrc" alt="my works">
            <span :class="{ 'text-white': !isMyWorksFocused, 'text-warning': isMyWorksFocused }"
                class="mt-1 d-block">我的作品</span>
        </div>
    </div>
</template>



<script setup>
import { ref, computed } from 'vue';


// 接收父组件传递的数据
const props = defineProps({
    'asleep': Function,
    'loader': Object
});

const isAigcDrawFocused = ref(true);
const isMyWorksFocused = ref(false);

const srcMap = {
    aigcDraw: {
        default: '/src/assets/images/page_unit/ai_draw.png',
        focus: '/src/assets/images/page_unit/ai_draw_focus.png'
    },
    myWorks: {
        default: '/src/assets/images/page_unit/my_works.png',
        focus: '/src/assets/images/page_unit/my_works_focus.png'
    }
};

const aigcDrawSrc = computed(() => isAigcDrawFocused.value ? srcMap.aigcDraw.focus : srcMap.aigcDraw.default);
const myWorksSrc = computed(() => isMyWorksFocused.value ? srcMap.myWorks.focus : srcMap.myWorks.default);

const handleClick = async (type) => {
    props.loader.fadeIn()
    await props.asleep(0.5)

    if (type === 'aigcDraw') {
        isAigcDrawFocused.value = true;
        isMyWorksFocused.value = false;
    } else if (type === 'myWorks') {
        isMyWorksFocused.value = true;
        isAigcDrawFocused.value = false;
    };

    props.loader.fadeOut()
};

</script>

<style scoped>
#sidebar {
    background: #444;
    /* overflow: hidden : 解决外边距的高度塌陷 */
    overflow: hidden;
    /* padding: 0; */
}

#aigc-draw img,
#my-works img {
    width: 45px;
}

#aigc-draw:hover,
#my-works:hover {
    background-color: black;
}
</style>