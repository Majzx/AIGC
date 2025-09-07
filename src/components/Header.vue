<template>
    <nav class="navbar navbar-expand-lg">
        <a class="navbar-brand ms-1 ms-lg-3" href="#">
            <img id="logo" src="@/assets/images/page_unit/logo.png" alt="logo">
        </a>
        <div class="collapse navbar-collapse ms-lg-4" id="navbarSupportedContent" v-if="!isMobile">
            <ul class="navbar-nav me-auto">
                <li class="nav-item mt-2 mt-lg-0 ms-5 ms-lg-3 unselectable">
                    <a id="gallery" class="nav-link fw-bold fs-5" href="/src/index.html">开发人员</a>
                </li>
                <li class="nav-item ms-5 ms-lg-3 unselectable">
                    <a id="operation-manual" class="nav-link fw-bold fs-5" href="/src/components/use.html"
                        target="_blank">操作指南</a>
                </li>
                <li class="nav-item ms-5 ms-lg-3 unselectable">
                    <a id="more-product" class="nav-link fw-bold fs-5" href="#" v-popover="popoverRef"
                        v-click-outside="onClickOutside">爆点金币</a>
                    <el-popover ref="popoverRef" trigger="click" virtual-triggering persistent width="200px">
                        <span><img src="/src/assets/images/wx.jpg" alt="" style="width: 100%; height: 100%;"></span>
                    </el-popover>
                </li>
            </ul>

            <ul class="navbar-nav ms-auto">
                <li id="left-coin" @click="buyMeal"
                    class="nav-item d-flex align-items-center me-4 fs-5 clickable unselectable">
                    <span>剩余金币&nbsp;</span>
                    <img src="@/assets/images/page_unit/coin.png" alt="coin">
                    <span>:&nbsp{{ userInfo.coin }}</span>
                </li>

                <li class="nav-item d-none d-lg-block me-4 my-auto">
                    <button id="buy-meal" class="btn btn-md btn-warning" type="button" @click="buyMeal">
                        {{ buttonText }}
                    </button>
                </li>

                <li class="nav-item d-none d-lg-block me-5 position-relative" @mouseenter="showDropdown"
                    @mouseleave="hideDropdown">
                    <a id="head" href="#" class="position-relative profile-container" @click="loginUser">
                        <img :src="Islogin ? baseURL + userInfo.head_img_href : defaultImg" alt="头像"
                            class="rounded-circle" @error="handleImageError($event)">
                        <div class="vip-badge">
                            <img src="@/assets/images/VIP.png" v-if="userInfo.is_vip" alt="VIP 标记">
                        </div>
                    </a>

                    <transition name="menu-slide">
                        <div class="profile-bottom" v-show="isShow && Islogin">
                            <el-tooltip placement="left" effect="light" :content="userInfo.name">
                                <div class="profile-header" :class="{ 'vip-name': userInfo.is_vip }">{{ userInfo.name }}
                                </div>
                            </el-tooltip>
                            <div class="profile-item" @click="dialog = true">编辑个人资料</div>
                            <div class="profile-item" @click="open">我的订单</div>
                            <div class="profile-item" @click="logout">退出登录</div>
                        </div>
                    </transition>
                </li>
            </ul>
        </div>
        <div class="mobile-navbar d-flex justify-content-between align-items-center" v-if="isMobile">
            <!-- 右边金币和头像 -->
            <div class="d-flex align-items-center">
                <div class="d-flex align-items-center me-3">
                    <img src="@/assets/images/page_unit/coin.png" alt="coin" style="width: 40px; height: 40px;"
                        @click="buyMeal">
                    <span class="text-white ms-1">{{ userInfo.coin }}</span>
                </div>
                <div>
                    <img :src="Islogin ? baseURL + userInfo.head_img_href : defaultImg" alt="头像" class="rounded-circle"
                        style="width: 40px; height: 40px;" @error="handleImageError($event)"
                        v-click-outside="moblihidden" @click="loginUser">
                    <div class="vip-badge">
                        <img src="@/assets/images/VIP.png" v-if="userInfo.is_vip" alt="VIP 标记">
                    </div>
                    <transition name="menu-slide">
                        <div class="profile-bottom" v-show="isShow && Islogin">
                            <el-tooltip placement="left" effect="light" :content="userInfo.name">
                                <div class="profile-header" :class="{ 'vip-name': userInfo.is_vip }">{{ userInfo.name }}
                                </div>
                            </el-tooltip>
                            <!-- <div class="profile-item" @click="open">我的订单</div> -->
                            <div class="profile-item" @click="dialog = true">编辑个人资料</div>
                            <div class="profile-item" @click="logout">退出登录</div>
                        </div>
                    </transition>
                </div>

            </div>
        </div>
    </nav>

    <div class="profile-info">
        <el-drawer v-model="dialog" title="编辑个人资料" :before-close="handleClose" direction="rtl" class="demo-drawer"
            :limit="1" :size=viewsize>
            <div class="demo-drawer__content">
                <el-form :model="form" ref="formRef">
                    <el-form-item label="用户名" :label-width="formLabelWidth">
                        <el-input v-model="form.name" autocomplete="off" placeholder="请输入用户名" maxlength="12"
                            show-word-limit />
                    </el-form-item>
                    <el-form-item label="头&nbsp;&nbsp;&nbsp;像" :label-width="formLabelWidth">
                        <el-upload class="avatar-uploader" :show-file-list="false" :before-upload="handleFileSelect"
                            list-type="picture-card" accept=".png,.jpeg,.jpg">
                            <img v-if="imageUrl" :src="imageUrl" class="avatar" />
                            <el-icon v-else class="avatar-uploader-icon">
                                <Plus />
                            </el-icon>
                        </el-upload>
                    </el-form-item>
                </el-form>
                <div class="demo-drawer__footer btn_footer">
                    <el-button @click="cancelForm" class="btnCancel">取消</el-button>
                    <el-button type="primary" :loading="loading" @click="onSubmit">
                        {{ loading ? '提交中 ...' : '提交' }}
                    </el-button>
                </div>
            </div>
        </el-drawer>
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
import { ref, unref, onMounted, computed, onBeforeMount, watch, compile } from 'vue';
import { ElMessageBox, ElMessage, ElNotification } from 'element-plus';
import { Delete, Download, Plus, ZoomIn } from '@element-plus/icons-vue'
import { Logout, getInfo, ChangeInfo, coinsCheck, coinDetail } from '@/api/user.js'
import { ClickOutside as vClickOutside } from 'element-plus'
import { smsCode, Login } from "@/api/user.js";
import { useAuthStore } from '@/stores/auth';

