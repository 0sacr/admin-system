<template>
  <div class="login">
    <!-- ===== 左侧:品牌视觉区 ===== -->
    <aside class="login-visual">
      <!-- 动态波纹背景 -->
      <Dither
        class="dither-layer"
        :wave-color="[0.06, 0.86, 0.47]"
        :disable-animation="false"
        :enable-mouse-interaction="true"
        :mouse-radius="0.3"
        :color-num="4"
        :pixel-size="1"
        :wave-amplitude="0.32"
        :wave-frequency="3"
        :wave-speed="0.09"
      />
      <div class="grid-overlay"></div>
      <div class="glow"></div>

      <!-- 顶部:Logo + 系统状态 -->
      <header class="visual-top">
        <AppLogo :size="30" />
        <div class="status">
          <span class="dot"></span>
          <span class="mono">SYS · ONLINE</span>
        </div>
      </header>

      <!-- 中部:主标题 -->
      <div class="visual-hero">
        <div class="hero-tag mono">/ ACCESS CONTROL PLATFORM</div>
        <h1 class="hero-title">
          权限即<br />
          <span class="accent">秩序</span>
        </h1>
        <p class="hero-desc">
          基于 RBAC 模型的企业级权限管理系统,<br />
          精细化控制每一个角色、菜单与操作。
        </p>
      </div>

      <!-- 浮动监控卡片(科技感装饰) -->
      <div class="metric-card">
        <div class="metric-head">
          <span class="mono metric-label">REAL-TIME</span>
          <span class="metric-time mono">{{ time }}</span>
        </div>
        <div class="metric-body">
          <div class="metric-item">
            <div class="metric-key mono">CPU</div>
            <div class="metric-val mono">
              <span class="num">{{ cpu }}</span>
              <span class="unit">%</span>
            </div>
            <div class="bar"><i :style="{ width: cpu + '%' }"></i></div>
          </div>
          <div class="metric-item">
            <div class="metric-key mono">SESSIONS</div>
            <div class="metric-val mono">
              <span class="num">{{ sessions }}</span>
            </div>
            <div class="bar"><i :style="{ width: sessions / 4 + '%' }"></i></div>
          </div>
          <div class="metric-item">
            <div class="metric-key mono">REQ/s</div>
            <div class="metric-val mono">
              <span class="num">{{ rps }}</span>
            </div>
            <div class="bar"><i :style="{ width: rps / 5 + '%' }"></i></div>
          </div>
        </div>
      </div>

      <!-- 底部:版本 -->
      <footer class="visual-foot">
        <span class="mono">v1.0.0 · build 20260809</span>
        <span class="mono">© NEXUS</span>
      </footer>
    </aside>

    <!-- ===== 右侧:登录表单 ===== -->
    <main class="login-form">
      <div class="form-wrap">
        <div class="form-head">
          <div class="form-tag mono">01 / SIGN IN</div>
          <h2 class="form-title">欢迎回来</h2>
          <p class="form-sub">请使用您的账号登录控制台</p>
        </div>

        <form class="form" @submit.prevent="handleLogin">
          <div class="field">
            <label class="field-label mono">USERNAME</label>
            <input
              v-model.trim="form.username"
              class="field-input"
              type="text"
              placeholder="输入账号"
              autocomplete="username"
            />
          </div>

          <div class="field">
            <label class="field-label mono">PASSWORD</label>
            <div class="pwd-wrap">
              <input
                v-model.trim="form.password"
                class="field-input"
                :type="showPwd ? 'text' : 'password'"
                placeholder="输入密码"
                autocomplete="current-password"
              />
              <button
                type="button"
                class="pwd-toggle cursor-target"
                :class="{ active: showPwd }"
                @click="showPwd = !showPwd"
                tabindex="-1"
              >
                {{ showPwd ? 'HIDE' : 'SHOW' }}
              </button>
            </div>
          </div>

          <div class="form-row">
            <label class="remember">
              <input v-model="remember" type="checkbox" />
              <span class="check-box"></span>
              <span>记住我</span>
            </label>
            <a class="forgot" href="#">忘记密码?</a>
          </div>

          <button class="submit-btn cursor-target" type="submit" :disabled="loading">
            <span v-if="!loading">登 录</span>
            <span v-else class="loading-text">
              <i class="spinner"></i> 验证中
            </span>
          </button>

          <transition name="fade">
            <div v-if="errorMsg" class="error-msg mono">! {{ errorMsg }}</div>
          </transition>
        </form>

        <!-- 测试账号 -->
        <div class="demo-accounts">
          <div class="demo-title mono">// 测试账号 · 点击填充</div>
          <div class="demo-list">
            <button
              v-for="acc in demoAccounts"
              :key="acc.username"
              type="button"
              class="demo-item cursor-target"
              @click="fillAccount(acc.username)"
            >
              <span class="demo-role mono">{{ acc.role }}</span>
              <span class="demo-user mono">{{ acc.username }} / 123456</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import AppLogo from '@/components/AppLogo.vue'
