<template>
    <div class="dashboard">
        <!-- 顶部信息 -->
        <div class="header" style="height: 10%;">
            <div class="info">
                <img src="/src/assets/images/page_unit/coin.png" alt="颜料图标" class="icon" />
                <span class="text">我的金币：<strong>{{ coins }}</strong> 个</span>
                <!-- <span class="extra-info">获赠金币：{{ giftedPaint }}</span> -->
            </div>
        </div>

        <!-- 主内容区域 -->
        <div class="main-content" style="height: 60%;">
            <!-- 左侧任务区域 -->
            <div class="task-section">
                <h3 class="section-title">
                    <i class="el-icon-trophy"></i> 每日任务
                </h3>
                <div class="tasks">
                    <div v-for="task in tasks" :key="task.id" class="task">
                        <div class="left">
                            <div class="task-info">
                                <span class="task-title">{{ task.name }}</span>
                                <br />
                                <span class="reward">+ {{ task.reward }} 金币</span>
                            </div>
                        </div>
                        <div class="right">
                            <el-button :disabled="task.completed" size="small" class="task-button"
                                :style="task.completed ? 'color:#fff' : null" @click="completeTask(task)">
                                {{ task.completed ? "已完成" : task.action }}
                            </el-button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 右侧明细区域 -->
            <div class="details-section" v-infinite-scroll="loadMore" infinite-scroll-disabled="handleTableScroll"
                infinite-scroll-distance="10" style="overflow-y: auto;">
                <h3 class="section-title">
                    <i class="el-icon-document"></i> 金币明细
                </h3>
                <el-table :data="paintDetails" border style="width: 100%; height:calc(100vh - 390px);" class="scrollTable"
                    :scrollbar-always-on="true">
                    <el-table-column prop="created_at" label="创建时间" align="center" :scrollbar-always-on="true">
                        <template #default="scope">
                            {{ formatDate(scope.row.created_at) }}
                        </template>
                    </el-table-column>
                    <el-table-column prop="detail" label="操作" align="center" />
                    <el-table-column prop="change" label="金币" align="center" />
                </el-table>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { History, getInfo, coinsCheck, IsChecked, coinDetail } from '@/api/user.js'
import { ElMessage, ElNotification } from 'element-plus';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();
const paidPaint = ref(0);
const totalItems = ref(0);
const currentPage = ref(1); // 当前页
const paintCount = ref(10);
const giftedPaint = ref(10);
const totalPages = ref(1); // 总页数（从后端获取）
const coins = ref(0)
const scrollTableDom = ref("");
const check = ref(false)
const tasks = ref([
    { id: 1, name: "每日登录", reward: 10, remaining: 1, completed: false, action: "去完成 (0/1)" },
    // { id: 2, name: "进行作品分享", reward: 1, remaining: 2, completed: false, action: "去完成 (0/2)", click: 'none' },
    // { id: 3, name: "公开画作", reward: 1, remaining: 2, completed: false, action: "去完成 (0/2)", click: 'none' },
    // { id: 4, name: "点赞他人作品", reward: 1, remaining: 1, completed: false, action: "去完成 (0/1)", click: 'none' },
]);

const paintDetails = ref([
]);

const loadMore = async () => {
    if (currentPage.value >= totalPages.value) return;

    try {
        const res = await History("coin", currentPage.value + 1);
        if (res.data.data) {
            paintDetails.value.push(...res.data.data); // 追加新数据
            currentPage.value += 1;
            totalPages.value = res.data.total_page; // 更新总页数
        }
    } catch (error) {
        console.error("数据加载失败:", error);
    } finally {
    }
};

const completeTask = async (task) => {
    if (task.click) {
        ElNotification({
            title: 'Error',
            message: '前方的世界暂未开放以后再来探索吧',
            type: 'error',
        })
        return;
    }
    if (task.remaining > 0) {
        // 减少剩余完成次数
        task.remaining--;

        // 增加金币和奖励
        coins.value += task.reward;
        giftedPaint.value += task.reward;

        // 更新任务完成状态
        if (task.remaining === 0) {
            task.completed = true;
            task.action = "已完成";
            const res = await coinsCheck()
            const { data } = await getInfo()
            authStore.changeCoins(data.coin)
            localStorage.setItem('isCheck', 1)

        } else {
            task.action = `去完成 (${2 - task.remaining}/2)`;
        }

        // 将完成任务的记录添加到颜料明细中
        paintDetails.value.unshift({
            created_at: new Date().toISOString(), // 当前时间
            detail: `完成任务：${task.name}，获赠 ${task.reward} 金币`,
            change: `+${task.reward}`, // 金币变化
        });

        ElMessage.success(`任务 "${task.name}" 已完成一次，获得 ${task.reward} 金币！`);
    }
};


