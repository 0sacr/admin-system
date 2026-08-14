<template>
  <div class="page-header">
    <div class="page-head-left">
      <h1 class="page-title">{{ title }}</h1>
      <p v-if="sub" class="page-sub mono">{{ sub }}</p>
    </div>
    <div class="page-head-right">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  sub?: string
}>()
</script>

<style scoped lang="scss">
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 20px;
}
.page-title {
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--text-primary);
  line-height: 1.2;
}
.page-sub {
  font-size: 12px;
  color: var(--text-tertiary);
  margin-top: 6px;
  letter-spacing: 0.08em;
}
.page-head-right {
  display: flex;
  gap: 10px;
}
</style>