const props = defineProps({
    'asleep': Function,
    'loader': Object
})
let timer
const popoverRef = ref()
const authStore = useAuthStore();
const emit = defineEmits(['updateWorkType']);
const baseURL = import.meta.env.VITE_APP_BASE_URL;
const Islogin = ref(localStorage.getItem('islogin'));
const defaultImg = ref('/src/assets/images/head.jpg')
const userInfo = ref({});
const coins = ref(0);
const isShow = ref(false);
let timeoutId = null;
const WorkType = computed(() => authStore.workType) || 'aigcDraw'
const formLabelWidth = "80px";
const dialog = ref(false);
const loading = ref(false);
const imageUrl = ref(""); // 预览用的头像 URL
const selectedFile = ref(null); // 用于存储选中的文件
const formRef = ref(null);
const firstCoin = ref(false)
const status = ref(0)
const form = ref({
    name: "",
    avatar: null, // 用于提交的头像文件
});
const buttonText = computed(() => {
    return WorkType.value == 'aigcDraw' ? '日常任务' : '返回主页';
});
const isModalVisible = ref(false);
const email = ref("");
const code = ref("");
const totalSecond = ref(60);
const second = ref(60);
const timer1 = ref(null);
const count = computed(() => authStore.coins)
const isMobile = ref(false);
const checkMobile = () => {
    isMobile.value = window.innerWidth <= 768;
};
const showLogoutPopup = ref(false); // 控制弹窗显示状态
const toggleLogoutPopup = () => {
    showLogoutPopup.value = !showLogoutPopup.value; // 切换弹窗显示状态
};

watch(count, (newValue) => {
    if (newValue) {
        userInfo.value.coin = newValue
    }
})

