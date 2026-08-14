<template>
  <div class="not-found">
    <div class="nf-code">404</div>
    <p class="nf-text mono">PAGE NOT FOUND</p>
    <p class="nf-sub">您访问的页面不存在或已被移除</p>
    <button class="back-btn" @click="router.push('/')">返回首页</button>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
const router = useRouter()
</script>

<style scoped lang="scss">
.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 70vh;
  text-align: center;
}
.nf-code {
  font-family: var(--font-display);
  font-size: 120px;
  font-weight: 700;
  color: var(--accent);
  line-height: 1;
  letter-spacing: -0.04em;
}
.nf-text {
  margin-top: 16px;
  font-size: 14px;
  color: var(--text-tertiary);
  letter-spacing: 0.15em;
}
.nf-sub {
  margin-top: 8px;
  font-size: 13px;
  color: var(--text-secondary);
}
.back-btn {
  margin-top: 28px;
  padding: 10px 24px;
  background: var(--accent);
  color: #050505;
  font-size: 13px;
  font-weight: 600;
  border-radius: var(--radius-sm);
  transition: all var(--duration-fast) var(--ease);
  &:hover {
    background: var(--accent-hover);
    transform: scale(1.02);
  }
}
</style>
