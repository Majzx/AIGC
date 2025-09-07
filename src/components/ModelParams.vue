<template>
    <div id="model-params">

        <!-- 顶部切换选项 -->
        <div id="section" class="d-flex align-items-center text-center bg-secondary rounded mt-2">
            <div id="txt-to-img" :class="{ 'bg-warning': isTxtToImgFocus }"
                class="col text-white rounded clickable unselectable" @click="HandlerSectionClick('txtToImg')">
                文生图
            </div>
            <div id="img-to-txt" :class="{ 'bg-warning': isImgToTxtFocus }"
                class="col text-white rounded clickable unselectable" @click="HandlerSectionClick('ImgToTxt')">
                图生图
            </div>
        </div>

        <!-- 主内容区 -->
        <div id="options" class="mt-2 mb-2">
            <el-scrollbar :noresize=true>
                <div id="introduction" class="d-flex p-2 overflow-hidden rounded text-white">
                    <div id="face" class="flex-grow-0">
                        <img src="/src/assets/images/face.png" alt="你好">
                    </div>
                    <div class="flex-grow-1">
                        <div class="fw-bold">功能介绍</div>
                        <div id="intro-text" class="mt-1">
                            {{ introText }}
                        </div>
                    </div>
                </div>

                <div>
                    <div class="mt-3 rounded bg-warning d-inline-block block"></div>
                    <span class="ms-2 text-white">绘画描述</span>
                </div>

                <div id="draw-desc" class="mt-2 p-2 rounded text-white">
                    <textarea class="w-100 h-75 draw-scroll" v-model="description" :placeholder="placeholder">
                    </textarea>
                    <div id="desc-limit" class="text-end text-secondary">
                        <span>{{ words }}/{{ maxWords }}</span>
                        <img id="del-desc" class="ms-1 clickable" :src="delDescSrc" @mouseover="mouseMoveDescSrc(true)"
                            @mouseleave="mouseMoveDescSrc(false)" @click="description = ''" alt="清除">
                    </div>
                </div>


                <div v-if="isImgToTxtFocus">
                    <div class="mt-3 rounded bg-warning d-inline-block block"></div>
                    <span class="ms-2 text-white">图片选择</span>
                </div>

                <ImagePicker v-if="isImgToTxtFocus" style="margin-top: 20px;" @changeImg="ImgToBase" />
                <div>
                    <div class="mt-3 rounded bg-warning d-inline-block block"></div>
                    <span class="ms-2 text-white">风格选择</span>
                </div>
                <div id="style">
                    <LoraStylePicker :tabs="tabs" :items="items" @cardClick="imgData" />
                </div>
                <div>
                    <div class="mt-3 rounded bg-warning d-inline-block block"></div>
                    <span class="ms-2 text-white">生成尺寸</span>
                </div>
                <ImageGrid :options="gridOptions" @selectOptions="proportion" />
                <div>
                    <div class="mt-3 rounded bg-warning d-inline-block block"></div>
                    <span class="ms-2 text-white">绘图模式</span>
                </div>
                <ModeSelector :modes="modes" :initialMode="'single'" @modeChange="handleModeChange" />
            </el-scrollbar>
        </div>

        <!-- 提交任务按钮 -->
        <div id="submit" class="d-flex align-items-center justify-content-center border-top">
            <button class="submit-button" @click="handleSubmit">
                提交任务 <span class="consume" v-if="t">（消耗 {{ coins }} 金币）</span>
            </button>
        </div>

        <div v-if="isModalVisible" class="overlay"></div>

        <div v-if="isModalVisible" class="modal-container">
            <div class="modal-content">
                <div class="top"><button class="close-button" @click="closeModal">×</button></div>
                <div class="modal-header">
                    <p>邮箱登录</p>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <input id="phone" type="text" v-model="email" placeholder="请输入邮箱号" autocomplete="off" />
                        <button @click="sendCode" class="send-code"> {{ second === totalSecond ? '获取验证码' : second +
                            '秒后重新发送' }}</button>
                    </div>
                    <div class="form-group">
                        <input id="code" type="text" v-model="code" placeholder="请输入验证码" autocomplete="off" />
                    </div>
                    <button class="login-button" @click="login">登录</button>
                    <div class="modal-footer">
                        <small>
                            注册/登录表示您已同意
                            <a href="/src/components/DisclaimerPage.html" target="_blank">《用户协议》</a> 和
                            <a href="#">《隐私政策》</a>
                        </small>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>