watch(WorkType, (newValue) => {
    // console.log(newValue,1111);

})
onMounted(async () => {
    checkMobile();
    window.addEventListener("resize", checkMobile);
    Islogin.value = localStorage.getItem('islogin');
    localStorage.setItem('selectType', 'single')
    // 获取用户信息
    const { data } = await getInfo(); // 获取用户信息
    const userId = localStorage.getItem('token') || Math.floor(Math.random(1, 9) * 1000)
    authStore.changeCoins(data.coin)
    data.is_vip ? authStore.changeVip(true) : null
    userInfo.value = data;
    const firstVisitKey = `hasReceivedCoins_${userId}`;
});
onBeforeMount(() => {
    window.removeEventListener("resize", checkMobile);
})


const onClick = () => {
    loading.value = true;
    setTimeout(() => {
        loading.value = false;
        dialog.value = false;
        ElMessage.success('个人资料已更新');
    }, 400);
};

const showDropdown = () => {
    clearTimeout(timeoutId);
    isShow.value = true;
};

const hideDropdown = () => {
    timeoutId = setTimeout(() => {
        isShow.value = false;
    }, 200);
};

const cancelHide = () => {
    clearTimeout(timeoutId);
};

const buyMeal = async () => {

    if (localStorage.getItem('token') && WorkType.value === 'aigcDraw') {
        props.loader.fadeIn();
        await props.asleep(0.5);
        WorkType.value = 'Details';
        localStorage.setItem('WorkType', 'Details')
        authStore.setWorkType('Details')
        emit('updateWorkType', 'Details');
    }
    else if (localStorage.getItem('token') && WorkType.value === 'Details') {
        props.loader.fadeIn();
        await props.asleep(0.5);
        WorkType.value = 'aigcDraw';
        localStorage.setItem('WorkType', 'aigcDraw')
        authStore.setWorkType('aigcDraw')
        emit('updateWorkType', 'aigcDraw')
    } else {
        props.loader.fadeIn()
        await props.asleep(0.5);
        WorkType.value = 'aigcDraw';
        emit('updateWorkType', 'aigcDraw');
        localStorage.setItem('WorkType', 'aigcDraw');
        authStore.setWorkType('aigcDraw')
        location.reload()
    }
    props.loader.fadeOut();
    return
}

const open = () => {
    ElNotification({
        title: 'Error',
        message: '前方的世界暂未开放以后再来探索吧',
        type: 'error',
    })
}
const goToCoins = (type) => {
    WorkType.value = 'Details';
    localStorage.setItem('WorkType', 'Details')
    emit('updateWorkType', type);
}
const viewOrders = () => {
    alert("跳转到我的订单页面");
};

const logout = async () => {
    isModalVisible.value = false;
    authStore.changeVip(false)
    localStorage.removeItem('token')
    localStorage.removeItem('islogin')
    localStorage.removeItem('isCheck')
    Islogin.value = false
    userInfo.value = {}
    location.reload()
    const res = await Logout()
};

// 头像上传成功处理
const handleAvatarSuccess = (response) => {
    if (response && response.url) {
        imageUrl.value = response.url;
        ElMessage.success("头像上传成功");
    } else {
        ElMessage.error("头像上传失败，请重试");
    }
};


const handleFileSelect = (file) => {
    if (file.type !== "image/jpeg" && file.type !== "image/png") {
        ElMessage.error("头像图片必须是 PNG 或 JPG 格式！");
        return false;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
        const fullBase64 = e.target.result;
        // 去掉前缀部分
        const base64Data = fullBase64.replace(/^data:image\/\w+;base64,/, "");
        // 设置预览（仍保留完整 Base64，带前缀用于浏览器解析）
        imageUrl.value = fullBase64;
        // 存储裁剪后的 Base64 数据到表单
        form.value.avatar = base64Data;
    };
    reader.readAsDataURL(file); // 将文件读为 Base64 编码
    return false; // 阻止默认上传行为
};

