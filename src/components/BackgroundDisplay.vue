<template>
    <div class="gif-background">
        <div class="content" v-show="isGenerating === 'static'">
            <div class="imgtitle">
                <img src="/src/assets/images/static.gif" alt="AI生成尝试" class="animated-gif">
                <h1 class="title">快来试试 <br> AI 生成壁纸吧！</h1>
            </div>
            <p class="subtitle">AI作图步骤：填写描述语句 → 生成高清壁纸 → 保存</p>
        </div>
        <div class="content-pating" v-show="isGenerating === 'painting'">
            <div class="imgtitle-pating">
                <img src="/src/assets/images/loading.gif" alt="AI生成尝试" class="animated-gif">
                <br>
                <h1 class="title-pating">图片正常生成中，关闭当前页面不影响生成进度</h1>
                <p class="subtitle-pating">稍后可至 <strong class="strong-text" @click="goTo">我的作品</strong> 页面查看作图结果</p>
                <el-progress :percentage="progress" :show-text="false">
                </el-progress>
            </div>
        </div>
        <div class="content-show" v-show="isGenerating === 'done'">
            <div class="show-img">
                <el-image style="width: 100%;height: 100%;" :src="contentUrl" :zoom-rate="1.2" :max-scale="7"
                    :min-scale="0.2" :preview-src-list="srcList" :initial-index="4" fit="" hide-on-click-modal/>
                <div class="item-card-btn">
                    <div class="work-btn" @click="downloadClick">
                        <img src="/src/assets/images/xiazai.png" alt="下载" />
                    </div>
                </div>
                
            </div>
        </div>

    </div>

</template>

<script setup>
import { ref, watch } from 'vue';
const isGenerating = ref('static');
const progress = ref(0);
const emit = defineEmits(['updateWorkType']);
const props = defineProps({
    start: {
        default: null
    }
})
const contentUrl = ref('/src/assets/images/test3.jpg')
const srcList = ['/src/assets/images/test3.jpg']
const goTo = () => {
    isGenerating.value = false
    localStorage.setItem('WorkType', 'myWorks')
    emit('updateWorkType', 'myWorks');
}
watch(
    () => props.start,
    (newValue) => {
        if (newValue?.status === 'painting') {
            progress.value = 0
            setTimeout(() => {
                isGenerating.value = 'painting';
                startProgress();
            }, 300); // 延迟切换到 "painting" 状态
        } else if (newValue?.status === 'done') {
            setTimeout(() => {
                isGenerating.value = 'done';
                progress.value = 0
                contentUrl.value = newValue.imageUrl; // 更新图片 URL
                srcList[0] = newValue.imageUrl;
            }, 100); // 延迟切换到 "done" 状态
        } else if (newValue?.status === 'error') {
            setTimeout(() => {
                isGenerating.value = 'static';
            }, 300); // 延迟切换到 "static" 状态
        }
    }
);

const startProgress = () => {
    const interval = setInterval(() => {
        if (progress.value < 90) {
            progress.value += Math.random() * 2 + 3;
            if (progress.value > 90) progress.value = 96;
        } else {
            clearInterval(interval);
        }
    }, 300);
};

const downloadBlob = (blob, fileName) => {
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    anchor.style.display = "none";

    document.body.appendChild(anchor);
    anchor.click();

    window.URL.revokeObjectURL(url);
    document.body.removeChild(anchor);
};

const downloadClick = async () => {
    const url = contentUrl.value;
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const blob = await response.blob();
        downloadBlob(blob, "download.png");
    } catch (error) {
        console.error("下载失败:", error);
    }
};

</script>

<style scoped>
.gif-background {
    position: relative;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    background-color: #323131;
}

.animated-gif {
    width: 200px;
    height: auto;
}

.imgtitle {
    display: flex;
    margin: 0 auto;
    justify-content: center;
    align-items: center;
}

.title {
    margin-left: 20px;
    font-size: 2rem;
    color: #7a7777;
    margin-bottom: 10px;
}

.subtitle {
    font-size: 14px;
    color: #ccc;
    background: rgba(0, 0, 0, 0.6);
    padding: 5px 30px;
    border-radius: 36px;
    text-align: center;
}

.content-pating {
    display: flex;
    justify-content: center;
    align-items: center;
    text-align: center;
    color: #fff;
}

.title-pating {
    font-size: 18px;
    margin-bottom: 10px;
}

.subtitle-pating {
    cursor: pointer;
}

.strong-text {
    color: #A969ff;
}

.content-show {
    height: 100%;
    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;
    transition: all 0.3s;
}
.show-img {
    max-width: 400px;
    max-height: 400px;
}

.show-img .el-image {
    width: 100%;
    height: 200px;
    max-height: 400px;
    object-fit: contain;
}

.item-card-btn {
    position: absolute;
    top: 10px;
    right: 10px;
    border-radius: 4px;
    cursor: pointer;
    opacity: 1;
    visibility: visible;
    display: flex;
    gap: 5px;
    z-index: 2;
    transition: opacity 0.2s;
}

.show-img {
    position: relative;
    max-width: 400px;
    max-height: 400px;
}

.work-btn {
    position: relative;
    width: 30px;
    height: 30px;
    display: flex;
    justify-content: center;
    align-items: center;
    background: rgba(0, 0, 0, 0.3);
    backdrop-filter: blur(4px);
    border-radius: 4px;
    transition: background 0.2s;
}

.work-btn img {
    width: 15px;
    height: 15px;
}

.work-btn:hover {
    background: rgba(0, 0, 0, 0.5);
}
</style>