<script setup>
import { ref, computed, watch, onMounted, nextTick } from 'vue';
import LoraStylePicker from "@/components/LoraStylePicker.vue";
import { ElMessage, ElMessageBox } from 'element-plus'
import ImagePicker from "@/components/ImagePicker.vue";
import ImageGrid from "@/components/ImageGrid.vue";
import ModeSelector from "@/components/ModeSelector.vue";
import { Options, Draw } from '@/api/createImg.js'
import { smsCode, Login, coinDetail, getInfo } from '@/api/user.js'
import { useAuthStore } from '@/stores/auth';
import { isVisible } from 'element-plus/es/utils/index.mjs';
import { data } from 'jquery';
import { contains } from 'jquery';
// 接收父组件传递的数据
const props = defineProps({
    asleep: Function,
    loader: Object,
});
const emits = defineEmits([
    "startClick"
])
const keyword_value_paint = ref({})
const bili = ref('')
const ImgBase64 = ref('')
const proportion = (value) => {
    bili.value = value
}
const imgData = (value) => {
    keyword_value_paint.value = value;
};
const ImgToBase = (value) => {
    ImgBase64.value = value
}
const authStore = useAuthStore();
const isLoginModalVisible = ref(false);
const baseURL = import.meta.env.VITE_APP_BASE_URL;
const email = ref('');
const code = ref('');
const isModalVisible = ref(false)
const isTxtToImgFocus = ref(true);
const isImgToTxtFocus = ref(false);
const selectedMode = ref("single");
const totalSecond = ref(60); // 总秒数
const second = ref(60); // 当前秒数，开定时器对 second--
const timer = ref(null); // 定时器 id
const coins = ref()
const coinsItems = ref()
let isSubmitting = false;
const introText = ref('探索AI壁纸的无限可能，让每个人都能成为数字时代的艺术家');
const placeholder = ref('描述一下你想生成的壁纸内容吧（大模型只能理解英文哦）');
const description = ref('');
const maxWords = ref(500);
const words = computed(() => description.value.length);
const user = ref()
let throttleTimeout = null; // 节流定时器
const t = localStorage.getItem('token')


watch(selectedMode, (newVal) => {
    if (newVal) {
        authStore.isVip ? coins.value = coinsItems.value.vip['txt-to-img'].hd : coins.value = coinsItems.value.nvip['txt-to-img'].hd
    } else {
        authStore.isVip ? coins.value = coinsItems.value.vip['txt-to-img'].common : coins.value = coinsItems.value.nvip['txt-to-img'].common
    }

})
// 监听输入框的内容，如果超过字数限制，则截取
watch(description, (newVal) => {
    if (newVal.length > maxWords.value) {
        description.value = newVal.slice(0, maxWords.value);
    }
    // console.log(keyword_value_paint.value);
    // console.log(keyword_value_paint.value.value);
    // console.log(bili.value);
    // console.log(ImgBase64.value);
});
watch(keyword_value_paint, (newVal) => {
    if (newVal.recommend_keyword != null) {
        description.value += (description.value ? ', ' : '') + newVal.recommend_keyword;
    }

}, { deep: true });

