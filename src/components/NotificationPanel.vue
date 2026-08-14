<template>
  <div class="notif-panel">
    <!-- 头部:标题 + 操作 -->
    <div class="notif-head">
      <div class="head-title">
        <span class="title-text">通知中心</span>
        <span v-if="unreadCount > 0" class="title-count mono">{{ unreadCount }}</span>
      </div>
      <div class="head-actions">
        <button
          class="action-btn cursor-target"
          :disabled="unreadCount === 0"
          @click="handleReadAll"
        >
          全部已读
        </button>
        <button
          class="action-btn danger cursor-target"
          :disabled="notifications.length === 0"
          @click="handleClear"
        >
          清空
        </button>
      </div>
    </div>

    <!-- 标签筛选 -->
    <div class="notif-tabs">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        class="tab-item cursor-target"
        :class="{ active: activeTab === tab.key }"
        @click="activeTab = tab.key"
      >
        <span class="tab-label mono">{{ tab.label }}</span>
        <span v-if="tab.count > 0" class="tab-count mono">{{ tab.count }}</span>
      </button>
    </div>

    <!-- 列表 -->
    <div class="notif-list">
      <div v-if="loading" class="notif-loading">
        <i class="spinner"></i>
        <span class="mono">加载中</span>
      </div>

      <div v-else-if="filteredList.length === 0" class="notif-empty">
        <el-icon class="empty-icon"><BellFilled /></el-icon>
        <p class="empty-text mono">暂无通知</p>
      </div>

      <div
        v-else
        v-for="item in filteredList"
        :key="item.id"
        class="notif-item"
        :class="{ unread: !item.read }"
        @click="handleRead(item)"
      >
        <div class="item-icon" :class="`type-${item.type}`">
          <el-icon><component :is="typeIcon(item.type)" /></el-icon>
        </div>
        <div class="item-body">
          <div class="item-top">
            <span class="item-title">{{ item.title }}</span>
            <span v-if="!item.read" class="unread-dot"></span>
          </div>
          <p class="item-content">{{ item.content }}</p>
          <div class="item-foot">
            <span class="item-type mono">{{ typeLabel(item.type) }}</span>
            <span class="item-time mono">{{ item.time }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import {
  getNotifications,
  readNotification,
  readAllNotifications,
  clearNotifications,
} from '@/api'
import type { Notification, NotificationType } from '@/mock/data'

const notifications = ref<Notification[]>([])
const loading = ref(false)
const activeTab = ref<'all' | 'unread'>('all')

const tabs = computed(() => [
  { key: 'all' as const, label: '全部', count: notifications.value.length },
  { key: 'unread' as const, label: '未读', count: unreadCount.value },
])

const unreadCount = computed(() => notifications.value.filter((n) => !n.read).length)

const filteredList = computed(() => {
  if (activeTab.value === 'unread') return notifications.value.filter((n) => !n.read)
  return notifications.value
})

function typeIcon(type: NotificationType) {
  const map: Record<NotificationType, string> = {
    system: 'Monitor',
    task: 'Checked',
    permission: 'Key',
    security: 'Warning',
  }
  return map[type]
}

function typeLabel(type: NotificationType) {
  const map: Record<NotificationType, string> = {
    system: 'SYSTEM',
    task: 'TASK',
    permission: 'PERMISSION',
    security: 'SECURITY',
  }
  return map[type]
}

async function load() {
  loading.value = true
  try {
    notifications.value = await getNotifications()
  } finally {
    loading.value = false
  }
}

async function handleRead(item: Notification) {
  if (item.read) return
  try {
    await readNotification(item.id)
    item.read = true
  } catch {
    /* 错误已由拦截器提示 */
  }
}

async function handleReadAll() {
  if (unreadCount.value === 0) return
  await readAllNotifications()
  notifications.value.forEach((n) => (n.read = true))
  ElMessage.success('已全部标记为已读')
}

async function handleClear() {
  if (notifications.value.length === 0) return
  await clearNotifications()
  notifications.value = []
  ElMessage.success('通知已清空')
}

const emit = defineEmits<{ (e: 'update', unread: number): void }>()

watch(unreadCount, (v) => emit('update', v), { immediate: true })

onMounted(load)
</script>

<style scoped lang="scss">
.notif-panel {
  width: 360px;
  background: var(--bg-elevated);
  border-radius: var(--radius-md);
  overflow: hidden;
}

// 头部
.notif-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px 12px;
  border-bottom: 1px solid var(--border-default);
}
.head-title {
  display: flex;
  align-items: center;
  gap: 8px;
}
.title-text {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}
.title-count {
  font-size: 11px;
  color: var(--accent);
  background: var(--accent-soft);
  padding: 1px 7px;
  border-radius: 999px;
  line-height: 1.5;
}
.head-actions {
  display: flex;
  gap: 4px;
}
.action-btn {
  font-size: 11px;
  color: var(--text-tertiary);
  padding: 4px 8px;
  border-radius: var(--radius-sm);
  transition: all var(--duration-fast) var(--ease);
  letter-spacing: 0.02em;
  &:hover:not(:disabled) {
    color: var(--text-primary);
    background: var(--bg-hover);
  }
  &.danger:hover:not(:disabled) {
    color: var(--danger);
  }
  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
}

