import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getUserMenus } from '@/api'
import type { MenuItem } from '@/mock/data'
import type { RouteRecordRaw } from 'vue-router'

// 组件映射:把后端返回的 component 字符串映射到实际组件
const modules = import.meta.glob('@/views/**/*.vue')
function loadComponent(component: string) {
  const path = `/src/views/${component}.vue`
  return modules[path] || (() => import('@/views/error/404.vue'))
}

export const usePermissionStore = defineStore('permission', () => {
  // 后端返回的完整菜单树(含目录/菜单/按钮)
  const menus = ref<MenuItem[]>([])
  // 侧边栏用的菜单(只含目录和菜单,过滤掉按钮)
  const sidebarMenus = ref<MenuItem[]>([])
  // 动态路由记录
  const dynamicRoutes = ref<RouteRecordRaw[]>([])
  // 按钮权限点列表(如 ['system:user:add', ...])
  const permissions = ref<string[]>([])
  // 是否已加载(防止重复加载)
  const loaded = ref(false)

  // 把菜单树转成路由 + 收集按钮权限
  // 顶级菜单的 path 去掉前导 / ,作为 layout 的子路由
  function buildRoutesAndPerms(menuList: MenuItem[]): RouteRecordRaw[] {
    const routes: RouteRecordRaw[] = []
    for (const menu of menuList) {
      // 收集按钮权限点
      if (menu.type === 'button' && menu.perm) {
        permissions.value.push(menu.perm)
        continue
      }
      // 目录和菜单才生成路由
      if (menu.type === 'directory' || menu.type === 'menu') {
        // 子路由用相对路径(去掉前导 /)
        const routePath = menu.path.replace(/^\//, '')
        const route = {
          path: routePath,
          name: `menu-${menu.id}`,
          component: menu.component ? loadComponent(menu.component) : undefined,
          meta: {
            title: menu.name,
            icon: menu.icon,
            perm: menu.perm,
          },
          // 仅在有子节点时才设 children,避免空 children 影响路由匹配
          ...(menu.children && menu.children.length > 0
            ? { children: buildRoutesAndPerms(menu.children) }
            : {}),
        } as RouteRecordRaw
        routes.push(route)
      }
    }
    return routes
  }

  // 过滤出侧边栏菜单(去掉按钮)
  function filterSidebarMenus(menuList: MenuItem[]): MenuItem[] {
    return menuList
      .filter((m) => m.type !== 'button')
      .map((m) => ({
        ...m,
        children: m.children ? filterSidebarMenus(m.children) : undefined,
      }))
  }

  // 加载:调接口拿菜单 → 生成路由 + 权限点
  async function generateRoutes() {
    const data = await getUserMenus()
    menus.value = data
    sidebarMenus.value = filterSidebarMenus(data)
    permissions.value = []
    dynamicRoutes.value = buildRoutesAndPerms(data)
    loaded.value = true
    return dynamicRoutes.value
  }

  // 判断是否有某个按钮权限
  function hasPermission(perm: string): boolean {
    if (!perm) return true
    return permissions.value.includes(perm)
  }

  // 重置(退出登录时调用)
  function reset() {
    menus.value = []
    sidebarMenus.value = []
    dynamicRoutes.value = []
    permissions.value = []
    loaded.value = false
  }

  return {
    menus,
    sidebarMenus,
    dynamicRoutes,
    permissions,
    loaded,
    generateRoutes,
    hasPermission,
    reset,
  }
})
