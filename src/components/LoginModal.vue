<template>
    <div class="gallery-container">
        <nav class="navbar">
            <ul class="nav-menu">
                <li v-for="tab in tabs" :key="tab.name" :class="{ active: currentTab === tab.name }"
                    @click="selectTab(tab.name)">
                    {{ tab.label }}
                </li>
            </ul>
            <button class="action-button" @click="selectAll" v-show="currentTab === 'AI作图'"
                :style="{ border: OnshowSelect ? '1px solid #9F58FF' : '1px solid #FFC107', background: OnshowSelect ? '#ff' : null }">
                <img class="btn-icon"
                    :src="`/src/assets/images/${OnshowSelect ? 'duoxuankuang-active.png' : 'duoxuankuang.png'}`"
                    alt="" />
                <span :style="{ color: OnshowSelect ? '#9F58FF' : '#FFC107' }">{{ OnshowSelect ? '取消多选' : '多选' }}</span>
            </button>
        </nav>

        <div class="content-area" v-show="isContentVisible">
            <div v-if="currentTab === 'AI作图'">
                <el-scrollbar max-height="400px" ref="wrapRef" class="image-scroll-container"
                    @scroll="handleScroll">
                    <div class="item-card clearfix" v-for="item in items" :key="item.id">
                        <div class="checkbox-wrapper-4" v-show="OnshowSelect">
                            <input class="inp-cbx" :id="'checkbox-' + item.id" type="checkbox" :value="item.id"
                                v-model="selectedItems" />
                            <label class="cbx" :for="'checkbox-' + item.id">
                                <span>
                                    <svg width="12px" height="10px">
                                        <use xlink:href="#check-4"></use>
                                    </svg>
                                </span>
                            </label>
                        </div>
                        <div class="item-box" @click="selectedCard(item.id)">
                            <div class="item-card-img">
                                <img :src="item.image" @error="handleImageError($event)" alt="图片" />
                            </div>
                            <div class="item-card-btn">
                                <div class="work-btn" @click="downloadItem(item.id)">
                                    <img src="/src/assets/images/xiazai.png" alt="下载" />
                                </div>
                                <div class="work-btn" @click="viewItem(item.id)">
                                    <img src="/src/assets/images/yanjing.png" alt="查看" />
                                </div>
                                <div class="work-btn" @click="openDeleteModal(item.id)">
                                    <img src="/src/assets/images/shanchu.png" alt="删除" />
                                </div>
                            </div>
                        </div>
                        <div class="aigc-works-prompts-copy" @click="copyTitle(item.title)">复制提示词</div>
                    </div>
                    <div v-if="isLoading" class="loading-indicator">加载中...</div>
                    <div v-if="!hasMore" class="no-more-data">没有更多数据了</div>
                </el-scrollbar>
            </div>
            <div v-else class="empty-state">这里空空如也</div>
            <div class="pagination-bottom">
                <el-pagination size="small" background layout="prev, pager, next" :total="totalItems" :pager-count="3"
                    :current-page.sync="currentPage" @current-change="changePage" hide-on-single-page />
            </div>
        </div>

        <el-dialog v-model="centerDialogVisible" title="提示" width="500" align-center draggable>
            <span>删除后图片不可恢复! 是否确认删除?</span>
            <template #footer>
                <el-button @click="closeModal">取消</el-button>
                <el-button type="primary" @click="confirmDelete">确定</el-button>
            </template>
        </el-dialog>

        <el-dialog v-model="previewDialogVisible" width="50%" class="image-preview-dialog">
            <img :src="previewImage" alt="预览图片" class="preview-image" />
            <template #footer>
                <el-button @click="previewDialogVisible = false">关闭</el-button>
            </template>
        </el-dialog>
        <el-footer v-if="OnshowSelect && currentTab === 'AI作图'" class="action-footer">
            <div class="action-footer-button">
                <el-link :underline="false" class="action-public" @click="deleteSelected">删除</el-link>
            </div>
        </el-footer>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { History, DeleteHistory } from '@/api/user';
