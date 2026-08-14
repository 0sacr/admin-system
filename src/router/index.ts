import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'
import { useUserStore, onLogout } from '@/stores/user'
import { usePermissionStore } from '@/stores/permission'

// ===== 静态路由(无需权限)=====
export const staticRoutes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '登录' },
  },
  {
    path: '/404',
    name: 'NotFound',
    component: () => import('@/views/error/404.vue'),
    meta: { title: '404' },
  },
]

// ===== 动态路由容器(动态路由会挂到这个布局下)=====
const layoutRoute: RouteRecordRaw = {
  path: '/',
  name: 'Layout',
  component: () => import('@/layout/index.vue'),
  redirect: '/dashboard',
  children: [
    // 个人中心 / 账号设置:所有登录用户均可访问,不走权限过滤
    {
      path: 'profile',
      name: 'Profile',
      component: () => import('@/views/profile/index.vue'),
      meta: { title: '个人中心' },
    },
    {
      path: 'settings',
      name: 'Settings',
      component: () => import('@/views/settings/index.vue'),
      meta: { title: '账号设置' },
    },
  ],
}

const router = createRouter({
  history: createWebHashHistory(),
  routes: [...staticRoutes, layoutRoute],
})

// 全局守卫:动态路由加载的核心
// 标记是否已添加动态路由(防止刷新后丢失)
let dynamicRoutesAdded = false

const WHITE_LIST = ['/login', '/404']

router.beforeEach(async (to, _from, next) => {
  const token = localStorage.getItem('nexus_token')

  if (!token) {
    // 未登录
    if (WHITE_LIST.includes(to.path)) {
      next()
    } else {
      next('/login')
    }
    return
  }

  // 已登录访问登录页,跳首页
  if (to.path === '/login') {
    next('/')
    return
  }

  // 动态路由已加载,直接放行
  if (dynamicRoutesAdded) {
    next()
    return
  }

  // 刷新页面后:重新拉用户信息 + 生成动态路由
  try {
    const userStore = useUserStore()
    const permStore = usePermissionStore()

    // 如果 store 里没有用户信息(刷新场景),重新拉取
    if (!userStore.userInfo) {
      await userStore.fetchUserInfo()
    }

    // 生成动态路由
    const dynamicRoutes = await permStore.generateRoutes()

    // 把动态路由逐个 addRoute 到 layout 下
    dynamicRoutes.forEach((route) => {
      router.addRoute('Layout', route)
    })

    // 兜底:未匹配的路由跳 404
    router.addRoute({
      path: '/:pathMatch(.*)*',
      name: 'NotFoundCatch',
      redirect: '/404',
    })

    dynamicRoutesAdded = true

    // 重新导航到目标路径(确保动态路由已生效)
    // replace: true 避免在历史记录里留下重定向
    next({ ...to, replace: true })
  } catch (error) {
    // 加载失败(如 token 失效),跳登录(logout 已内聚权限与路由清理)
    console.error('[路由守卫] 动态路由加载失败:', error)
    const userStore = useUserStore()
    userStore.logout()
    next('/login')
  }
})

// 重置标记(退出登录时调用)
export function resetRouter() {
  dynamicRoutesAdded = false
  const permStore = usePermissionStore()
  permStore.reset()
  // 移除所有动态路由,只保留静态路由(含个人中心/账号设置)
  const KEEP_NAMES = ['Login', 'NotFound', 'Layout', 'Profile', 'Settings']
  const allRoutes = router.getRoutes()
  allRoutes.forEach((route) => {
    if (route.name && !KEEP_NAMES.includes(route.name as string)) {
      router.removeRoute(route.name)
    }
  })
}

// 注册 logout 回调:任何地方调用 userStore.logout() 都会自动清理权限与动态路由
// 这样调用方只需 logout(),无需手动串联 permStore.reset() + resetRouter()
onLogout(() => {
  resetRouter()
})

export default router