import Dither from '@/components/Dither.vue'

const router = useRouter()
const userStore = useUserStore()

const form = reactive({ username: '', password: '' })
const showPwd = ref(false)
const remember = ref(false)
const loading = ref(false)
const errorMsg = ref('')

const demoAccounts = [
  { username: 'admin', role: 'ADMIN' },
  { username: 'operator', role: 'OPERATOR' },
  { username: 'guest', role: 'GUEST' },
]

function fillAccount(username: string) {
  form.username = username
  form.password = '123456'
  errorMsg.value = ''
}

async function handleLogin() {
  if (loading.value) return
  if (!form.username || !form.password) {
    errorMsg.value = '请输入账号和密码'
    return
  }
  loading.value = true
  errorMsg.value = ''
  try {
    await userStore.login(form.username, form.password)
    router.push('/')
  } catch (e) {
    errorMsg.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

// ===== 实时数据装饰 =====
const cpu = ref(23)
const sessions = ref(128)
const rps = ref(342)
const time = ref('')
let timer: ReturnType<typeof setInterval> | null = null

function updateTime() {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  time.value = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}
function tickMetrics() {
  cpu.value = 18 + Math.floor(Math.random() * 20)
  sessions.value = 110 + Math.floor(Math.random() * 60)
  rps.value = 280 + Math.floor(Math.random() * 160)
}

onMounted(() => {
  updateTime()
  tickMetrics()
  timer = setInterval(() => {
    updateTime()
    tickMetrics()
  }, 2000)
})
onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<style scoped lang="scss">
.login {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}

// ===== 左侧视觉区 =====
.login-visual {
  position: relative;
  flex: 0 0 58%;
  background: var(--bg-base);
  display: flex;
  flex-direction: column;
  padding: 40px 56px;
  overflow: hidden;
  border-right: 1px solid var(--border-default);
}

// 动态波纹背景层
.dither-layer {
  position: absolute;
  inset: 0;
  z-index: 0;
  opacity: 0.55;
  pointer-events: auto;
}

.grid-overlay {
  position: absolute;
  inset: 0;
  z-index: 1;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.025) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.025) 1px, transparent 1px);
  background-size: 40px 40px;
  mask-image: radial-gradient(ellipse 80% 70% at 50% 50%, #000 30%, transparent 90%);
  pointer-events: none;
}

.glow {
  position: absolute;
  width: 500px;
  height: 500px;
  right: -150px;
  top: 30%;
  z-index: 1;
  background: radial-gradient(circle, var(--accent-glow), transparent 65%);
  filter: blur(40px);
  pointer-events: none;
  opacity: 0.7;
}

.visual-top {
  position: relative;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 2;
}
.status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  letter-spacing: 0.15em;
  color: var(--text-tertiary);
}

.visual-hero {
  position: relative;
  margin-top: auto;
  margin-bottom: 80px;
  z-index: 2;
}
.hero-tag {
  font-size: 11px;
  letter-spacing: 0.2em;
  color: var(--accent);
  margin-bottom: 24px;
}
.hero-title {
  font-family: var(--font-display);
  font-size: 88px;
  font-weight: 700;
  line-height: 1.05;
  letter-spacing: -0.025em;
  color: var(--text-primary);
  margin-bottom: 28px;
}
.hero-title .accent {
  color: var(--accent);
}
.hero-desc {
  font-size: 14px;
  line-height: 1.8;
  color: var(--text-secondary);
  max-width: 420px;
}

// 浮动监控卡片
.metric-card {
  position: absolute;
  right: 56px;
  top: 50%;
  transform: translateY(-50%);
  width: 240px;
  background: rgba(36, 37, 40, 0.55);
  backdrop-filter: blur(12px);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  padding: 16px;
  z-index: 2;
}
.metric-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border-subtle);
}
.metric-label {
  font-size: 10px;
  letter-spacing: 0.18em;
  color: var(--text-tertiary);
}
.metric-time {
  font-size: 11px;
  color: var(--accent);
}
.metric-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.metric-item {
  display: grid;
  grid-template-columns: 60px 1fr;
  grid-template-rows: auto auto;
  gap: 4px 8px;
  align-items: center;
}
.metric-key {
  font-size: 10px;
  letter-spacing: 0.1em;
  color: var(--text-tertiary);
}
.metric-val {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  text-align: right;
}
.metric-val .unit {
  font-size: 11px;
  color: var(--text-tertiary);
  margin-left: 2px;
}
.bar {
  grid-column: 1 / -1;
  height: 2px;
  background: var(--border-default);
  border-radius: 1px;
  overflow: hidden;
}
.bar i {
  display: block;
  height: 100%;
  background: var(--accent);
  border-radius: 1px;
  transition: width 0.8s var(--ease);
}