import { ElMessage, ElNotification } from 'element-plus'
const props = defineProps({
    'asleep': Function,
    'loader': Object
})
const tabs = ref([
    { name: 'AI作图', label: 'AI作图' },
    { name: '图像增强', label: '图像增强' },
    { name: '黑白转彩', label: '黑白转彩' },
]);

const items = ref([
]);
const OnshowSelect = ref(false)
const currentTab = ref('AI作图');
const centerDialogVisible = ref(false);
const previewDialogVisible = ref(false); // 控制预览大图弹窗
const previewImage = ref(''); // 当前预览图片的路径
const deleteTargetId = ref(null);
const selectedItems = ref([]); // 保存已选中的图片 ID
let pageSize = 8
let totalItems = 0
const currentPage = ref(1)
const isContentVisible = ref(true);
const baseURL = import.meta.env.VITE_APP_BASE_URL;
const wrapRef = ref(null);
const hasMore = ref(true);
const isLoading=ref(false)
onMounted(async () => {
    loadItems();
    const { data } = await History('draw', currentPage.value)

    console.log(`${baseURL}`);
    pageSize = data.total_page
    items.value = data.data.map((item) => ({
        id: item.sid,
        image: `${baseURL}${item.output_img_href}`,
        title: item.img_generate_keyword || "无描述",
    }));
    pageSize = data.max_page; // 总页码
    totalItems = data.max_page * 10; // 总条数
    // console.log(items.value[0]);
    // console.log(pageSize, totalItems);

})
const paginatedItems = computed(() => {
    const start = (currentPage.value - 1) * pageSize;
    const end = start + pageSize;
    return items.value.slice(start, end);
});
const changePage = async (page) => {
    // 校验页码是否有效
    if (page < 1 || page > Math.ceil(totalItems.value / pageSize.value)) {
        console.warn('无效的页码:', page);
        return;
    }

    props.loader.fadeIn();
    isContentVisible.value = false;

    try {
        await props.asleep(0.5);
        currentPage.value = page;
        const { data } = await History('draw', currentPage.value);
        items.value = data.data.map((item) => ({
            id: item.sid,
            image: `${baseURL}${item.output_img_href}`,
            title: item.img_generate_keyword || '无描述',
        }));

        await props.asleep(0.2);
    } catch (error) {
        console.error('分页数据加载失败:', error);
    } finally {
        isContentVisible.value = true;
        props.loader.fadeOut();
    }
};


const selectTab = (tab) => {
    if (tab != 'AI作图') {
        open();
        return
    }
    currentTab.value = tab;
};

// 全选功能
const selectAll = () => {
    OnshowSelect.value = !OnshowSelect.value
    if (selectedItems.value.length === items.value.length) {
        selectedItems.value = [];
    }

};

const deleteSelected = async () => {
    if (selectedItems.value.length > 0) {
        if (confirm('确定要删除选中的图片吗？')) {
            items.value = items.value.filter(
                (item) => !selectedItems.value.includes(item.id)
            );
            console.log(selectedItems.value);

            const res = await DeleteHistory(selectedItems.value)
            selectedItems.value = [];

        }

    }
};

const selectedCard = (id) => {
    if (OnshowSelect.value) {
        if (selectedItems.value.includes(id)) {
            // 如果已经选中，则取消选中
            selectedItems.value = selectedItems.value.filter(itemId => itemId !== id);
        } else {
            // 如果未选中，则添加到选中列表
            selectedItems.value.push(id);
        }
    }
};


const openDeleteDialog = () => {
    if (selectedItems.value.length > 0) {
        deleteDialogVisible.value = true;
    }
};
// 下载图片
const downloadItem = async (id) => {
    const item = items.value.find((item) => item.id === id);
    if (!item) {
        console.warn(`未找到 ID 为 ${id} 的图片`);
        return;
    }

    try {
        const response = await fetch(item.image);

        if (!response.ok) {
            throw new Error(`HTTP 错误！状态码: ${response.status}`);
        }
        const blob = await response.blob();
        downloadBlob(blob, `image-${id}.jpg`);
    } catch (error) {
        console.error(`下载图片 ${id} 失败:`, error);
    }
};