// 标签
.notif-tabs {
  display: flex;
  gap: 4px;
  padding: 10px 16px;
  border-bottom: 1px solid var(--border-default);
}
.tab-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  color: var(--text-tertiary);
  transition: all var(--duration-fast) var(--ease);
  letter-spacing: 0.04em;
  &:hover {
    color: var(--text-secondary);
    background: var(--bg-hover);
  }
  &.active {
    color: var(--accent);
    background: var(--accent-soft);
  }
}
.tab-count {
  font-size: 10px;
  opacity: 0.85;
}

// 列表
.notif-list {
  max-height: 380px;
  overflow-y: auto;
  &::-webkit-scrollbar {
    width: 4px;
  }
  &::-webkit-scrollbar-thumb {
    background: var(--border-strong);
    border-radius: 2px;
  }
}

.notif-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 48px 0;
  color: var(--text-tertiary);
  font-size: 12px;
}
.spinner {
  width: 14px;
  height: 14px;
  border: 1.5px solid var(--border-strong);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}

.notif-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 56px 0;
  color: var(--text-tertiary);
}
.empty-icon {
  font-size: 28px;
  opacity: 0.4;
}
.empty-text {
  font-size: 12px;
  letter-spacing: 0.08em;
}

// 通知项
.notif-item {
  display: flex;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--border-subtle);
  cursor: pointer;
  transition: background var(--duration-fast) var(--ease);
  &:last-child {
    border-bottom: none;
  }
  &:hover {
    background: var(--bg-hover);
  }
  &.unread {
    .item-title {
      color: var(--text-primary);
      font-weight: 500;
    }
  }
}

.item-icon {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  font-size: 15px;
  border: 1px solid var(--border-default);
  background: var(--bg-panel);
  &.type-system { color: var(--info); }
  &.type-task { color: var(--warning); }
  &.type-permission { color: var(--accent); }
  &.type-security { color: var(--danger); }
}

.item-body {
  flex: 1;
  min-width: 0;
}
.item-top {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}
.item-title {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.4;
  flex: 1;
  min-width: 0;
}
.unread-dot {
  flex-shrink: 0;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 6px var(--accent-glow);
}
.item-content {
  font-size: 12px;
  color: var(--text-tertiary);
  line-height: 1.55;
  margin: 0 0 8px 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.item-foot {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 10px;
  letter-spacing: 0.08em;
}
.item-type {
  color: var(--text-tertiary);
}
.item-time {
  color: var(--text-disabled);
}
</style>
