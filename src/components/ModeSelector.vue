<template>
    <div class="mode-selector">
        <!-- 按钮组 -->
        <div v-for="(mode, index) in modes" :key="index" class="mode-button-container">
            <!-- 按钮 -->
            <button :class="['mode-button', { active: selectedMode === mode.id }]" @click="handleClick(mode)">
                {{ mode.label }}
            </button>

            <!-- VIP 标记 -->
            <div v-if="mode.vip" class="vip-badge">
                VIP
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, defineProps, onMounted, watch,onBeforeUpdate, computed } from "vue";
import { ElMessage } from 'element-plus'
import { useAuthStore } from "../stores/auth";
// 接收父组件传递的 props
const authStore = useAuthStore();
const props = defineProps({
    modes: {
        type: Array,
        required: true,
        default: () => [
            { id: "false", label: "标清", vip: false },
            { id: "true", label: "高清", vip: true },
        ],
    },
    initialMode: {
        type: String,
        required: false,
        default: "false",
    },
});
// 定义 emit 用于传递事件给父组件
const emit = defineEmits(["modeChange"]);
// 当前选中的模式
const selectedMode = ref(props.initialMode);
watch( () => authStore.place,(newVal)=>{
    if(newVal=='Img'){
    selectedMode.value='single'
    }
})
onMounted(() => {
    selectedMode
})
// 点击按钮时触发事件
const handleClick = (mode) => {
    const vip = authStore.isVip; // 判断是否是 VIP 用户
    const place= authStore.place
    if(mode.id === 'multi' && place=='Img'){
        ElMessage({
            message: "图生图模式，暂未开放此功能",
            type: "warning",
        });
        return; // 直接退出，禁止切换到高清模式
    }
    if (mode.id === 'multi' && !vip) {
        // 如果是高清模式且用户不是 VIP，提示用户
        ElMessage({
            message: "高清图片模式仅限 VIP 用户使用，请升级 VIP 后再试。",
            type: "warning",
        });
        return; // 直接退出，禁止切换到高清模式
    }

    localStorage.setItem('selectType', mode.id)
    // 设置选中的模式
    selectedMode.value = mode.id;
    emit("modeChange", mode.id); // 通知父组件当前选中的模式
};

</script>

<style scoped>
.mode-selector {
    margin: 0 auto;
    margin-top: 10px;
    display: flex;
    gap: 8px;
    justify-content: space-between;
    align-items: center;
    width: 93%;
}

.mode-button-container {
    display: flex;
    justify-content: center;
    align-items: center;
    position: relative;
    flex-grow: 1;
}

.mode-button {
    padding: 8px 0;
    width: 100%;
    font-size: 14px;
    font-weight: bold;
    color: #fff;
    background-color: #333;
    border: 2px solid transparent;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.3s ease;
}

.mode-button.active {
    background-color: #ffc107;
    border-color: #ffc107;
}

.mode-button:not(.active):hover {
    background-color: #555;
}

.vip-badge {
    position: absolute;
    top: -10px;
    right: -10px;
    font-size: 10px;
    font-weight: bold;
    color: #ffc107;
    background-color: rgba(0, 0, 0, 0.8);
    padding: 2px 4px;
    border-radius: 4px;
}
</style>
