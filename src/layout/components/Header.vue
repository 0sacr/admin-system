<template>
  <header class="header">
    <!-- 左:折叠 + 面包屑 -->
    <div class="header-left">
      <button class="collapse-btn cursor-target" @click="appStore.toggleSidebar">
        <el-icon><Fold v-if="!appStore.collapsed" /><Expand v-else /></el-icon>
      </button>
      <div class="breadcrumb mono">
        <span class="bc-root">/</span>
        <span class="bc-current">{{ currentTitle }}</span>
      </div>
    </div>

    <!-- 右:操作区 -->
    <div class="header-right">
      <!-- 通知 -->
      <el-popover
        placement="bottom-end"
        :width="360"
        trigger="click"
        popper-class="notif-popover"
        :show-arrow="false"
        :offset="8"
      >
        <template #reference>
          <button class="icon-btn cursor-target" title="通知">
            <el-icon><Bell /></el-icon>
            <span v-if="unreadCount > 0" class="badge-dot"></span>
            <span v-if="unreadCount > 0" class="badge-count mono">{{ unreadCount }}</span>
          </button>
        </template>
        <NotificationPanel @update="syncUnread" />
      </el-popover>

      <!-- 全屏 -->
      <button class="icon-btn cursor-target" title="全屏" @click="toggleFullscreen">
        <el-icon><FullScreen /></el-icon>
      </button>

      <!-- 分隔线 -->
      <span class="divider"></span>

      <!-- 用户下拉 -->
      <el-dropdown trigger="click" @command="onCommand">
        <div class="user-trigger cursor-target">
          <div class="avatar-sm">{{ userStore.userInfo?.name?.charAt(0) || 'U' }}</div>
          <div class="user-meta">
            <div class="user-name">{{ userStore.userInfo?.name || '未登录' }}</div>
            <div class="user-role mono">{{ roleLabel }}</div>
          </div>
          <el-icon class="caret"><ArrowDown /></el-icon>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="profile">
              <el-icon><User /></el-icon> 个人中心
            </el-dropdown-item>
            <el-dropdown-item command="settings">
              <el-icon><Setting /></el-icon> 账号设置
            </el-dropdown-item>
            <el-dropdown-item divided command="logout">
              <el-icon><SwitchButton /></el-icon> 退出登录
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import NotificationPanel from '@/components/NotificationPanel.vue'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const userStore = useUserStore()

const unreadCount = ref(0)

function syncUnread(count: number) {
  unreadCount.value = count
}

const currentTitle = computed(() => (route.meta.title as string) || '工作台')

const roleLabel = computed(() => {
  const code = userStore.userInfo?.roleCode || ''
  return code.toUpperCase()
})

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
  } else {
    document.exitFullscreen()
  }
}

function onCommand(cmd: string) {
  if (cmd === 'profile') {
    router.push('/profile')
  } else if (cmd === 'settings') {
    router.push('/settings')
  } else if (cmd === 'logout') {
    userStore.logout()
    router.push('/login')
  }
}
</script>

<style scoped lang="scss">
.header {
  height: var(--header-height);
  background: var(--bg-panel);
  border-bottom: 1px solid var(--border-default);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.collapse-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  color: var(--text-secondary);
  transition: all var(--duration-fast) var(--ease);
  &:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
  }
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
}
.bc-root {
  color: var(--text-tertiary);
}
.bc-current {
  color: var(--text-primary);
  font-weight: 500;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

// 图标按钮
.icon-btn {
  position: relative;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius);
  color: var(--text-secondary);
  transition: all var(--duration-fast) var(--ease);
  &:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
  }
}
.badge-dot {
  position: absolute;
  top: 7px;
  right: 7px;
  width: 6px;
  height: 6px;
  background: var(--accent);
  border-radius: 50%;
  border: 1.5px solid var(--bg-panel);
}
.badge-count {
  position: absolute;
  top: -4px;
  right: -6px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  background: var(--accent);
  color: #0a0a0a;
  font-size: 10px;
  font-weight: 600;
  line-height: 16px;
  text-align: center;
  border-radius: 999px;
  border: 1.5px solid var(--bg-panel);
}

.divider {
  width: 1px;
  height: 20px;
  background: var(--border-default);
  margin: 0 4px;
}

// 用户区
.user-trigger {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 8px 4px 4px;
  border-radius: var(--radius);
  cursor: pointer;
  transition: background var(--duration-fast) var(--ease);
  &:hover {
    background: var(--bg-hover);
  }
}
.avatar-sm {
  width: 28px;
  height: 28px;
  border-radius: var(--radius-sm);
  background: var(--accent);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  flex-shrink: 0;
}
.user-meta {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}
.user-name {
  font-size: 12px;
  color: var(--text-primary);
  font-weight: 500;
}
.user-role {
  font-size: 9px;
  color: var(--text-tertiary);
  letter-spacing: 0.08em;
  margin-top: 2px;
}
.caret {
  font-size: 10px;
  color: var(--text-tertiary);
}
</style>
