<template>
    <div class="lora-style-picker">
        <!-- 顶部 Tab 分类 -->
        <div class="tabs scrollable">
            <span v-for="(tab, index) in tabs" :key="index" :class="['tab', { active: currentTab === tab }]"
                @click="currentTab = tab">
                {{ tab }}
            </span>
        </div>

        <!-- 卡片展示区域 -->
        <div class="grid">
            <div class="card" v-for="(item, index) in filteredItems" :key="index"
                :class="{ selected: selectedItem === item }" @click="selectItem(item)">
                <img :src="item.image" :alt="item.title" class="card-image" />
                <div class="card-title">{{ item.title }}</div>
            </div>
        </div>
    </div>
</template>
<script setup>
import { ref, computed } from "vue";
import { onMounted, onUnmounted } from "vue";



// 定义组件接收的 props
const props = defineProps({
    tabs: {
        type: Array,
        required: true,
    },
    items: {
        type: Array,
        required: true,
    },
});

// 当前选中的 Tab
const currentTab = ref(props.tabs[0]);

// 当前选中的卡片
const selectedItem = ref(null);

onMounted(() => {
    const tabsElement = document.querySelector('.tabs');
    if (tabsElement) {
        tabsElement.addEventListener('wheel', onTabWheel);
    }
});

onUnmounted(() => {
    const tabsElement = document.querySelector('.tabs');
    if (tabsElement) {
        tabsElement.removeEventListener('wheel', onTabWheel);
    }
});
// 根据选中的 Tab 筛选卡片
const filteredItems = computed(() =>
    props.items.filter(
        (item) => currentTab.value === "推荐" || item.category === currentTab.value
    )
);

// 选择某个卡片
const selectItem = (item) => {
    selectedItem.value = item;
    // 可以通过 emit 传递事件
    // $emit('cardClick', item);
};

// 鼠标滚轮横向滚动
const onTabWheel = (event) => {
    const tabsElement = document.querySelector('.tabs');
    if (tabsElement) {
        event.preventDefault();
        tabsElement.scrollLeft += event.deltaY;
    }
};

</script>
<style scoped>
.lora-style-picker {
    padding: 10px;
    border-radius: 10px;
    font-family: Arial, sans-serif;
}

/* Tabs 样式 */
.tabs {
    display: flex;
    overflow-x: auto;
    overflow-y: hidden;
    margin-bottom: 15px;
    padding-bottom: 5px;
}

.tabs::-webkit-scrollbar {
    height: 6px;
    /* 滚动条高度 */
}

.tabs::-webkit-scrollbar-track {
    background: transparent;
    /* 滚动条轨道背景（透明） */
}

.tabs::-webkit-scrollbar-thumb {
    background: rgba(0, 0, 0, 0.3);
    /* 滑块背景，透明灰色 */
    border-radius: 10px;
    /* 圆角滑块 */
}

.tabs::-webkit-scrollbar-thumb:hover {
    background: rgba(0, 0, 0, 0.5);
}

.tabs::-webkit-scrollbar-button {
    display: none;
    /* 隐藏滚动条两端的按钮箭头 */
}

.tab {
    padding: 0px 10px;
    border-radius: 5px;
    color: white;
    cursor: pointer;
    white-space: nowrap;
    transition: color 0.3s ease;
}

.tab.active {
    color: rgb(255, 193, 7);
}

.grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
    gap: 15px;
}

.card {
    position: relative;
    border-radius: 10px;
    overflow: hidden;
    cursor: pointer;
    transition: transform 0.3s ease, border-color 0.3s ease;
}

.card.selected {
    border: 2px solid rgb(255, 193, 7);
}

.card:hover {
    transform: scale(1.05);
}

.card-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
}

/* 标题蒙版 */
.card-title {
    position: absolute;
    bottom: -8px;
    left: 0;
    width: 100%;
    padding: 5px;
    text-align: center;
    font-size: 14px;
    background-color: rgba(0, 0, 0, 0.5);
    color: white;
    z-index: 1;
}

/* 平滑滚动 */
.tabs {
    display: flex;
    overflow-x: auto;
    scroll-behavior: smooth;
    -webkit-overflow-scrolling: touch;
}
</style>