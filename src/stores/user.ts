import { defineStore } from 'pinia'
import { ref } from 'vue'
import { login as loginApi, getUserInfo, updateProfile as updateProfileApi, type UserInfo } from '@/api'

const TOKEN_KEY = 'nexus_token'

// 退出登录时的清理回调集合(避免 store 直接依赖 router 形成循环引用)
const logoutCallbacks: Array<() => void> = []
export function onLogout(cb: () => void) {
  logoutCallbacks.push(cb)
}

export const useUserStore = defineStore('user', () => {
  const token = ref<string>(localStorage.getItem(TOKEN_KEY) || '')
  const userInfo = ref<UserInfo | null>(null)

  async function login(username: string, password: string) {
    const res = await loginApi({ username, password })
    token.value = res.token
    localStorage.setItem(TOKEN_KEY, res.token)
  }

  async function fetchUserInfo() {
    const info = await getUserInfo()
    userInfo.value = info
    return info
  }

  function logout() {
    // 1. 清理本 store 状态
    token.value = ''
    userInfo.value = null
    localStorage.removeItem(TOKEN_KEY)
    // 2. 触发外部注册的清理(权限 store、路由重置等)
    logoutCallbacks.forEach((cb) => {
      try {
        cb()
      } catch (e) {
        console.error('[logout] 清理回调执行失败:', e)
      }
    })
  }

  // 更新个人资料(同步本地 store 与后端)
  async function updateProfile(data: { name?: string; phone?: string; email?: string }) {
    const res = await updateProfileApi(data)
    if (userInfo.value) {
      userInfo.value = { ...userInfo.value, ...res }
    }
    return res
  }

  // 用于权限指令判断
  function getRoleCode() {
    return userInfo.value?.roleCode || ''
  }

  return { token, userInfo, login, fetchUserInfo, logout, updateProfile, getRoleCode }
})