// 提交表单
const onSubmit = async () => {
    loading.value = true;

    try {
        // 如果表单没有修改也直接结束提交
        if (!form.value.avatar && !form.value.name) {
            ElMessage.success("未修改内容，操作已完成");
            dialog.value = false;
            loading.value = false;
            return;
        }
        const a = [form.value.name, form.value.avatar]
        const res = await ChangeInfo(a);
        if (res.status === 200) {
            ElMessage.success("个人资料已更新");
            userInfo.value = { ...userInfo.value, name: form.value.name || userInfo.value.name };
            dialog.value = false;
            location.reload()
        } else {
            form.value.name = ''
            selectedFile.value = null;
            imageUrl.value = "";
            ElMessage.error("更新失败，请稍后重试");
        }
    } catch (error) {
        if (error.response.data.detail[0].type == "string_pattern_mismatch") {
            selectedFile.value = null;
            imageUrl.value = "";
            ElMessage.error("用户名需要至少需要两位");
        }
        selectedFile.value = null;
        imageUrl.value = "";
    } finally {
        loading.value = false;
    }
};

const handleClose = (done) => {
    selectedFile.value = null;
    imageUrl.value = "";
    done(); // 无需校验，直接关闭
};

// 取消表单编辑
const cancelForm = () => {
    dialog.value = false;
    loading.value = false;
    selectedFile.value = null;
    imageUrl.value = "";
};

const showModal = () => {
    isModalVisible.value = true;
};

// 关闭模态框
const closeModal = () => {
    isModalVisible.value = false;
    authStore.hideLoginModal();
};

// 发送验证码
const sendCode = async () => {
    if (!email.value) {
        ElMessage.error("请输入有效的邮箱号！");
        return;
    }
    try {
        await smsCode(email.value);
        startCountdown();
        ElMessage.success("验证码已发送！");
    } catch (error) {
        ElMessage.error("验证码发送失败，请重试！");
    }
};

// 倒计时逻辑
const startCountdown = () => {
    if (!timer1.value && second.value === totalSecond.value) {
        timer1.value = setInterval(() => {
            second.value--;
            if (second.value <= 0) {
                clearInterval(timer1.value);
                timer1.value = null;
                second.value = totalSecond.value;
            }
        }, 1000);
    }
};

// 登录逻辑
const login = async () => {
    if (!email.value || !code.value) {
        ElMessage.error("请检查邮箱号或者验证码是否正确！");
        return;
    }
    try {
        const res = await Login(email.value, code.value);
        ElMessage.success("登录成功！");
        authStore.hideLoginModal();
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("islogin", true);
        isModalVisible.value = false;
        location.reload(); // 刷新页面
    } catch (error) {
        ElMessage.error("登录失败，请重试！");
    }
};

const loginUser = (() => {
    const token = localStorage.getItem('token');
    if (!token) {
        isModalVisible.value = true; // 显示登录模态框
        return;
    }
    isShow.value = true;
})

const showPeople = (() => {
    ElNotification({
        message: '前方的世界暂未开放以后再来探索吧',
        type: 'error',
    })
})

const onClickOutside = () => {
    unref(popoverRef).popperRef?.delayHide?.()
}

const handleImageError = ((e) => {
    e.target.src = '/src/assets/images/imgerror.jpg';
})

const moblihidden = () => {
    isShow.value = false
    const token = localStorage.getItem('token')
    if(token){
        isModalVisible.value = false;
        authStore.hideLoginModal();
    }
}
const viewsize = computed(() => {
    return isMobile.value ? '70%' : '30%'; // 或根据实际逻辑调整
});
</script>


<style scoped>
@media (max-width: 991.98px) {

    #navbarSupportedContent {
        background-color: #6c757d;
    }
}

nav {
    height: 80px;
    background: #444;
}

#logo {
    height: 68px;
    margin-left: 9px;
}

#head img {
    height: 45px;
}

#left-coin img {
    width: 35px;
}

#left-coin:hover span {
    color: orangered
}

#operation-manual,
#more-product,
#gallery,
#buy-meal-,
#head-,
#left-coin span {
    color: #fff
}

#operation-manual:hover,
#more-product:hover,
#gallery:hover,
#buy-meal-:hover,
#head-:hover {
    color: #ffc107
}

#left-coin span {
    color: #fff;
    transition: color 0.3s ease;
}

#left-coin:hover span {
    color: orangered;
}

.profile-container {
    position: relative;
    display: inline-block;
}

.profile-container img {
    width: 45px;
    height: 45px;
}

.vip-badge {
    position: absolute;
    bottom: 7px;
    right: -2px;
    width: 20px;
    height: 20px;
    background-color: transparent;
}

