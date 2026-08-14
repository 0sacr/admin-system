<template>
  <div class="logo" :style="{ '--logo-size': size + 'px' }">
    <svg
      class="logo-mark"
      :width="size"
      :height="size"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <!-- 2x2 权限矩阵:右上角高亮 -->
      <rect x="3" y="3" width="11" height="11" rx="2" stroke="currentColor" stroke-width="1.5" />
      <rect x="18" y="3" width="11" height="11" rx="2" fill="var(--accent)" />
      <rect x="3" y="18" width="11" height="11" rx="2" stroke="currentColor" stroke-width="1.5" />
      <rect x="18" y="18" width="11" height="11" rx="2" stroke="currentColor" stroke-width="1.5" />
    </svg>
    <span v-if="withText" class="logo-text">
      <span class="logo-name">NEXUS</span>
      <span class="logo-sub">CONSOLE</span>
    </span>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: number
    withText?: boolean
  }>(),
  {
    size: 28,
    withText: true,
  },
)
</script>

<style scoped lang="scss">
.logo {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: var(--text-primary);
}
.logo-mark {
  color: var(--text-secondary);
  flex-shrink: 0;
}
.logo-text {
  display: flex;
  flex-direction: column;
  line-height: 1;
}
.logo-name {
  font-family: var(--font-mono);
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0.12em;
  color: var(--text-primary);
}
.logo-sub {
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.32em;
  color: var(--text-tertiary);
  margin-top: 3px;
}
</style>
