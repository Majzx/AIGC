<template>
    <div class="app-container">
        <div id="sidebar" style="position: relative; height: 100%;">
            <!-- AI作图 -->
            <div id="aigc-draw" class="text-center pt-2 pb-2 mt-2 rounded cursor-pointer unselectable"
                @click="handleClick('aigcDraw')">
                <img :src="aigcDrawSrc" alt="aigc draw" key="aigcDraw">
                <span :class="{ 'text-white': !isAigcDrawFocused, 'text-warning': isAigcDrawFocused }"
                    class="mt-1 d-block">AI作图</span>
            </div>

            <!-- 我的作品 -->
            <div id="my-works" class="text-center pt-2 pb-2 mt-2 rounded cursor-pointer unselectable"
                @click="handleClick('myWorks')">
                <img :src="myWorksSrc" alt="my works" key="myWorks">
                <span :class="{ 'text-white': !isMyWorksFocused, 'text-warning': isMyWorksFocused }"
                    class="mt-1 d-block">我的作品</span>
            </div>
            <div id="my-works" class="text-center pt-2 pb-2 mt-2 rounded cursor-pointer unselectable bug">
                <button class="aa" @click="open">访问异常点我</button>
            </div>
        </div>
    </div>
</template>



<script setup>
import { ref, computed, onMounted, onUpdated, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus'
import { useAuthStore } from '@/stores/auth';

// 接收父组件传递的数据
const props = defineProps({
    'asleep': Function,
    'loader': Object
});
const authStore = useAuthStore();
const emit = defineEmits(['updateWorkType']);
// 当前选中页面
const currentView = ref(localStorage.getItem('WorkType') || 'aigcDraw');
const isAigcDrawFocused = ref(false);
const isMyWorksFocused = ref(false);
const baseURL = import.meta.env.VITE_APP_BASE_URL + '/welcome';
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

onUpdated(() => {
    const savedType = localStorage.getItem('WorkType');
    if (savedType === 'myWorks') {
        isAigcDrawFocused.value = false;
        isMyWorksFocused.value = true;
    }
})
onMounted(() => {
    const savedType = localStorage.getItem('WorkType');
    if (savedType === 'aigcDraw') {
        isAigcDrawFocused.value = true;
        isMyWorksFocused.value = false;
        currentView.value = 'AigcDrawView';
    } else if (savedType === 'myWorks') {
        isAigcDrawFocused.value = false;
        isMyWorksFocused.value = true;
        currentView.value = 'MyWorksView';
    }
});

const handleClick = async (type) => {
    props.loader.fadeIn();
    await props.asleep(0.5);
    if (type === 'aigcDraw') {
        isAigcDrawFocused.value = true;
        isMyWorksFocused.value = false;
        currentView.value = 'AigcDrawView';
        localStorage.setItem('WorkType', 'aigcDraw')
        authStore.setWorkType('aigcDraw')
        emit('updateWorkType', type);
    } else if (type === 'myWorks') {
        if (localStorage.getItem('token')) {
            isMyWorksFocused.value = true;
            isAigcDrawFocused.value = false;
            currentView.value = 'MyWorksView';
            localStorage.setItem('WorkType', 'myWorks')
            authStore.setWorkType('myWorks')
            emit('updateWorkType', type);
        }
    }
    props.loader.fadeOut();
};
const open = (() => {
    ElMessageBox.confirm(
        '点击高级 -> 继续访问 -> 回到此页面',
        '提示',
        {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
        }
    )
        .then(() => {
            window.open(`${baseURL}`, "_target")
        })
        .catch(() => {
        })
})
</script>

<style scoped>
.app-container {
    overflow: hidden;
}

#sidebar {
    height: 100%;
}

#aigc-draw img,
#my-works img {
    width: 45px;
}

#aigc-draw,
#my-works {
    transition: all 0.5s;
    cursor: pointer;
}

#aigc-draw:hover,
#my-works:hover {
    background-color: black;
}

.aa {
    border: none;
    background-color: transparent;
    color: #ffc107;
    font-style: italic;
}

.bug {
    position: absolute;
    bottom: 10%;
}
</style>