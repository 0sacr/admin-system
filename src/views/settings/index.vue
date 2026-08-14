<template>
  <div class="page">
    <PageHeader title="账号设置" sub="SETTINGS" />

    <div class="settings-grid">
      <!-- 基本资料 -->
      <div class="setting-card">
        <div class="card-head">
          <span class="card-title">基本资料</span>
          <span class="card-sub mono">PROFILE</span>
        </div>
        <el-form :model="profileForm" label-width="80px" label-position="right" class="setting-form">
          <el-form-item label="账号">
            <el-input :model-value="userStore.userInfo?.username" disabled>
              <template #suffix><span class="mono locked">LOCKED</span></template>
            </el-input>
          </el-form-item>
          <el-form-item label="角色">
            <el-input :model-value="userStore.userInfo?.roleName" disabled>
              <template #suffix><span class="mono locked">LOCKED</span></template>
            </el-input>
          </el-form-item>
          <el-form-item label="姓名">
            <el-input v-model="profileForm.name" placeholder="请输入姓名" />
          </el-form-item>
          <el-form-item label="手机号">
            <el-input v-model="profileForm.phone" placeholder="请输入手机号" />
          </el-form-item>
          <el-form-item label="邮箱">
            <el-input v-model="profileForm.email" placeholder="请输入邮箱" />
          </el-form-item>
          <el-form-item>
            <button class="primary-btn cursor-target" :disabled="profileSaving" @click="saveProfile">
              <el-icon><Check /></el-icon> {{ profileSaving ? '保存中...' : '保存资料' }}
            </button>
            <button class="ghost-btn cursor-target" @click="resetProfile">重置</button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 修改密码 -->
      <div class="setting-card">
        <div class="card-head">
          <span class="card-title">修改密码</span>
          <span class="card-sub mono">SECURITY</span>
        </div>
        <el-form :model="pwdForm" label-width="80px" label-position="right" class="setting-form">
          <el-form-item label="原密码">
            <el-input v-model="pwdForm.oldPassword" type="password" show-password placeholder="请输入原密码" />
          </el-form-item>
          <el-form-item label="新密码">
            <el-input v-model="pwdForm.newPassword" type="password" show-password placeholder="至少 6 位" />
          </el-form-item>
          <el-form-item label="确认密码">
            <el-input v-model="pwdForm.confirmPassword" type="password" show-password placeholder="再次输入新密码" />
          </el-form-item>
          <el-form-item>
            <button class="primary-btn cursor-target" :disabled="pwdSaving" @click="savePassword">
              <el-icon><Lock /></el-icon> {{ pwdSaving ? '保存中...' : '修改密码' }}
            </button>
            <button class="ghost-btn cursor-target" @click="resetPassword">重置</button>
          </el-form-item>
        </el-form>

        <div class="security-tip mono">
          // 密码需 6 位以上,修改成功后需重新登录
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import PageHeader from '@/components/PageHeader.vue'
import { useUserStore } from '@/stores/user'
import { updatePassword } from '@/api'

const userStore = useUserStore()
const router = useRouter()

// 基本资料表单
const profileForm = reactive({
  name: '',
  phone: '',
  email: '',
})
const profileSaving = ref(false)

function syncProfileForm() {
  profileForm.name = userStore.userInfo?.name || ''
  profileForm.phone = userStore.userInfo?.phone || ''
  profileForm.email = userStore.userInfo?.email || ''
}
onMounted(syncProfileForm)

function resetProfile() {
  syncProfileForm()
}

async function saveProfile() {
  if (!profileForm.name) {
    ElMessage.warning('请输入姓名')
    return
  }
  profileSaving.value = true
  try {
    await userStore.updateProfile({
      name: profileForm.name,
      phone: profileForm.phone,
      email: profileForm.email,
    })
    ElMessage.success('资料更新成功')
  } catch {
    /* 错误已由拦截器提示 */
  } finally {
    profileSaving.value = false
  }
}

// 修改密码表单
const pwdForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
})
const pwdSaving = ref(false)

function resetPassword() {
  pwdForm.oldPassword = ''
  pwdForm.newPassword = ''
  pwdForm.confirmPassword = ''
}

async function savePassword() {
  if (!pwdForm.oldPassword || !pwdForm.newPassword) {
    ElMessage.warning('请填写原密码和新密码')
    return
  }
  if (pwdForm.newPassword.length < 6) {
    ElMessage.warning('新密码至少 6 位')
    return
  }
  if (pwdForm.newPassword === pwdForm.oldPassword) {
    ElMessage.warning('新密码不能与原密码相同')
    return
  }
  if (pwdForm.newPassword !== pwdForm.confirmPassword) {
    ElMessage.warning('两次输入的密码不一致')
    return
  }
  pwdSaving.value = true
  try {
    await updatePassword({
      oldPassword: pwdForm.oldPassword,
      newPassword: pwdForm.newPassword,
    })
    ElMessage.success('密码修改成功,即将重新登录')
    // 清理登录态并跳登录(logout 已内聚权限与路由清理)
    setTimeout(() => {
      userStore.logout()
      router.push('/login')
    }, 1000)
  } catch {
    /* 错误已由拦截器提示 */
  } finally {
    pwdSaving.value = false
  }
}
</script>

<style scoped lang="scss">
.page {
  display: flex;
  flex-direction: column;
}

.settings-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  align-items: start;
}

.setting-card {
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
  margin-bottom: 20px;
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

.setting-form {
  max-width: 420px;
}

.locked {
  font-size: 10px;
  color: var(--text-tertiary);
  letter-spacing: 0.08em;
}

.ghost-btn,
.primary-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 16px;
  font-size: 13px;
  font-weight: 500;
  border-radius: var(--radius-sm);
  transition: all var(--duration-fast) var(--ease);
}
.ghost-btn {
  color: var(--text-secondary);
  border: 1px solid var(--border-default);
  background: transparent;
  margin-left: 10px;
  &:hover {
    border-color: var(--border-strong);
    color: var(--text-primary);
  }
}
.primary-btn {
  color: #050505;
  background: var(--accent);
  border: 1px solid var(--accent);
  &:hover:not(:disabled) {
    background: var(--accent-hover);
    transform: scale(1.02);
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.security-tip {
  margin-top: 16px;
  padding: 10px 12px;
  font-size: 11px;
  color: var(--text-tertiary);
  background: var(--bg-panel);
  border-radius: var(--radius-sm);
  letter-spacing: 0.04em;
}

:deep(.el-input.is-disabled .el-input__wrapper) {
  background: var(--bg-panel);
}
</style>
