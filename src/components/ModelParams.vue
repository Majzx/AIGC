<template>
    <div id="model-params">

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

        <div id="options" class="mt-2 mb-2 scrollable">

            <div id="introduction" class="d-flex p-2 overflow-hidden rounded text-white">
                <div id="face" class="flex-grow-0">
                    <img src="https://www.midjourny.cn/images/aiTools/face.png" alt="你好">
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
                <textarea class="w-100 h-75" v-model="description" :placeholder="placeholder"></textarea>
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

            <!-- <test/> -->
            <ImagePicker v-if="isImgToTxtFocus"  style="margin-top: 20px;"/>
            <div>
                <div class="mt-3 rounded bg-warning d-inline-block block"></div>
                <span class="ms-2 text-white">风格选择</span>
            </div>
            <div id="style">
                <LoraStylePicker :tabs="tabs" :items="items" @cardClick="handleCardClick" />
            </div>
            <div>
                <div class="mt-3 rounded bg-warning d-inline-block block"></div>
                <span class="ms-2 text-white">生成尺寸</span>
            </div>
            <ImageGrid :options="gridOptions"/>
        </div>
        
        <div id="submit" class="d-flex align-items-center justify-content-center border-top">
            <!-- <button type="button" class="btn btn-warning w-75 text-white">提交(消耗1金币)</button> -->
             "提交"
             <span>消耗1金币</span>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import LoraStylePicker from "@/components/LoraStylePicker.vue";
import ImagePicker from "@/components/ImagePicker.vue";
import ImageGrid from "@/components/ImageGrid.vue";

// 接收父组件传递的数据
const props = defineProps({
    asleep: Function,
    loader: Object,
});
const imagePickers = ref([1]);
const isTxtToImgFocus = ref(true);
const isImgToTxtFocus = ref(false);

const HandlerSectionClick = async (type) => {
    props.loader.fadeIn();
    await props.asleep(0.5);

    if (type == 'txtToImg') {
        isImgToTxtFocus.value = false;
        isTxtToImgFocus.value = true;
    } else if (type == 'ImgToTxt') {
        isImgToTxtFocus.value = true;
        isTxtToImgFocus.value = false;
    }

    props.loader.fadeOut();
};

// 功能介绍的文字
const introText = ref('Lorem ipsum dolor sit amet, consectetur adipisicing elit.');
// 输入框的功能描述内容
const placeholder = ref('Lorem ipsum dolor sit amet consectetur adipisicing elit. Delectus, suscipit?');
// 输入框的内容
const description = ref('');
// 输入框的字数限制
const maxWords = ref(150);
// 输入框的字数
const words = computed(() => description.value.length);

// 监听输入框的内容，如果超过字数限制，则截取
watch(description, (newVal) => {
    if (newVal.length > maxWords.value) {
        description.value = newVal.slice(0, maxWords.value);
    }
});

// 定义一个布尔值来决定是否悬浮在图片上
const isDelDescFocused = ref(false);
// 监听鼠标悬浮在图片上的事件，改变图片的 src
const delDescSrc = computed(() =>
    isDelDescFocused.value ? '/src/assets/images/page_unit/del_desc_focus.png' : '/src/assets/images/page_unit/del_desc.png'
);
const mouseMoveDescSrc = (isFocused) => {
    isDelDescFocused.value = isFocused;
};

// 风格选择器数据
const tabs = ref(["推荐", "七夕", "游戏", "女生", "男生", "动漫风"]);
const items = ref([
    { title: "默认动漫", image: "https://tse4-mm.cn.bing.net/th/id/OIP-C.EtMHmjz_pGRPERUlvq9FYQHaFj?rs=1&pid=ImgDetMain", category: "推荐" },
    { title: "默认写实", image: "https://tse4-mm.cn.bing.net/th/id/OIP-C.EtMHmjz_pGRPERUlvq9FYQHaFj?rs=1&pid=ImgDetMain", category: "推荐" },
    { title: "默认摄影", image: "https://tse4-mm.cn.bing.net/th/id/OIP-C.EtMHmjz_pGRPERUlvq9FYQHaFj?rs=1&pid=ImgDetMain", category: "七夕" },
    { title: "东方美女", image: "https://tse4-mm.cn.bing.net/th/id/OIP-C.EtMHmjz_pGRPERUlvq9FYQHaFj?rs=1&pid=ImgDetMain", category: "女生" },
    { title: "机械甲虫", image: "https://tse4-mm.cn.bing.net/th/id/OIP-C.EtMHmjz_pGRPERUlvq9FYQHaFj?rs=1&pid=ImgDetMain", category: "游戏" },
    { title: "人与自然", image: "https://tse4-mm.cn.bing.net/th/id/OIP-C.EtMHmjz_pGRPERUlvq9FYQHaFj?rs=1&pid=ImgDetMain", category: "推荐" },
]);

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
const handleCardClick = (item) => {
    // alert(`你选择了: ${item.title}`);
};
</script>

<style scoped>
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
}

#del-desc {
    height: 18px;
    transform: translateY(-1px);
}

#submit {
    height: 80px;
}

.scrollable {
    overflow: auto;
    padding-right: 4px;
}

.block {
    width: 4px;
    height: 18px;
    transform: translateY(3px);
    background-color: blueviolet;
}
.scrollable {
  overflow-y: auto;
  padding-right: 4px;
  max-height: calc(100vh - 224px);
}

.scrollable::-webkit-scrollbar {
  width: 8px;
}

.scrollable::-webkit-scrollbar-thumb {
  background-color: #888; /* 滚动条颜色 */
  border-radius: 4px;
}

.scrollable::-webkit-scrollbar-thumb:hover {
  background-color: #555;
}

.scrollable::-webkit-scrollbar-track {
  border-radius: 4px;   
}

</style>
