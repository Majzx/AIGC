<template>
    <div class="item-card" @mouseover="hover = true" @mouseleave="hover = false">
        <div class="item-box">
            <div class="item-card-img">
                <img :src="item.image" alt="图片" />
                <div v-if="hover" class="text-copy" @click="copyTitle">
                    复制提示词
                </div>
            </div>
            <div class="item-card-title">
                {{ item.title }}
            </div>
        </div>
        <div v-if="hover" class="item-card-btn">
            <div class="work-btn" @click="downloadItem">
                下载
            </div>
            <div class="work-btn" @click="viewItem">
                查看
            </div>
            <div class="work-btn" @click="emitDelete">
                删除
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue';

const props = defineProps({
    item: {
        type: Object,
        required: true,
    },
});

const emit = defineEmits(['delete']);
const hover = ref(false);

const copyTitle = () => {
    navigator.clipboard
        .writeText(props.item.title)
        .then(() => alert('复制成功！'))
        .catch(() => alert('复制失败！'));
};

const downloadItem = () => {
    const link = document.createElement('a');
    link.href = props.item.image;
    link.download = `${props.item.title}.jpg`;
    link.click();
};

const viewItem = () => {
    alert(`查看图片：${props.item.image}`);
};

const emitDelete = () => {
    emit('delete', props.item.id);
};
</script>

<style scoped>
.item-card {
    position: relative;
    background-color: #444;
    width: 150px;
    height: 200px;
    margin: 10px;
    border-radius: 8px;
    overflow: hidden;
    cursor: pointer;
    transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.item-card:hover {
    transform: scale(1.05);
    box-shadow: 0 8px 15px rgba(0, 0, 0, 0.3);
    z-index: 10;
}

.item-card-img img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 8px;
}

.item-card-title {
    position: absolute;
    bottom: 10px;
    left: 10px;
    color: #fff;
    font-size: 14px;
    font-weight: bold;
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.7);
}

.item-card-btn {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    background: rgba(0, 0, 0, 0.7);
    opacity: 0;
    visibility: hidden;
    transition: opacity 0.3s ease, visibility 0.3s ease;
}

.item-card:hover .item-card-btn {
    opacity: 1;
    visibility: visible;
}

.work-btn {
    background: #6c63ff;
    color: #fff;
    border: none;
    border-radius: 4px;
    padding: 8px 15px;
    margin: 5px;
    cursor: pointer;
    font-size: 14px;
    transition: background-color 0.3s ease, transform 0.2s ease;
}

.work-btn:hover {
    background-color: #ff7e5f;
    transform: scale(1.1);
}

.text-copy {
    position: absolute;
    bottom: 10px;
    right: 10px;
    background: linear-gradient(135deg, #372492 0%, #8e237e 76%, #883619 100%);
    color: #fff;
    font-size: 12px;
    padding: 5px 10px;
    border-radius: 4px;
    cursor: pointer;
    transition: background 0.3s ease, transform 0.2s ease;
}

.text-copy:hover {
    background: linear-gradient(90deg, #714aff 0%, #b620e0 52%, #ff601c 100%);
    transform: scale(1.1);
}
</style>