const formatDate = (dateString) => {
    const options = { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" };
    return new Date(dateString).toLocaleString("zh-CN", options);
};

const loadPaintDetails = async (page) => {
    try {
        const res = await History('coin', page);
        // console.log(res);

        paintDetails.value = res.data.data; // 更新表格数据
        totalItems.value = res.data.total_count * 16; // 设置总条目数
        totalPages.value = res.data.total_page
    } catch (error) {
        console.error("数据加载失败:", error);
    }
};

const handleTableScroll = (event) => {
    const table = event.target;
    const scrollPosition =
        table.scrollHeight - table.scrollTop - table.clientHeight;

    if (scrollPosition <= 5) {
        currentPage.value += 1
        throttle(loadMore(currentPage.value), 1000)
    }
};

onMounted(async () => {
    const coinsItem = await coinDetail()
    const Check = localStorage.getItem('isCheck')
    if (Check) {
        tasks.value[0].completed = true
    }
    const res = await getInfo()
    if (res.data.is_vip) {
        tasks.value[0].reward = coinsItem.data.vip['check-in']
    } else {
        tasks.value[0].reward = coinsItem.data.nvip['check-in']
    }
    const checkcoins = await IsChecked()
    if (checkcoins.checked_in) {
        tasks.value[0].completed = true
    } else {
        tasks.value[0].completed = false
    }
    coins.value = res.data.coin
    loadPaintDetails(1);
    scrollTableDom.value = document.querySelector(
        ".scrollTable .el-table__body-wrapper .el-scrollbar__wrap"
    );
    scrollTableDom.value.addEventListener("scroll", handleTableScroll);
});
onUnmounted(() => {
    scrollTableDom.value = document.querySelector(
        ".scrollTable .el-table__body-wrapper .el-scrollbar__wrap"
    );
    scrollTableDom.value.removeEventListener("scroll", handleTableScroll);

});

const load = (async () => {
    currentPage.value = currentPage.value + 1
    loadPaintDetails(currentPage.value)
})
function throttle (fn, time) {
    //3. 通过闭包保存一个 "节流阀" 默认为false
    let temp = false;
    return function () {
        //8.触发事件被调用 判断"节流阀" 是否为true  如果为true就直接trurn出去不做任何操作
        if (temp) {
            return;
        } else {
            //4. 如果节流阀为false  立即将节流阀设置为true
            temp = true; //节流阀设置为true
            //5.  开启定时器
            setTimeout(() => {
                //6. 将外部传入的函数的执行放在setTimeout中
                fn.apply(this, arguments);
                //7. 最后在setTimeout执行完毕后再把标记'节流阀'为false(关键)  表示可以执行下一次循环了。当定时器没有执行的时候标记永远是true，在开头被return掉
                temp = false;
            }, time);
        }
    };
}

</script>
<style scoped>
.dashboard {
    padding: 20px;
    background: #444;
    color: #fff;
    font-family: Arial, sans-serif;
    height: 100%;
}

:deep(.cell) {
    text-align: center;
}

.header {
    display: flex;
    align-items: center;
    margin-bottom: 20px;
    width: 100%;
    height: 70px;
    background: url(/src/assets/images/myCombo-bg.png) no-repeat;
    background-size: 100% 100%;
    float: left;
    border-radius: 10px;
    border: 2px solid #ffc107;
    transition:all 0.3s;
}
.header:hover{
    transform: scale(1.01);
    transition: all 0.5s;
    box-shadow: rgba(225, 234, 102, 0.25) 0px 13px 27px -5px, rgba(239, 226, 90, 0.3) 0px 8px 16px -8px;
}
.info {
    display: flex;
    align-items: center;
    gap: 10px;
}

.icon {
    width: 40px;
    height: 40px;
    margin-left: 20px;
}

.text {
    font-size: 18px;
}

.extra-info {
    font-size: 14px;
    color: #aaa;
}

.buy-button {
    margin-left: 20px;
    background: linear-gradient(90deg, #f3904f, #f9d423);
    border: none;
    color: #fff;
    font-weight: bold;
    border-radius: 20px;
    padding: 8px 32px;
}

.task-section {
    margin-bottom: 30px;
}

.section-title {
    font-size: 18px;
    margin-bottom: 10px;
}

.tasks {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
}

.task {
    display: flex;
    justify-content: space-between;
    flex-grow: 4;
    align-items: center;
    background: url(/src/assets/images/myCombo-bg.png);
    padding: 15px;
    width: 250px;
    text-align: center;
    border-radius: 10px;
    border: 2px solid #ffc107;
    transition: all 0.5s;

}
.task:hover{
    transform: scale(1.01);
    transition: all 0.5s;
    box-shadow: rgba(225, 234, 102, 0.25) 0px 13px 27px -5px, rgba(239, 226, 90, 0.3) 0px 8px 16px -8px;
}

.task-info {
    font-size: 14px;
}
.task-title{
    font-weight: bolder; 
}
.reward {
    float: left;
    color: #fff;
}

.task-button {
    width: 100%;
    background: #333;
    padding: 10px 20px;
    border-radius: 4px;
    border: 1px solid #333;
    color: #e5ad20;
    text-align: center;
    cursor: pointer;
    transition: 0.2s;
}

.el-table {
    --el-table-border-color: transparent;
    --el-table-border: none;
    --el-table-text-color: #bdbdbe;
    --el-table-header-text-color: #bdbdbe;
    --el-table-row-hover-bg-color: transparent;
    --el-table-current-row-bg-color: transparent;
    --el-table-header-bg-color: transparent;
    --el-table-bg-color: transparent;
    --el-table-tr-bg-color: transparent;
    --el-table-expanded-cell-bg-color: transparent;
}

.el-table {
    background-color: #333;
    border-radius: 8px;
}

.el-table__row {
    border-bottom: 1px solid red;
}

.details-section {
    display: flex;
    flex-direction: column;
    max-height: 1400px;
    overflow-y: auto;
}

.loading-indicator,
.no-more-data {
    text-align: center;
    margin: 10px 0;
    color: #888;
}
</style>