.vip-badge img {
    width: 100%;
    height: 100%;
    object-fit: contain;
}

.menu-slide-enter-active,
.menu-slide-leave-active {
    transition: opacity 0.3s ease, transform 0.3s ease;
}

.menu-slide-enter-from {
    opacity: 0;
    transform: translateY(-10px);
}

.menu-slide-enter-to {
    opacity: 1;
    transform: translateY(0);
}

.menu-slide-leave-from {
    opacity: 1;
    transform: translateY(0);
}

.menu-slide-leave-to {
    opacity: 0;
    transform: translateY(-10px);
}

.profile-bottom {
    position: absolute;
    margin-top: 5px;
    width: 120px;
    background-color: #444;
    border-radius: 8px;
    padding: 10px;
    box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.2);
    left: -36px;
    z-index: 1000;
}

.profile-header {
    font-size: 14px;
    color: #fff;
    text-align: center;
    padding: 10px 0;
    border-bottom: 1px solid #555;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.vip-name {
    color: #ffc107;
    /* 黄色，用于 VIP 用户 */
}

.profile-item {
    margin-top: 5px;
    font-size: 12px;
    color: #fff;
    padding: 8px 10px;
    cursor: pointer;
    text-align: left;
}

.profile-item:hover {
    background-color: #555;
    border-radius: 4px;
}

.btn_footer {
    display: flex;
    justify-content: center;
}

.avatar-uploader .avatar {
    width: 147px;
    height: 148px;
    display: block;
    overflow: hidden;
    object-fit: contain;
    max-width: 148px;
    max-height: 148px;
}

.avatar-uploader .el-upload {
    border: 1px dashed var(--el-border-color);
    border-radius: 6px;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    transition: var(--el-transition-duration-fast);
}

.avatar-uploader .el-upload:hover {
    border-color: var(--el-color-primary);
}

.el-icon.avatar-uploader-icon {
    font-size: 28px;
    color: #8c939d;
    width: 178px;
    height: 178px;
    text-align: center;
}

.custom-message-box {
    background: #1e1e2f;
    border-radius: 12px;
    color: #fff;
    font-family: 'Arial', sans-serif;
    padding: 20px;
}

.custom-message-box .el-message-box__header {
    background-color: transparent;
    color: #f9a825;
    font-size: 18px;
    text-align: center;
}

.custom-message-box .el-message-box__content {
    font-size: 16px;
    text-align: center;
}

.custom-message-box .el-button {
    background: linear-gradient(90deg, #f3904f, #f9d423);
    color: #fff;
    font-weight: bold;
    border: none;
    border-radius: 24px;
    padding: 8px 16px;
}

.custom-message-box .el-button:hover {
    background: linear-gradient(90deg, #f9d423, #f3904f);
}

.custom-message-box .highlight {
    color: #ffd700;
    font-weight: bold;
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

.demo-drawer {
    width: 30%;
}

@media (max-width: 768px) {
    #logo {
        height: 48px;
        margin-left: 9px;
    }

    .vip-badge {
        position: absolute;
        bottom: 7px;
        right: 10px;
        width: 20px;
        height: 20px;
        background-color: transparent;
    }

    .desktop-navbar {
        display: none;
    }

    .profile-bottom {
        position: absolute;
        width: 120px;
        background-color: #444;
        border-radius: 8px;
        padding: 10px;
        box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.2);
        left: 30px;
        right: -20px;
        z-index: 1000;
    }

    .mobile-navbar {
        position: absolute;
        right: 0;
        display: flex;
        background-color: #444;
        padding: 10px 15px;
    }

    .mobile-navbar img {
        border-radius: 50%;
        /* 圆形头像 */
    }

    .mobile-navbar span {
        color: white;
        font-size: 14px;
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
        width: 90%;
        text-align: center;
        border: 2px solid #ffc107;
    }
}

:deep(.el-drawer) {
    background-color: #333;
}

:deep(.el-button--primary) {
    --el-button-bg-color: #f3d57a;
    --el-button-hover-bg-color: #ffc107;
}

:deep(.el-drawer__header) {
    color: #777;
}

:deep(.el-form-item__label) {
    color: #fff;
}

:deep(.el-drawer__header) {
    color: #fff;
}
</style>