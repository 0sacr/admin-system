<template>
  <div class="page">
    <PageHeader title="个人中心" sub="PROFILE" />

    <div class="profile-grid">
      <!-- 左:用户卡片 -->
      <div class="user-card">
        <div class="avatar-lg">{{ userStore.userInfo?.name?.charAt(0) || 'U' }}</div>
        <div class="user-name">{{ userStore.userInfo?.name || '—' }}</div>
        <div class="user-role-tag mono">{{ userStore.userInfo?.roleCode?.toUpperCase() || '—' }}</div>
        <div class="user-role-name">{{ userStore.userInfo?.roleName || '—' }}</div>
        <div class="user-divider"></div>
        <div class="user-stat">
          <span class="stat-label mono">注册时间</span>
          <span class="stat-value mono">{{ userStore.userInfo?.createTime || '—' }}</span>
        </div>
      </div>

      <!-- 右:信息区 -->
      <div class="info-area">
        <!-- 基本信息 -->
        <div class="info-card">
          <div class="card-head">
            <span class="card-title">基本信息</span>
            <span class="card-sub mono">BASIC INFO</span>
          </div>
          <div class="info-list">
            <div class="info-row">
              <span class="info-label mono">账号</span>
              <span class="info-value mono">{{ userStore.userInfo?.username || '—' }}</span>
            </div>
            <div class="info-row">
              <span class="info-label mono">姓名</span>
              <span class="info-value">{{ userStore.userInfo?.name || '—' }}</span>
            </div>
            <div class="info-row">
              <span class="info-label mono">角色</span>
              <span class="info-value">
                <el-tag :type="userStore.userInfo?.roleCode === 'super_admin' ? 'success' : 'info'" effect="plain" size="small">
                  {{ userStore.userInfo?.roleName || '—' }}
                </el-tag>
              </span>
            </div>
            <div class="info-row">
              <span class="info-label mono">手机号</span>
              <span class="info-value mono">{{ userStore.userInfo?.phone || '—' }}</span>
            </div>
            <div class="info-row">
              <span class="info-label mono">邮箱</span>
              <span class="info-value mono">{{ userStore.userInfo?.email || '—' }}</span>
            </div>
          </div>
        </div>

        <!-- 权限概览 -->
        <div class="info-card">
          <div class="card-head">
            <span class="card-title">权限概览</span>
            <span class="card-sub mono">PERMISSIONS</span>
          </div>
          <div class="perm-stats">
            <div class="perm-stat">
              <div class="perm-num mono">{{ menuCount }}</div>
              <div class="perm-label mono">可访问菜单</div>
            </div>
            <div class="perm-stat">
              <div class="perm-num mono accent">{{ permStore.permissions.length }}</div>
              <div class="perm-label mono">按钮权限</div>
            </div>
            <div class="perm-stat">
              <div class="perm-num mono">{{ userStore.userInfo?.roleCode === 'super_admin' ? 'FULL' : 'LIMITED' }}</div>
              <div class="perm-label mono">权限范围</div>
            </div>
          </div>
          <div v-if="permStore.permissions.length > 0" class="perm-tags">
            <span v-for="p in permStore.permissions" :key="p" class="perm-tag mono">{{ p }}</span>
          </div>
          <div v-else class="perm-empty mono">当前角色未分配按钮权限</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import { useUserStore } from '@/stores/user'
import { usePermissionStore } from '@/stores/permission'

const userStore = useUserStore()
const permStore = usePermissionStore()

// 统计可访问菜单数(目录+菜单,不含按钮)
const menuCount = computed(() => {
  let count = 0
  const walk = (list: any[]) => {
    list.forEach((n) => {
      if (n.type !== 'button') count++
      if (n.children) walk(n.children)
    })
  }
  walk(permStore.menus)
  return count
})
</script>

<style scoped lang="scss">
.page {
  display: flex;
  flex-direction: column;
}

.profile-grid {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 20px;
  align-items: start;
}

// 用户卡片
.user-card {
  background: var(--bg-elevated);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  padding: 32px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}
.avatar-lg {
  width: 72px;
  height: 72px;
  border-radius: var(--radius-md);
  background: var(--accent);
  color: #050505;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 16px;
  box-shadow: 0 0 0 4px var(--accent-soft);
}
.user-name {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
}
.user-role-tag {
  font-size: 10px;
  color: var(--accent);
  letter-spacing: 0.1em;
  margin-top: 6px;
  padding: 2px 8px;
  background: var(--accent-soft);
  border-radius: 4px;
}
.user-role-name {
  font-size: 12px;
  color: var(--text-tertiary);
  margin-top: 8px;
}
.user-divider {
  width: 100%;
  height: 1px;
  background: var(--border-default);
  margin: 20px 0;
}
.user-stat {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.stat-label {
  font-size: 10px;
  color: var(--text-tertiary);
  letter-spacing: 0.08em;
}
.stat-value {
  font-size: 12px;
  color: var(--text-secondary);
}

// 信息区
.info-area {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.info-card {
  background: var(--bg-elevated);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  padding: 20px 24px;
}
.card-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border-subtle);
  margin-bottom: 8px;
}
.card-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}
.card-sub {
  font-size: 11px;
  color: var(--text-tertiary);
  letter-spacing: 0.08em;
}

// 信息列表
.info-list {
  display: flex;
  flex-direction: column;
}
.info-row {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid var(--border-subtle);
  &:last-child {
    border-bottom: none;
  }
}
.info-label {
  width: 80px;
  font-size: 12px;
  color: var(--text-tertiary);
  letter-spacing: 0.06em;
}
.info-value {
  flex: 1;
  font-size: 13px;
  color: var(--text-primary);
}

// 权限概览
.perm-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  padding: 8px 0 16px;
}
.perm-stat {
  text-align: center;
  padding: 16px 8px;
  background: var(--bg-panel);
  border-radius: var(--radius);
}
.perm-num {
  font-size: 22px;
  font-weight: 700;
  color: var(--text-primary);
  &.accent {
    color: var(--accent);
  }
}
.perm-label {
  font-size: 10px;
  color: var(--text-tertiary);
  letter-spacing: 0.08em;
  margin-top: 6px;
}
.perm-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding-top: 12px;
  border-top: 1px solid var(--border-subtle);
}
.perm-tag {
  font-size: 11px;
  color: var(--accent);
  padding: 3px 8px;
  background: var(--accent-soft);
  border-radius: 4px;
  letter-spacing: 0.04em;
}
.perm-empty {
  font-size: 12px;
  color: var(--text-tertiary);
  padding: 12px 0 4px;
  border-top: 1px solid var(--border-subtle);
}
</style>