const modes = [
    { id: "single", label: "标清图片", vip: false },
    { id: "multi", label: "高清图片", vip: true },
];
const tabs = ref([]);
const items = ref([
]);
const scrollToBottom = () => {
    nextTick(() => {
        window.scrollTo({
            top: document.documentElement.scrollHeight || document.body.scrollHeight, // 页面高度
            behavior: 'smooth', // 平滑滚动
        });
    });
};
const gridOptions = [
    { id: 1, label: "头像框", image: "1x1.png", text: "1:1" },
    { id: 2, label: "手机壁纸", image: "1x2.png", text: "1:2" },
    { id: 3, label: "电脑壁纸", image: "16x9.png", text: "16:9" },
    { id: 4, label: "宣传海报", image: "9x16.png", text: "9:16" },
    { id: 5, label: "文章配图", image: "4x3.png", text: "4:3" },
    { id: 6, label: "媒体配图", image: "3x4.png", text: "3:4" },
    { id: 7, label: "横版名片", image: "3x2.png", text: "3:2" },
    { id: 8, label: "小红书图", image: "2x3.png", text: "2:3" },
];
const HandlerSectionClick = async (type) => {
    if (type === 'txtToImg') {
        isImgToTxtFocus.value = false;
        isTxtToImgFocus.value = true;
        authStore.changePlace('Txt');
        updateCoinsValue('txt-to-img');
        selectedMode.value = 0
    } else if (type === 'ImgToTxt') {
        isImgToTxtFocus.value = true;
        isTxtToImgFocus.value = false;
        authStore.changePlace('Img');
        updateCoinsValue('img-to-img');
    }
};

onMounted(async () => {
    const res = await Options();
    tabs.value = [...Object.keys(res.data)];
    for (const category in res.data) {
        res.data[category].forEach((item) => {
            items.value.push({
                title: item.name,
                image: item.img_href.startsWith('/')
                    ? baseURL + item.img_href
                    : item.img_href,
                category: category,
                value: item.value,
                recommend_keyword: item.recommend_keyword,
            });
        });
    }
    const { data } = await coinDetail();
    coinsItems.value = data;

    const user1 = await getInfo();
    if (user1.data.is_vip) {
        authStore.changeVip(true);
    }

    // 确保 coinsItems 加载完成后再设置 coins
    updateCoinsValue('txt-to-img'); // 默认初始化为 "文生图"
});

const updateCoinsValue = (type) => {
    if (type === 'txt-to-img') {
        coins.value = authStore.isVip
            ? coinsItems.value.vip['txt-to-img'].common
            : coinsItems.value.nvip['txt-to-img'].common;
    } else if (type === 'img-to-img') {
        coins.value = authStore.isVip
            ? coinsItems.value.vip['img-to-img'].common
            : coinsItems.value.nvip['img-to-img'].common;
    }
};


const isDelDescFocused = ref(false);
const delDescSrc = computed(() =>
    isDelDescFocused.value ? '/src/assets/images/page_unit/del_desc_focus.png' : '/src/assets/images/page_unit/del_desc.png'
);
const mouseMoveDescSrc = (isFocused) => {
    isDelDescFocused.value = isFocused;
};


const cardClick = (keyword_value) => {
    isLoginModalVisible.value = true;
};