const copyTitle = (title) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(title)
            .then(() => {
                ElMessage({
                    message: '复制成功',
                    type: 'success',
                })
            })
            .catch((error) => {
                ElMessage({
                    message: '复制失败',
                    type: 'error',
                })
                copyFallback(title);
            });
    } else {
        console.warn('Clipboard API 不可用，使用回退方法');
        copyFallback(title);
    }
};

const copyFallback = (text) => {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    try {
        document.execCommand('copy');
        ElMessage({
            message: '复制成功.',
            type: 'success',
        })
    } catch (err) {
        console.error('复制失败', err);
    } finally {
        document.body.removeChild(textarea);
    }
};
const viewItem = (id) => {
    const item = items.value.find((item) => item.id === id);
    if (item) {
        previewImage.value = item.image;
        previewDialogVisible.value = true;
    }
};

// 打开删除弹窗
const openDeleteModal = (id) => {
    deleteTargetId.value = id; // 设置待删除的 ID
    centerDialogVisible.value = true; // 打开弹窗
};

// 确认删除
const confirmDelete = async () => {
    items.value = items.value.filter((item) => item.id !== deleteTargetId.value); // 删除对应项
    const res = await DeleteHistory([deleteTargetId.value])
    console.log(res);
    props.loader.fadeOut();
    closeModal();

};

// 关闭删除弹窗
const closeModal = () => {
    centerDialogVisible.value = false;
    deleteTargetId.value = null;
};
const downloadBlob = (blob, fileName) => {
    const url = window.URL.createObjectURL(blob); // 创建 Blob URL
    const anchor = document.createElement("a"); // 创建临时下载链接
    anchor.href = url;
    anchor.download = fileName; // 指定文件名
    anchor.style.display = "none";

    document.body.appendChild(anchor);
    anchor.click(); // 自动触发下载

    // 清理 Blob URL 和 DOM
    window.URL.revokeObjectURL(url);
    document.body.removeChild(anchor);
};

const handleImageError = ((e) => {
    e.target.src = '/src/assets/images/imgerror.jpg';
})
const open = () => {
    ElNotification({
        title: 'Error',
        message: '前方的世界暂未开放以后再来探索吧',
        type: 'error',
    })
}

const loadItems = async () => {
    if (isLoading.value || !hasMore.value) return; // 防止重复加载

    isLoading.value = true;
    try {
        const { data } = await History('draw', currentPage.value); // 请求 API
        if (data.data.length) {
            items.value.push(
                ...data.data.map((item) => ({
                    id: item.sid,
                    image: `${baseURL}${item.output_img_href}`,
                    title: item.img_generate_keyword || '无描述',
                }))
            );
            currentPage.value += 1; // 页码增加
        } else {
            hasMore.value = false; // 没有更多数据
        }
    } catch (error) {
        console.error('加载数据失败：', error);
    } finally {
        isLoading.value = false;
    }
};
const handleScroll = () => {
    const wrap = wrapRef.value.wrap; // 获取滚动容器
    if (wrap.scrollTop + wrap.clientHeight >= wrap.scrollHeight - 10) {
        // 滚动到底部时触发加载
        loadItems();
    }
};
onMounted(() => {
    loadItems();
});
</script>


<style scoped>
body {
    margin: 0;
    font-family: Arial, sans-serif;
    background-color: #222;
    color: #fff;
}

.navbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 15px 20px;
}

.nav-menu {
    position: relative;
    display: flex;
    list-style: none;
    gap: 20px;
    padding: 0;
    margin: 0;
}

.nav-menu li {
    position: relative;
    padding: 5px 10px;
    cursor: pointer;
    color: #fff;
    transition: color 0.3s ease;
}

.nav-menu li.active {
    color: #FFC107;
}

