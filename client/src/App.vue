<script setup>
import { useRoute } from 'vue-router'
import { computed, ref, onMounted, onUnmounted } from 'vue'
import cursorImg from './assets/image/cursor.png'

const route = useRoute()
const pageTitle = computed(() => route.meta?.title || '发票管理')

const cursorX = ref(-100)
const cursorY = ref(-100)
const isClicking = ref(false)
const bubbles = ref([])
let bubbleId = 0
let lastBubbleTime = 0

function onMouseMove(e) {
  cursorX.value = e.clientX
  cursorY.value = e.clientY

  const now = Date.now()
  if (now - lastBubbleTime < 120) return
  lastBubbleTime = now

  const id = bubbleId++
  const size = 25 + Math.random() * 30
  const offsetX = (Math.random() - 0.5) * 20
  const offsetY = (Math.random() - 0.5) * 20
  const drift = (Math.random() - 0.5) * 40
  const rise = 30 + Math.random() * 40

  bubbles.value.push({
    id,
    x: e.clientX + offsetX,
    y: e.clientY + offsetY,
    size,
    drift,
    rise
  })

  setTimeout(() => {
    bubbles.value = bubbles.value.filter(b => b.id !== id)
  }, 2000)
}

function onMouseDown() {
  isClicking.value = true
}

function onMouseUp() {
  isClicking.value = false
}

onMounted(() => {
  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('mousedown', onMouseDown)
  window.addEventListener('mouseup', onMouseUp)
})

onUnmounted(() => {
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('mousedown', onMouseDown)
  window.removeEventListener('mouseup', onMouseUp)
})
</script>

<template>
  <div class="layout-container">
    <!-- 侧边栏 -->
    <div class="sidebar">
      <div class="logo">
        <el-icon :size="26"><Tickets /></el-icon>
        发票智能管理
      </div>
      <el-menu
        :default-active="$route.path"
        router
        background-color="transparent"
        text-color="rgba(255, 255, 255, 0.8)"
        active-text-color="#FFFFFF"
      >
        <el-menu-item index="/">
          <el-icon><Upload /></el-icon>
          <span>发票上传</span>
        </el-menu-item>
        <el-menu-item index="/query">
          <el-icon><Search /></el-icon>
          <span>发票查询</span>
        </el-menu-item>
        <el-menu-item index="/statistics">
          <el-icon><DataAnalysis /></el-icon>
          <span>发票统计</span>
        </el-menu-item>
      </el-menu>
    </div>

    <!-- 主内容区 -->
    <div class="main-content">
      <div class="page-header">{{ pageTitle }}</div>
      <div class="page-body">
        <router-view />
      </div>
    </div>
    <!-- 泡泡拖尾 -->
    <div
      v-for="b in bubbles"
      :key="b.id"
      class="bubble"
      :style="{
        left: b.x + 'px',
        top: b.y + 'px',
        width: b.size + 'px',
        height: b.size + 'px',
        '--drift': b.drift + 'px',
        '--rise': '-' + b.rise + 'px'
      }"
    />
    <!-- 鼠标跟随图标 -->
    <img
      :src="cursorImg"
      class="cursor-follower"
      :class="{ clicking: isClicking }"
      :style="{ left: cursorX + 'px', top: cursorY + 'px' }"
    />
  </div>
</template>

<style scoped>
.el-menu {
  border-right: none;
  padding-top: 12px;
}
.el-menu-item {
  margin: 8px 16px;
  border-radius: 10px;
  height: 64px;
  line-height: 64px;
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
}
.el-menu-item:hover {
  background-color: rgba(255, 255, 255, 0.2) !important;
}
.el-menu-item.is-active {
  background-color: rgba(255, 255, 255, 0.25) !important;
}
.cursor-follower {
  position: fixed;
  width: 70px;
  height: 70px;
  object-fit: contain;
  pointer-events: none;
  z-index: 9999;
  transform: translate(-50%, -50%);
  opacity: 0.9;
  transition: opacity 0.1s, transform 0.1s;
}
.cursor-follower.clicking {
  opacity: 1;
  transform: translate(-50%, -50%) scale(0.85);
}
.bubble {
  position: fixed;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.8), rgba(232, 103, 125, 0.4));
  border: 1px solid rgba(255, 200, 210, 0.6);
  pointer-events: none;
  z-index: 9998;
  animation: bubble-float 2s ease-out forwards;
}
@keyframes bubble-float {
  0% {
    opacity: 0.9;
    transform: translate(-50%, -50%) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(calc(-50% + var(--drift)), calc(-50% + var(--rise))) scale(0.3);
  }
}
</style>