const handleSubmit = async () => {
    // 防抖：如果正在提交中，直接返回
    scrollToBottom();
    let coin = authStore.coinss
    const token = localStorage.getItem('token');
    if (isSubmitting) return;
    if (!token) {
        isModalVisible.value = true; // 显示登录模态框
        return;
    }

    if (!bili.value) {
        ElMessage.error('请选择完所有的参数后再提交！');
        return;
    }

    if (coin === 0) {
        ElMessage.error('金币不足啦(˚ ˃̣̣̥᷄⌓˂̣̣̥᷅ )');
        return;
    }

    // 节流：确保在 throttleTimeout 内只允许一次提交
    if (throttleTimeout) {
        ElMessage.error('提交过于频繁，请稍后再试！');
        return;
    }
    isSubmitting = true;
    const userInfo = await getInfo();
    coin = userInfo.data.coin;
    try {
        emits('startClick', { status: 'painting' });
        const type = localStorage.getItem('selectType') === 'single' ? 0 : 1;

        let res;
        if (ImgBase64.value) {
            res = await Draw(description.value, keyword_value_paint.value.value, bili.value, type, ImgBase64.value);
            emits('startClick', { status: 'done', imageUrl: baseURL + res.data.img_href });
        } else {
            res = await Draw(description.value, keyword_value_paint.value.value, bili.value, type);
            emits('startClick', { status: 'done', imageUrl: baseURL + res.data.img_href });
        }

        authStore.changeUpdateTrue();

    } catch (error) {
        if (error.response?.data?.detail?.msg === "金币不足啦(˚ ˃̣̣̥᷄⌓˂̣̣̥᷅ )" && error.response?.data?.detail?.status === 403) {
            ElMessage.error('金币不足啦(˚ ˃̣̣̥᷄⌓˂̣̣̥᷅ )');
        } else {
            ElMessage.error('服务器被挤爆啦，待会再试叭~( ´◔︎ ‸◔︎`)');
            ElMessage.error('本次提交虽然失败，但有可能待会出现在“我的作品”中哦~o(￣▽￣)');
            emits('startClick', { status: 'error' });
        }
        return;
    } finally {
        authStore.changeUpdateTrue();
        isSubmitting = false;
        clearTimeout(throttleTimeout); // 清除节流定时器
        throttleTimeout = setTimeout(() => {
            throttleTimeout = null; // 重置节流状态
        }, 2000); // 设置节流时间间隔为 2 秒
    }

    const { data } = await getInfo();
    authStore.changeCoins(data.coin);
    localStorage.setItem('c', data.coin);
};


const closeModal = () => {
    isModalVisible.value = false; // 隐藏模态框
};
const handleModeChange = (modeId) => {
    selectedMode.value = modeId == 'single' ? false : true;
};
const sendCode = async () => {
    if (!email.value) {
        alert('请输入有效的邮箱号！');
        return;
    }
    const res = await smsCode(email.value)
    startCountdown()

};
const startCountdown = () => {
    if (!timer.value && second.value === totalSecond.value) {
        timer.value = setInterval(() => {
            second.value--;
            if (second.value <= 0) {
                clearInterval(timer.value);
                timer.value = null; // 重置定时器 id
                second.value = totalSecond.value; // 归位
            }
        }, 1000);
    }
};

const login = async () => {
    if (!email.value || !code.value) {
        alert('请检查的邮箱号或者验证码是否有误！');
        return;
    }
    const res = await Login(email.value, code.value)
    // console.log(res);
    authStore.hideLoginModal();
    localStorage.setItem('token', res.data.token)
    localStorage.setItem('islogin', true)
    // localStorage.setItem('isVip',res.data)
    location.reload()
    isModalVisible.value = false;
}
</script>

<style scoped>
html,
body {
    scroll-behavior: auto
}

textarea {
    border: none;
    padding: 0;
    margin: 0;
    background: transparent;
    outline: none;
    resize: none;
    font-family: inherit;
    font-size: inherit;
    color: inherit;
    line-height: inherit;
}

#model-params {
    background: #bbb;
}

#section {
    height: 40px;
}

#img-to-txt,
#txt-to-img {
    height: 30px;
    line-height: 30px;
    margin: auto 6px;
    transition: all 0.4s;
}

#options {
    height: 9999px;
    max-height: calc(100vh - 224px);
}

#introduction {
    background: #444;
    height: 90px;
}

#face {
    padding: 0 10px;
}

#face img {
    width: 20px;
}

#intro-text {
    font-size: 13px;
}

#draw-desc {
    height: 120px;
    border: 2px solid #ffc107;
    font-size: 14px;
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
}

#del-desc {
    height: 18px;
    transform: translateY(-1px);
}

#submit {
    height: 80px;
}

