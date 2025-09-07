<template>
    <div class="grid-container">
      <div 
        v-for="option in options" 
        :key="option.id" 
        class="grid-item"
        :class="{ selected: selectedItem === option.id }"
        @click="selectItem(option.id,option.text)"
      >
        <img :src="getImagePath(option.image)" :alt="option.label" class="icon" />
        <p class="text">{{ option.text }}</p>
        <p class="label">{{ option.label }}</p>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref } from 'vue';
  
  // 接收父组件传递的数据
  defineProps({
    options: {
      type: Array,
      required: true
    },
  });
  
  // 当前选中的网格项
  const selectedItem = ref(null);
  const emits = defineEmits(['selectOptions']);
  // 处理点击事件
  const selectItem = (id,text) => {
    selectedItem.value = id;
    // console.log(text);
    emits('selectOptions',text)
  };
  
  // 动态获取图片路径
  const getImagePath = (imageName) => {
    return new URL(`../assets/images/${imageName}`, import.meta.url).href;
  };
  </script>
  
  <style scoped>
  .grid-container {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    padding: 12px;
  }
  
  .grid-item {
    width: 100%;
    height: 100px;
    text-align: center;
    background: #333;
    padding: 6px;
    border-radius: 4px;
    overflow: hidden;
    cursor: pointer;
    border: 2px solid transparent;
    display: flex;
    flex-direction: column;
    align-items: center;
    transition: all 0.3s;
  }
  
  .grid-item.selected {
    border-color: orange;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  }
  
  .grid-item img.icon {
    width: 36px;
    height: 40px;
  }
  
  .label {
    position: relative;
    font-size: 12px;
    color: #fff;
    bottom: 10px;
  }
  
  .text {
    margin-top: 2px;
    font-size: 12px;
    color: #aaa;
  }
  </style>
    