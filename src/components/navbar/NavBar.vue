<template>
  <div class="nav-bar" @mousedown="onMouseDown">
    <!-- 最小化按钮 -->
    <button class="ButtonStyle" style="background: rgb(255, 59, 48);"></button>
    <button class="ButtonStyle" style="background: rgb(255, 204, 0);" @click="toggleMinimize"></button>
    <button class="ButtonStyle" style="background: rgb(76, 217, 100);"></button>
  </div>
</template>

<script setup>
import { ref, onUnmounted } from 'vue';
import {useNavBarStore} from "@/store/navbar/index.js";

// 接收父组件传递的 `top` 和 `left` 属性
const props = defineProps({
  top: Number,
  left: Number
});

// 定义 `dragging` 和 `toggle-minimize` 事件
const emit = defineEmits(['dragging', 'toggle-minimize']);

const isDragging = ref(false);
let startX = 0;
let startY = 0;

const navBarStore = useNavBarStore()

// 最小化按钮事件
const toggleMinimize = () => {
  navBarStore.toggleMinimize = !navBarStore.toggleMinimize
};

const onMouseDown = (event) => {
  isDragging.value = true;
  startX = event.clientX - props.left;
  startY = event.clientY - props.top;
  document.addEventListener('mousemove', onMouseMove);
  document.addEventListener('mouseup', onMouseUp);
};

const onMouseMove = (event) => {
  if (isDragging.value) {
    const newLeft = event.clientX - startX;
    const newTop = event.clientY - startY;
    emit('dragging', { left: newLeft, top: newTop });
  }
};

const onMouseUp = () => {
  isDragging.value = false;
  document.removeEventListener('mousemove', onMouseMove);
  document.removeEventListener('mouseup', onMouseUp);
};

// 在组件卸载时移除事件监听器
onUnmounted(() => {
  document.removeEventListener('mousemove', onMouseMove);
  document.removeEventListener('mouseup', onMouseUp);
});
</script>

<style scoped>
.nav-bar {
  //background-color: #f1f1f1;
  padding: 10px;
  cursor: grab;
  display: flex;
  justify-content: left;
  align-items: center;
  border-radius: 25px 25px 0 0;
  background: rgb(255, 255, 255);
  height: 50px;
}

.ButtonStyle{
  margin: 4px;
  width: 20px;
  height: 20px;
  left: 50px;
  right: 631px;
  top: 17px;
  bottom: 18px;
  border-radius: 25px;

  border: 0;
}
</style>
