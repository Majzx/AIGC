<script setup>
import { ref, onMounted, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();
const fileInput = ref(null);
const strengthValue = ref(60);
const imagePreviewUrl = ref(null); // 存储图片预览 URL
const isFaceLocked = ref(false); // 锁定人脸特征的状态
const emit = defineEmits(["changeImg"]);
// watch(
//     () => authStore.update, 
//     (newValue) => {
//         if (newValue) {
//             imagePreviewUrl.value = null;
//             authStore.changeUpdateFalse();
//         }
//     }
// );
const handleFileChange = () => {
    const file = fileInput.value.files[0];
    if (file) {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();

            reader.onload = (e) => {
                const base64Data = e.target.result.replace(/^data:image\/\w+;base64,/, '');
                imagePreviewUrl.value = e.target.result;
                emit("changeImg", base64Data);
            };

            reader.readAsDataURL(file);
        } else {
            alert('请选择一个图片文件');
        }
    }
};


// 删除图片
const removeImage = () => {
    imagePreviewUrl.value = null; // 删除图片
};

// 滑块更新风格强度
const updateStrength = (event) => {
    strengthValue.value = event.target.value;
};

// 切换锁定人脸特征开关
const toggleFaceLock = () => {
    isFaceLocked.value = !isFaceLocked.value;
};

// 触发文件选择框
const triggerFileUpload = () => {
    fileInput.value.click();
};
</script>

<template>
    <div class="container">
        <!-- 上传风格图片 -->
        <div class="style-upload" @click="triggerFileUpload">
            <span v-if="!imagePreviewUrl">+</span>
            <div class="image-preview" v-else>
                <img :src="imagePreviewUrl" alt="图片预览" class="preview-image" />
                <div class="overlay">
                    <button class="delete-button" @click.stop="removeImage"></button>
                </div>
            </div>
            <input type="file" ref="fileInput" @change="handleFileChange" />
        </div>

        <!-- 风格强度滑动条 -->
        <div class="style-strength">
            <div class="strength-label">
                <label for="strength-slider">风格图强度</label>
                <span>{{ strengthValue }}%</span>
            </div>
            <input type="range" id="strength-slider" min="0" max="100" step="1" :value="strengthValue"
                @input="updateStrength" :style="{
                    background: `linear-gradient(90deg, #FFC107 ${strengthValue}%, #555 ${strengthValue}%)`
                }" />
        </div>

        <!-- 锁定人脸特征 -->
        <div class="face-lock-container">
            <div class="face-lock-label">
                <span>锁定人脸特征</span>
                <small>请确保风格图中包含人脸</small>
            </div>
            <div class="face-lock-toggle" @click="toggleFaceLock">
                <span class="toggle-text">{{ isFaceLocked ? '开启' : '关闭' }}</span>
                <div class="toggle-switch" :class="{ active: isFaceLocked }">
                    <div class="toggle-circle"></div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.container {
    margin-top: 20px;
    width: 100%;
    max-width: 400px;
    background-color: #444;
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-around;
    padding: 15px;
    box-sizing: border-box;
    color: #fff;
}

.style-upload {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 80px;
    height: 80px;
    background-color: #666;
    border: 2px dashed #aaa;
    border-radius: 8px;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    transition: all 0.3s;
}

.style-upload span {
    font-size: 24px;
    font-weight: bold;
    user-select: none;
}

.style-upload input {
    display: none;
}

.style-upload:hover {
    transform: scale(1.05);
}

.image-preview {
    position: relative;
    width: 100%;
    height: 100%;
}

.preview-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
    background-color: transparent;
    border-radius: 8px;
}

.overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.4);
    opacity: 0;
    visibility: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: visibility 0s, opacity 0.3s ease;
    border-radius: 8px;
}

.image-preview:hover .overlay {
    opacity: 1;
    visibility: visible;
}

.delete-button {
    background-image: url('/src/assets/images/lajixiang.png');
    background-size: contain;
    background-repeat: no-repeat;
    background-position: center;
    background-color: transparent;
    width: 50px;
    height: 50px;
    border: none;
    cursor: pointer;
    outline: none;
    transition: transform 0.3s ease;
}

.delete-button:hover {
    transform: scale(1.2);
}

.style-strength {
    display: flex;
    flex-direction: column;
    justify-content: center;
    width: 100%;
    margin-top: 20px;
}

.strength-label {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
    font-size: 14px;
}

.style-strength input[type="range"] {
    -webkit-appearance: none;
    appearance: none;
    width: 100%;
    height: 8px;
    border-radius: 5px;
    outline: none;
    cursor: pointer;
    transition: background 0.3s;
}

.style-strength input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: #fff;
    border: 2px solid #FFC107;
    cursor: pointer;
    box-shadow: 0 0 5px rgba(0, 0, 0, 0.5);
}

.style-strength input[type="range"]::-moz-range-thumb {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: #fff;
    border: 2px solid #4f84ff;
    cursor: pointer;
    box-shadow: 0 0 5px rgba(0, 0, 0, 0.5);
}

.face-lock-container {
    display: flex;
    align-items: center;
    justify-content: space-between;
    /* padding: 10px 15px; */
    background-color: #444;
    border-radius: 8px;
    width: 100%;
    margin-top: 20px;
    color: #fff;
    font-size: 14px;
}

.face-lock-label {
    display: flex;
    flex-direction: column;
    gap: 5px;
}

.face-lock-label small {
    font-size: 12px;
    color: #aaa;
}

.face-lock-toggle {
    display: flex;
    align-items: center;
    cursor: pointer;
}

.toggle-switch {
    position: relative;
    width: 50px;
    height: 24px;
    background-color: #666;
    border-radius: 12px;
    transition: background-color 0.3s ease;
}

.toggle-switch.active {
    background-color: #FFC107;
}

.toggle-circle {
    position: absolute;
    top: 2px;
    left: 2px;
    width: 20px;
    height: 20px;
    background-color: #fff;
    border-radius: 50%;
    transition: transform 0.3s ease;
    transform: translateX(0);
}

.toggle-switch.active .toggle-circle {
    transform: translateX(26px);
}

.toggle-text {
    margin-right: 6px;
    font-size: 14px;
    color: #fff;
}
</style>
