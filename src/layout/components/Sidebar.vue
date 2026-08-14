<template>
  <aside class="sidebar" :class="{ collapsed: appStore.collapsed }">
    <!-- Logo 区 -->
    <div class="logo-area">
      <AppLogo :size="28" :withText="!appStore.collapsed" />
    </div>

    <!-- 菜单分组标签 -->
    <div class="menu-section">
      <span v-if="!appStore.collapsed" class="section-label mono">MAIN</span>
    </div>

    <!-- 菜单列表 -->
    <nav class="menu">
      <template v-for="item in menus" :key="item.id">
        <!-- 有子菜单:渲染为分组 -->
        <template v-if="item.children && item.children.length > 0">
          <div v-if="!appStore.collapsed" class="menu-group-label mono">{{ item.name }}</div>
          <router-link
            v-for="child in item.children"
            :key="child.id"
            :to="resolvePath(item.path, child.path)"
            class="menu-item cursor-target"
          >
            <span class="menu-indicator"></span>
            <el-icon class="menu-icon"><component :is="child.icon || 'Menu'" /></el-icon>
            <span v-if="!appStore.collapsed" class="menu-text">{{ child.name }}</span>
          </router-link>
        </template>
        <!-- 无子菜单:直接渲染 -->
        <router-link v-else :to="item.path" class="menu-item cursor-target">
          <span class="menu-indicator"></span>
          <el-icon class="menu-icon"><component :is="item.icon" /></el-icon>
          <span v-if="!appStore.collapsed" class="menu-text">{{ item.name }}</span>
        </router-link>
      </template>
    </nav>

    <!-- 底部用户信息卡 -->
    <div v-if="!appStore.collapsed" class="side-foot">
      <div class="user-card">
        <div class="avatar">{{ userStore.userInfo?.name?.charAt(0) || 'U' }}</div>
        <div class="user-info">
          <div class="user-name">{{ userStore.userInfo?.name || '未登录' }}</div>
          <div class="user-role mono">{{ (userStore.userInfo?.roleCode || '').toUpperCase() }}</div>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { usePermissionStore } from '@/stores/permission'
import AppLogo from '@/components/AppLogo.vue'
import type { MenuItem } from '@/mock/data'

const appStore = useAppStore()
const userStore = useUserStore()
const permStore = usePermissionStore()

// 侧边栏菜单(已过滤按钮)
const menus = computed<MenuItem[]>(() => permStore.sidebarMenus)

// 拼接父子路径
function resolvePath(parentPath: string, childPath: string): string {
  if (childPath.startsWith('/')) return childPath
  return `${parentPath}/${childPath}`.replace(/\/+/g, '/')
}
</script>

<style scoped lang="scss">
.sidebar {
  width: var(--sidebar-width);
  height: 100vh;
  background: var(--bg-panel);
  border-right: 1px solid var(--border-default);
  display: flex;
  flex-direction: column;
  transition: width var(--duration) var(--ease);
  flex-shrink: 0;
  &.collapsed {
    width: var(--sidebar-collapsed);
  }
}

.logo-area {
  height: var(--header-height);
  display: flex;
  align-items: center;
  padding: 0 20px;
  border-bottom: 1px solid var(--border-default);
}

.menu-section {
  padding: 20px 20px 8px;
}
.section-label {
  font-size: 10px;
  letter-spacing: 0.2em;
  color: var(--text-tertiary);
}
.menu-group-label {
  padding: 14px 12px 6px;
  font-size: 10px;
  letter-spacing: 0.15em;
  color: var(--text-tertiary);
}

.menu {
  flex: 1;
  padding: 0 12px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow-y: auto;
  overflow-x: hidden;
}

.menu-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  height: 40px;
  padding: 0 12px;
  border-radius: var(--radius);
  color: var(--text-secondary);
  font-size: 14px;
  transition: all var(--duration-fast) var(--ease);
  &.disabled {
    opacity: 0.4;
    pointer-events: none;
  }
  &:hover {
    color: var(--text-primary);
    background: var(--bg-hover);
  }
  &.router-link-active {
    color: var(--accent);
    background: var(--accent-soft);
    .menu-indicator {
      opacity: 1;
    }
    .menu-icon {
      color: var(--accent);
    }
  }
}

.menu-indicator {
  position: absolute;
  left: -12px;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 18px;
  background: var(--accent);
  border-radius: 0 2px 2px 0;
  opacity: 0;
  transition: opacity var(--duration) var(--ease);
}

.menu-icon {
  font-size: 16px;
  flex-shrink: 0;
  color: var(--text-tertiary);
  transition: color var(--duration) var(--ease);
}
.menu-item:hover .menu-icon {
  color: var(--text-secondary);
}

.menu-text {
  flex: 1;
}

.menu-badge {
  font-size: 10px;
  color: var(--text-tertiary);
  padding: 1px 6px;
  background: var(--bg-hover);
  border-radius: var(--radius-sm);
}

// 折叠态居中图标
.collapsed {
  .menu-item {
    justify-content: center;
    padding: 0;
  }
  .logo-area {
    justify-content: center;
    padding: 0;
  }
}

.side-foot {
  padding: 16px;
  border-top: 1px solid var(--border-default);
}
.user-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-default);
  border-radius: var(--radius);
}
.avatar {
  width: 32px;
  height: 32px;
  border-radius: var(--radius);
  background: var(--accent);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
}
.user-info {
  flex: 1;
  min-width: 0;
}
.user-name {
  font-size: 13px;
  color: var(--text-primary);
  font-weight: 500;
}
.user-role {
  font-size: 10px;
  color: var(--text-tertiary);
  letter-spacing: 0.05em;
  margin-top: 2px;
}
</style>