.nav-menu li::after {
    content: "";
    position: absolute;
    bottom: -7px;
    left: 50%;
    width: 22px;
    height: 4px;
    background: #FFC107;
    border-radius: 3px;
    transform: translateX(-50%);
    opacity: 0;
    transition: all 0.3s ease;
}

.nav-menu li.active::after {
    opacity: 1;
}

.nav-menu li:hover {
    color: #FFC107;
}

.nav-menu li:hover::after {
    width: 30px;
    height: 6px;
}

.action-button {
    display: flex;
    width: 120px;
    border: 1px solid #FFC107;
    color: #FFC107;
    background-color: #333;
    border-radius: 5px;
    padding: 5px 0px;
    cursor: pointer;
    font-weight: bold;
    justify-content: center;
    align-items: center;
    position: relative;
    overflow: hidden;
    transition: all 0.3s ease;
}

.action-button:hover {
    background-color: #444;
    transform: scale(1.05);
}

.btn-icon {
    width: 15px;
    height: 15px;
    transition: transform 0.3s ease;
}

.action-button span {
    transition: color 0.3s ease, transform 0.3s ease;
}

.action-button span {
    font-size: 14px;
}

.action-button:hover span {
    color: #FFC107;
}

.action-button:active {
    transform: scale(0.95);
}

@keyframes pulse {
    0% {
        transform: scale(1);
    }

    50% {
        transform: scale(1.2);
    }

    100% {
        transform: scale(1);
    }
}

.btn-icon {
    width: 15px;
    height: 15px;
    /* margin-top: 2px; */
    margin-right: 10px;
}

.action-button span {
    text-align: center;
}

.content-area {
    width: 100%;
    gap: 20px;
    padding: 20px;
    height: auto;
    overflow: hidden;
}

.empty-state {
    margin: 0 auto;
    margin-top: 150px;
    text-align: center;
    padding: 50px 0;
}

.empty-state p {
    font-size: 28px;
    color: #a29999;
}

.empty-icon {
    width: 100px;
    margin-bottom: 20px;

}

.pagination-bottom {
    display: flex;
    justify-content: center;
    position: fixed;
    left: 50%;
    transform: translateX(-50%);
    bottom: 20px;
    width: 100%;
}

