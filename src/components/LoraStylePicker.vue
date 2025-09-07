<template>
    <div class="lora-style-picker">
        <!-- 顶部 Tab 分类 -->

        <div class="tabs scrollable">
            <span v-for="(tab, index) in tabs" :key="index" :class="['tab', { active: currentTab == tab }]"
                @click="currentTab = tab">
                {{ tab }}
            </span>
        </div>

        <!-- 卡片展示区域 -->
        <div class="grid">
            <div class="card" v-for="(item, index) in filteredItems" :key="index"
                :class="{ selected: selectedItem === item }" @click="selectItem(item)">
                <img :src="item.image" :alt="item.title" class="card-image" draggable="false" />
                <div class="card-title">{{ item.title }}</div>
            </div>
        </div>
    </div>
</template>
<script setup>
import { ref, computed, onMounted, onUnmounted, onUpdated } from "vue";
import { ElMessage, ElMessageBox } from 'element-plus'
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
const emit = defineEmits(['cardClick']);
const extendedTabs = ref([...props.tabs]);
const currentTab = ref('全部');;
const selectedItem = ref(null);
const firstSelect = ref(false)
const optimize = ref(false)
const keyword_value = ref({
    recommend_keyword: '',
    value: ''
})
onMounted(() => {
    if (props.tabs.length > 0) {
        currentTab.value = props.tabs[0];
        console.log(currentTab.value);
    }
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
onUpdated(() => {
})
// 根据选中的 Tab 筛选卡片
const filteredItems = computed(() =>
    currentTab.value === '' ? null: props.items.filter((item) => item.category === currentTab.value)
);

const selectItem = (item) => {
    if (selectedItem.value === item) {
        selectedItem.value = null;
        keyword_value.value.recommend_keyword = null
        keyword_value.value.value = null
        emit('cardClick', keyword_value.value);
        ElMessage({ message: '已取消选中', type: 'info' }); // 添加取消选中的提示
    } else {
        if (item.recommend_keyword) {
            ElMessageBox.confirm(
                '是否需要为该内容自动优化关键词？',
                {
                    confirmButtonText: '好的',
                    cancelButtonText: '取消',
                }
            )
                .then(() => {
                    firstSelect.value = true;
                    optimize.value = true;
                    keyword_value.value.recommend_keyword = item.recommend_keyword
                    // console.log(keyword_value.value);
                    emit('cardClick', keyword_value.value)
                })
                .catch(() => {
                    keyword_value.value.recommend_keyword = null
                    // console.log(keyword_value.value);
                    emit('cardClick', keyword_value.value)
                });
        }
        selectedItem.value = item;
        keyword_value.value.value = item.value;
        emit('cardClick', keyword_value.value);
    }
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

.tabs {
    display: flex;
    overflow-x: auto;
    overflow-y: hidden;
    margin-bottom: 15px;
    padding-bottom: 5px;
}

.tabs::-webkit-scrollbar {
    height: 4px;
}

.tabs::-webkit-scrollbar-track {
    background: transparent;
}

.tabs::-webkit-scrollbar-thumb {
    background: rgba(0, 0, 0, 0.3);
    border-radius: 10px;
}

.tabs::-webkit-scrollbar-thumb:hover {
    background: rgba(0, 0, 0, 0.5);
}

.tabs::-webkit-scrollbar-button {
    display: none;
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
    grid-template-columns: repeat(3, 1fr);
    /* 固定 3 列 */
    gap: 15px;
}

.card {
    position: relative;
    border-radius: 10px;
    overflow: hidden;
    cursor: pointer;
    transition: transform 0.3s ease, border-color 0.3s ease;
    background: #333;
    aspect-ratio: 1 / 1;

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

.card-title {
    position: absolute;
    bottom: -8px;
    left: 0;
    width: 100%;
    padding: 5px;
    text-align: center;
    font-size: 11px;
    background-color: rgba(0, 0, 0, 0.5);
    color: white;
    z-index: 1;
}

.tabs {
    display: flex;
    overflow-x: auto;
    scroll-behavior: smooth;
    -webkit-overflow-scrolling: touch;
}
</style>