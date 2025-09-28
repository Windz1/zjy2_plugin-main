<script setup>
import {onMounted, ref} from 'vue';
import NavBar from '@components/navbar/NavBar.vue';
import {useNavBarStore} from "@/store/navbar/index.js";
import {getInfo, login} from "@/api/login.js";


/* ----------------------------------------- 初始化登陆    ----------------------------------------- */
onMounted(() => {
  login()
  // 获取个人信息
  getInfo()
})

/* ----------------------------------------- 顶部导航栏配置 ----------------------------------------- */

// 初始化的位置
const top = ref(100);
const left = ref(250);

// 顶部导航栏Store
const navBarStore = useNavBarStore()

// 拖动事件处理
const onDragging = (position) => {
  top.value = position.top;
  left.value = position.left;
};


/* ----------------------------------------- 内容部分配置 ----------------------------------------- */
// 加载动画
const isLoading = ref(false);

const toggleLoading = (status) => {
  isLoading.value = status;
};
</script>

<template>
  <div :style="{ top: top + 'px', left: left + 'px' }" class="container">
    <!-- 顶部导航栏 -->
    <NavBar :left="left" :top="top" @dragging="onDragging"/>

    <!-- 内容区域 -->
    <div v-if="!navBarStore.toggleMinimize" v-loading="isLoading" class="content-area"
         element-loading-background="rgba(0, 0, 0, 0.5)" element-loading-text="加载中...">
      <router-view @toggle-loading="toggleLoading"/>
    </div>
  </div>
</template>


<style scoped>
.container {
  position: absolute;
  max-width: 700px;
  background-color: #fff;
  border: 1px solid #ddd;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  z-index: 9999;
  border-radius: 25px;
}

.content-area {
  padding: 10px;
  //background-color: #fafafa;
  background: rgb(245, 245, 247);
  max-height: 540px;
  min-height: 343px;
  height: 343px;
  //height: 300px;
  overflow-y: scroll;
  border-radius: 0 0 25px 25px;
}
</style>