.visual-foot {
  position: relative;
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  letter-spacing: 0.1em;
  color: var(--text-tertiary);
  z-index: 2;
}

// ===== 右侧表单区 =====
.login-form {
  flex: 1;
  background: var(--bg-panel);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
}
.form-wrap {
  width: 100%;
  max-width: 360px;
}

.form-head {
  margin-bottom: 40px;
}
.form-tag {
  font-size: 11px;
  letter-spacing: 0.2em;
  color: var(--text-tertiary);
  margin-bottom: 16px;
}
.form-title {
  font-size: 32px;
  font-weight: 500;
  letter-spacing: -0.01em;
  color: var(--text-primary);
  margin-bottom: 8px;
}
.form-sub {
  font-size: 13px;
  color: var(--text-secondary);
}

.form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.field-label {
  font-size: 10px;
  letter-spacing: 0.18em;
  color: var(--text-tertiary);
}
.field-input {
  height: 38px;
  font-size: 14px;
  color: var(--text-primary);
  border-bottom: 1px solid var(--border-default);
  transition: border-color var(--duration) var(--ease);
  &::placeholder {
    color: var(--text-tertiary);
  }
  &:focus {
    border-bottom-color: var(--accent);
  }
}
.pwd-wrap {
  position: relative;
}
.pwd-toggle {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.1em;
  color: var(--text-tertiary);
  padding: 4px 6px;
  transition: color var(--duration) var(--ease);
  &:hover {
    color: var(--text-secondary);
  }
  &.active {
    color: var(--accent);
  }
}

.form-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: -4px;
}
.remember {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--text-secondary);
  cursor: pointer;
  user-select: none;
}
.remember input {
  display: none;
}
.check-box {
  width: 14px;
  height: 14px;
  border: 1px solid var(--border-strong);
  border-radius: 3px;
  position: relative;
  transition: all var(--duration) var(--ease);
}
.remember input:checked + .check-box {
  background: var(--accent);
  border-color: var(--accent);
  &::after {
    content: '';
    position: absolute;
    left: 3px;
    top: 0px;
    width: 4px;
    height: 8px;
    border: solid #fff;
    border-width: 0 1.5px 1.5px 0;
    transform: rotate(45deg);
  }
}
.forgot {
  font-size: 13px;
  color: var(--text-tertiary);
  transition: color var(--duration) var(--ease);
  &:hover {
    color: var(--accent);
  }
}

.submit-btn {
  height: 44px;
  margin-top: 8px;
  background: var(--accent);
  color: #050505;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.15em;
  border-radius: var(--radius-sm);
  transition: all var(--duration-fast) var(--ease);
  position: relative;
  overflow: hidden;
  &:hover:not(:disabled) {
    background: var(--accent-hover);
    transform: scale(1.02);
  }
  &:active:not(:disabled) {
    transform: scale(0.98);
  }
  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
}
.loading-text {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.spinner {
  width: 12px;
  height: 12px;
  border: 1.5px solid rgba(0, 0, 0, 0.2);
  border-top-color: #050505;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.error-msg {
  font-size: 12px;
  color: var(--danger);
  padding: 8px 12px;
  background: rgba(255, 92, 92, 0.08);
  border-left: 2px solid var(--danger);
  border-radius: var(--radius-sm);
}

// 测试账号
.demo-accounts {
  margin-top: 48px;
  padding-top: 24px;
  border-top: 1px dashed var(--border-default);
}
.demo-title {
  font-size: 11px;
  color: var(--text-tertiary);
  margin-bottom: 12px;
}
.demo-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.demo-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: transparent;
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius);
  transition: all var(--duration) var(--ease);
  text-align: left;
  &:hover {
    border-color: var(--border-strong);
    background: var(--bg-hover);
  }
}
.demo-role {
  font-size: 10px;
  letter-spacing: 0.12em;
  color: var(--accent);
}
.demo-user {
  font-size: 11px;
  color: var(--text-secondary);
}

// 响应式:窄屏隐藏视觉区
@media (max-width: 900px) {
  .login-visual {
    display: none;
  }
  .login-form {
    flex: 1;
  }
}
</style>