.create-button {
    background: linear-gradient(to right, #ff7e5f, #feb47b);
    color: #fff;
    border: none;
    border-radius: 20px;
    padding: 10px 20px;
    cursor: pointer;
    width: 200px;
}

.item-card-container {
    width: 100%;
    height: 100%;
    overflow: visible;
}

.item-card {
    max-width: 271px;
    max-height: 186px;
    height: 186px;
    margin: 10px;
    border-radius: 6px;
    float: left;
    z-index: 0;
    position: relative;
    cursor: pointer;
    overflow: hidden;
    transition: all 0.3s;

}

.item-box {
    width: 100%;
    height: 100%;
}

.item-card:hover {
    outline: 1px solid #6c63ff;
    outline-offset: 8px;
    transition: all 0.3s;
    transform: scale(1.05);

}

.item-works-select {
    position: absolute;
    top: 10px;
    left: 10px;
    width: 30px;
    height: 30px;
    border-radius: 4px;
    border: 2px solid #9F58FF;
    backdrop-filter: blur(4px);
    cursor: pointer;
    /* box-sizing: border-box; */
    text-align: center;
    padding-top: 5px;
    z-index: 2;
    display: none;
}

.item-card-img {
    position: relative;
}

.item-card-img img {
    /* width: 100%;
    height: 100%; */
    width: 100%;
    height: 156px;
    border-radius: 6px;
    position: relative;
}

.text-copy {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 77px;
    height: 20px;
    background: linear-gradient(135deg, #372492 0%, #8E237E 76%, #883619 100%);
    border-radius: 0 5px 0 5px;
    text-align: center;
    line-height: 20px;
    font-size: 12px;
    color: #FFFFFF;
    cursor: pointer;
    transition: .2s;
    margin-top: 1px;
    opacity: 0;
    visibility: hidden;
    z-index: 1;
}

.text-copy:hover {
    background: linear-gradient(90deg, #714AFF 0%, #B620E0 52%, #FF601C 100%);
}

.item-card:hover .text-copy {
    opacity: 1;
    visibility: visible;
}

.item-card:hover .aigc-works-prompts-copy {
    opacity: 1;
    visibility: visible;
}

.item-card:hover .item-card-title {
    height: auto;
}

.item-card:hover .item-card-btn {
    opacity: 1;
    visibility: visible;
}

.item-card-title {
    position: relative;
    margin-top: 8px;
    height: 0;
    transition: .5s;
    overflow: hidden;
    font-size: 13px;
    color: #999999;
    display: -webkit-box;
    /* -webkit-box-orient: vertical; */
    text-align: justify;
}

.work-btn {
    position: relative;
    width: 30px;
    height: 30px;
    text-align: center;
    line-height: 30px;
    background: rgba(0, 0, 0, 0.3);
    backdrop-filter: blur(4px);
    transition: .2s;
}

.work-btn img {
    width: 15px;
    height: 15px;
}

.work-btn:hover {
    background: rgba(0, 0, 0, 0.5);
}

.item-card-btn {
    position: absolute;
    top: 10px;
    right: 10px;
    border-radius: 4px;
    cursor: pointer;
    opacity: 0;
    visibility: hidden;
    transition: .2s;
    z-index: 2;
}

.work-btn .item-card-btn::after {
    content: "";
    position: absolute;
    bottom: 0;
    left: 50%;
    width: 17px;
    height: 1px;
    background: rgba(255, 255, 255, .2);
    transform: translateX(-50%);
}

.delete-modal {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
}

.modal-content {
    background: #2c2c2c;
    padding: 20px 30px;
    border-radius: 10px;
    text-align: center;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
    color: #fff;
    max-width: 400px;
    width: 90%;
}

.modal-icon img {
    width: 50px;
    height: 50px;
    margin-bottom: 20px;
}

.modal-text {
    font-size: 16px;
    margin-bottom: 20px;
}

.modal-actions {
    display: flex;
    justify-content: space-around;
    gap: 5px;
}

.confirm-button {
    background: linear-gradient(90deg, #ff7e5f, #feb47b);
    color: #fff;
    border: none;
    border-radius: 20px;
    padding: 5px 30px;
    cursor: pointer;
    font-weight: bold;
}

.cancel-button {
    background: #444;
    color: #fff;
    border: none;
    border-radius: 20px;
    padding: 5px 30px;
    cursor: pointer;
}

.toast-message {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background-color: rgba(68, 68, 68, 0.9);
    color: #fff;
    padding: 15px 30px;
    border-radius: 10px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
    z-index: 1000;
    font-size: 16px;
    opacity: 0;
    visibility: hidden;
    transition: opacity 0.3s ease-in-out, visibility 0.3s ease-in-out;
}

.toast-message[data-show="true"] {
    opacity: 1;
    visibility: visible;
}

.clearfix:after {
    content: '.';
    clear: both;
    display: block;
    height: 0;
    visibility: hidden;
    font-size: 0;
    line-height: 0;
}

.image-preview-dialog {
    text-align: center;
}

.preview-image {
    max-width: 100%;
    max-height: 70vh;
    margin: 0 auto;
    display: block;
    border-radius: 8px;
}

.checkbox-wrapper-4 * {
    box-sizing: border-box;
}

.checkbox-wrapper-4 .cbx {
    -webkit-user-select: none;
    position: absolute;
    user-select: none;
    cursor: pointer;
    padding: 8px 8px;
    border-radius: 6px;
    overflow: hidden;
    transition: all 0.2s ease;
    display: inline-block;
    z-index: 10;
}

.checkbox-wrapper-4 .cbx:not(:last-child) {
    margin-right: 6px;
}

.checkbox-wrapper-4 .cbx:hover {
    background: rgba(0, 119, 255, 0.06);
}

.checkbox-wrapper-4 .cbx span {
    float: left;
    vertical-align: middle;
    transform: translate3d(0, 0, 0);
}

.checkbox-wrapper-4 .cbx span:first-child {
    position: relative;
    width: 18px;
    height: 18px;
    border-radius: 4px;
    transform: scale(1);
    border: 1px solid #cccfdb;
    transition: all 0.2s ease;
    box-shadow: 0 1px 1px rgba(0, 16, 75, 0.05);
}

.checkbox-wrapper-4 .cbx span:first-child svg {
    position: absolute;
    top: 3px;
    left: 2px;
    fill: none;
    stroke: #fff;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-dasharray: 16px;
    stroke-dashoffset: 16px;
    transition: all 0.3s ease;
    transition-delay: 0.1s;
    transform: translate3d(0, 0, 0);
}

.checkbox-wrapper-4 .cbx span:last-child {
    padding-left: 8px;
    line-height: 18px;
}

.checkbox-wrapper-4 .cbx:hover span:first-child {
    border-color: #FFC107;
}

.checkbox-wrapper-4 .inp-cbx {
    position: absolute;
    visibility: hidden;
}

.checkbox-wrapper-4 .inp-cbx:checked+.cbx span:first-child {
    background: #FFC107;
    border-color: #FFC107;
    animation: wave-4 0.4s ease;
}

.checkbox-wrapper-4 .inp-cbx:checked+.cbx span:first-child svg {
    stroke-dashoffset: 0;
}

.checkbox-wrapper-4 .inline-svg {
    position: absolute;
    width: 0;
    height: 0;
    pointer-events: none;
    user-select: none;
}

@media screen and (max-width: 640px) {
    .checkbox-wrapper-4 .cbx {
        width: 100%;
        display: inline-block;
    }
}

@-moz-keyframes wave-4 {
    50% {
        transform: scale(0.9);
    }
}

@-webkit-keyframes wave-4 {
    50% {
        transform: scale(0.9);
    }
}

@-o-keyframes wave-4 {
    50% {
        transform: scale(0.9);
    }
}

@keyframes wave-4 {
    50% {
        transform: scale(0.9);
    }
}

.action-footer {
    width: 300px;
    position: absolute;
    /* bottom: 50px; */
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    gap: 10px;
    padding: 10px 20px;
    border-radius: 30px;
    z-index: 100;
    background-color: #333;
}

.action-footer-button {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;

}

.action-public {
    flex: 1;
    text-align: center;
    padding: 10px 15px;
    background-color: #444;
    color: #fff;
    border-radius: 20px;
    transition: all 0.3s ease;
    cursor: pointer;
    margin: 0 5px;
    background: transparent;
    border: none;
}

.action-public:hover {
    color: #FFC107;
}

.empty-state {
    display: flex;
    justify-content: center;
    color: #a29999;
    font-size: 18px;
    font-weight: bold;
}

:deep(.el-pagination.is-background .el-pager li:not(.is-disabled).is-active) {
    background-color: #FFC107 !important;
    transition: all 0.3s;
    color: #01133c;
}

.content-area {
    transition: opacity 0.5s ease-in-out;
}

.content-area[v-show="false"] {
    opacity: 0;
}

.aigc-works-prompts-copy {
    position: absolute;
    bottom: 10px;
    left: 0;
    width: 77px;
    height: 20px;
    background: #e2c261;
    border-radius: 0 5px 0 5px;
    text-align: center;
    font-size: 12px;
    color: #FFFFFF;
    cursor: pointer;
    transition: all 0.3s;
    opacity: 0.6;
    visibility: hidden;
    z-index: 1;
}

.aigc-works-prompts-copy:hover {
    transition: all 0.3s;
    background: #ffc107;
}

:deep(.el-pager li:hover) {
    color: #ffc107;
}

:deep(.action-footer) {
    bottom: 10%;
}

:deep(.el-pagination button:hover) {
    color: #ffc107;
}
</style>