.block {
    width: 4px;
    height: 18px;
    transform: translateY(3px);
    background-color: blueviolet;
}

.submit-button {
    background-color: #f1b500;
    color: #fff;
    font-size: 16px;
    font-weight: bold;
    border: none;
    border-radius: 50px;
    padding: 10px 30px;
    cursor: pointer;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
}

.submit-button:hover {
    background-color: #e3af13;
    box-shadow: 0 6px 10px rgba(0, 0, 0, 0.2);
}

.submit-button:active {
    background-color: #c4960e;
    transform: scale(0.98);
}

.consume {
    font-size: 14px;
    font-weight: normal;
    margin-left: 4px;
    opacity: 0.8;
}

.overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background-color: rgba(0, 0, 0, 0.5);
    z-index: 999;
}

.modal-container {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: #222;
    padding: 20px;
    border-radius: 10px;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
    z-index: 1000;
    width: 500px;
    text-align: center;
    border: 2px solid #ffc107;
}

.close-button {
    background: transparent;
    border: none;
    font-size: 20px;
    color: white;
    cursor: pointer;
    float: right;
}

.modal-header {
    display: flex;
    justify-content: center;
    margin-bottom: 20px;
}

.modal-header p {
    color: white;
    font-size: 22px;
}

.form-group {
    margin-bottom: 15px;
    width: 80%;
    margin: 0 auto;
    margin-bottom: 20px;
}

.form-group label {
    display: block;
    font-size: 14px;
    margin-bottom: 5px;
}

#code {
    margin-top: 10px;
}

.send-code {
    position: absolute;
    width: 130px;
    height: 36px;
    margin-left: 10px;
    color: #f8d777;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    font-weight: bold;
    font-size: 14px;
    text-align: center;
    line-height: 36px;
    right: 0;
    transition: background-color 0.3s ease, transform 0.2s ease;
    background: transparent;
}

.form-group {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.form-group input {
    flex-grow: 1;
    border: 1px solid #444;
    height: 54px;
    padding: 8px 10px;
    border-radius: 5px;
    background: #333;
    color: white;
    outline: none;
    font-size: 14px;
    transition: all 0.3s;
}

.form-group input:focus {
    box-shadow: 0 0 8px rgba(216, 214, 81, 0.4);
}

.login-button {
    width: 80%;
    background: #f5cf5d;
    color: white;
    border: none;
    padding: 15px;
    margin-top: 40px;
    margin-bottom: 100px;
    border-radius: 5px;
    font-size: 16px;
    cursor: pointer;
    transition: all 0.3s;
}

.login-button:hover {
    background: #fbd76a;
    transition: all 0.3s;
}

.modal-footer {
    text-align: center;
    font-size: 12px;
    color: #aaa;
}

.modal-footer small {
    margin: 0 auto;
}

.modal-footer a {
    color: #ffc107;
    text-decoration: none;
}

#draw-desc:focus-within {
    border-color: #ffc107;
    box-shadow: 2px 0px 8px rgba(237, 223, 18, 0.8);
}

textarea:focus {
    outline: none;
}

.el-scrollbar {
    padding: 8px;
    --el-scrollbar-bg-color: black;
    color: #222;
    overflow-x: hidden;
}

.el-scrollbar__bar.is-vertical .el-scrollbar__thumb {
    width: 4px;
}

:deep(.el-scrollbar__bar.is-horizontal) {
    height: 0 !important;
    width: 0 !important;
    display: none !important;
}

:deep(.el-scrollbar__bar.is-vertical) {
    top: 2px;
    width: 3px;
}



textarea::-webkit-scrollbar {
    width: 4px;
    height: 8px;
}

textarea::-webkit-scrollbar-track {
    border-radius: 10px;
    background: transparent;

}

textarea::-webkit-scrollbar-thumb {
    background: #888;
    border-radius: 10px;
}

textarea::-webkit-scrollbar-thumb:hover {
    background: #555;
}
</style>
