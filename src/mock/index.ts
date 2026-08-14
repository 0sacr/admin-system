// ===== Mock 拦截层:用 axios 自定义 adapter 拦截请求 =====
// 不依赖 mockjs,纯手写,更轻量
import type { InternalAxiosRequestConfig, AxiosResponse } from 'axios'
import {
  mockAccounts,
  mockUsers,
  mockRoles,
  mockMenus,
  mockNotifications,
  filterMenusByRole,
  type User,
  type Role,
  type MenuItem,
  type Notification,
} from './data'

// 统一响应格式
function ok(data: any, message = 'success') {
  return { code: 0, message, data }
}
function fail(message: string, code = 500) {
  return { code, message, data: null }
}
// 深拷贝:保证每次查询返回新引用,触发 Vue 响应式更新
function clone<T>(data: T): T {
  return JSON.parse(JSON.stringify(data))
}

// 模拟网络延迟
function delay(ms = 300) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// 收集菜单树全部 id(含子节点)
function collectAllMenuIds(list: MenuItem[]): number[] {
  const ids: number[] = []
  const walk = (nodes: MenuItem[]) => {
    nodes.forEach((n) => {
      ids.push(n.id)
      if (n.children) walk(n.children)
    })
  }
  walk(list)
  return ids
}

// 内存可变数据(模拟数据库,支持 CRUD)
const db = {
  users: [...mockUsers] as User[],
  roles: [...mockRoles] as Role[],
  menus: JSON.parse(JSON.stringify(mockMenus)) as MenuItem[],
  notifications: JSON.parse(JSON.stringify(mockNotifications)) as Notification[],
}

// 各角色已分配的权限点(菜单 id 列表),模拟后端持久化
const rolePermissions: Record<number, number[]> = {}

// 从 token 解析用户名(token 格式:base64(username:timestamp))
function parseToken(token: string): string {
  try {
    const decoded = atob(token.replace(/^Bearer\s+/, ''))
    return decoded.split(':')[0]
  } catch {
    return ''
  }
}

// 路由匹配:method + url pattern
interface RouteHandler {
  method: string
  pattern: RegExp
  handler: (config: InternalAxiosRequestConfig, match: RegExpMatchArray) => any
}

const handlers: RouteHandler[] = [
  // ===== 登录 =====
  {
    method: 'post',
    pattern: /^\/api\/login$/,
    handler: (config) => {
      const { username, password } = JSON.parse(config.data || '{}')
      const account = mockAccounts.find((a) => a.username === username)
      if (!account || account.password !== password) {
        return fail('账号或密码错误', 401)
      }
      const token = btoa(`${username}:${Date.now()}`)
      return ok({ token })
    },
  },
  // ===== 获取用户信息 =====
  {
    method: 'get',
    pattern: /^\/api\/user\/info$/,
    handler: (config) => {
      const token = config.headers?.Authorization as string
      const username = parseToken(token || '')
      const account = mockAccounts.find((a) => a.username === username)
      if (!account) return fail('token 无效', 401)
      return ok({
        id: account.roleId,
        name: account.name,
        username: account.username,
        roleName: account.roleName,
        roleCode: account.roleCode,
        avatar: '',
        phone: account.phone,
        email: account.email,
        createTime: account.createTime,
      })
    },
  },
  // ===== 获取动态菜单(按角色过滤)=====
  {
    method: 'get',
    pattern: /^\/api\/user\/menus$/,
    handler: (config) => {
      const token = config.headers?.Authorization as string
      const username = parseToken(token || '')
      const account = mockAccounts.find((a) => a.username === username)
      if (!account) return fail('token 无效', 401)
      const menus = filterMenusByRole(account.roleCode)
      return ok(menus)
    },
  },
  // ===== 用户列表 =====
  {
    method: 'get',
    pattern: /^\/api\/users$/,
    handler: () => ok(clone(db.users)),
  },
  // ===== 新建用户 =====
  {
    method: 'post',
    pattern: /^\/api\/users$/,
    handler: (config) => {
      const body = JSON.parse(config.data || '{}')
      const role = db.roles.find((r) => r.id === body.roleId)
      const newUser: User = {
        ...body,
        id: Date.now(),
        roleName: role?.name || '',
        createTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
      }
      db.users.unshift(newUser)
      return ok(newUser, '创建成功')
    },
  },
  // ===== 更新用户 =====
  {
    method: 'put',
    pattern: /^\/api\/users\/(\d+)$/,
    handler: (config, match) => {
      const id = Number(match[1])
      const body = JSON.parse(config.data || '{}')
      const idx = db.users.findIndex((u) => u.id === id)
      if (idx === -1) return fail('用户不存在')
      const role = db.roles.find((r) => r.id === body.roleId)
      db.users[idx] = { ...db.users[idx], ...body, roleName: role?.name || db.users[idx].roleName }
      return ok(db.users[idx], '更新成功')
    },
  },
  // ===== 删除用户 =====
  {
    method: 'delete',
    pattern: /^\/api\/users\/(\d+)$/,
    handler: (_config, match) => {
      const id = Number(match[1])
      db.users = db.users.filter((u) => u.id !== id)
      return ok(null, '删除成功')
    },
  },
  // ===== 角色列表 =====
  {
    method: 'get',
    pattern: /^\/api\/roles$/,
    handler: () => ok(clone(db.roles)),
  },
  // ===== 新建角色 =====
  {
    method: 'post',
    pattern: /^\/api\/roles$/,
    handler: (config) => {
      const body = JSON.parse(config.data || '{}')
      const newRole: Role = {
        ...body,
        id: Date.now(),
        userCount: 0,
        createTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
      }
      db.roles.unshift(newRole)
      return ok(newRole, '创建成功')
    },
  },
  // ===== 更新角色 =====
  {
    method: 'put',
    pattern: /^\/api\/roles\/(\d+)$/,
    handler: (config, match) => {
      const id = Number(match[1])
      const body = JSON.parse(config.data || '{}')
      const idx = db.roles.findIndex((r) => r.id === id)
      if (idx === -1) return fail('角色不存在')
      db.roles[idx] = { ...db.roles[idx], ...body }
      return ok(db.roles[idx], '更新成功')
    },
  },
  // ===== 删除角色 =====
  {
    method: 'delete',
    pattern: /^\/api\/roles\/(\d+)$/,
    handler: (_config, match) => {
      const id = Number(match[1])
      const role = db.roles.find((r) => r.id === id)
      if (role && role.userCount > 0) return fail('该角色下有用户,无法删除')
      db.roles = db.roles.filter((r) => r.id !== id)
      return ok(null, '删除成功')
    },
  },
  // ===== 菜单树(全部,菜单管理用)=====
  {
    method: 'get',
    pattern: /^\/api\/menus$/,
    handler: () => ok(clone(db.menus)),
  },
  // ===== 新建菜单 =====
  {
    method: 'post',
    pattern: /^\/api\/menus$/,
    handler: (config) => {
      const body = JSON.parse(config.data || '{}')
      const newMenu: MenuItem = { ...body, id: Date.now() }
      // 简化:只支持顶级或挂到已有节点(前端已处理层级)
      if (body.parentId === 0) {
        db.menus.push(newMenu)
      } else {
        const walk = (list: MenuItem[]): boolean => {
          for (const item of list) {
            if (item.id === body.parentId) {
              if (!item.children) item.children = []
              item.children.push(newMenu)
              return true
            }
            if (item.children && walk(item.children)) return true
          }
          return false
        }
        walk(db.menus)
      }
      return ok(newMenu, '创建成功')
    },
  },
  // ===== 更新菜单 =====
  {
    method: 'put',
    pattern: /^\/api\/menus\/(\d+)$/,
    handler: (config, match) => {
      const id = Number(match[1])
      const body = JSON.parse(config.data || '{}')
      const update = (list: MenuItem[]): boolean => {
        for (let i = 0; i < list.length; i++) {
          if (list[i].id === id) {
            list[i] = { ...list[i], ...body }
            return true
          }
          if (list[i].children && update(list[i].children!)) return true
        }
        return false
      }
      update(db.menus)
      return ok(null, '更新成功')
    },
  },
  // ===== 删除菜单 =====
  {
    method: 'delete',
    pattern: /^\/api\/menus\/(\d+)$/,
    handler: (_config, match) => {
      const id = Number(match[1])
      const remove = (list: MenuItem[]): boolean => {
        const idx = list.findIndex((n) => n.id === id)
        if (idx > -1) {
          list.splice(idx, 1)
          return true
        }
        for (const item of list) {
          if (item.children && remove(item.children)) return true
        }
        return false
      }
      remove(db.menus)
      return ok(null, '删除成功')
    },
  },
  // ===== 查询角色已分配权限 =====
  {
    method: 'get',
    pattern: /^\/api\/roles\/(\d+)\/permissions$/,
    handler: (_config, match) => {
      const id = Number(match[1])
      const role = db.roles.find((r) => r.id === id)
      // 已保存过则返回保存的;否则返回默认(super_admin 全选,其他给默认集)
      if (rolePermissions[id]) return ok({ menuIds: rolePermissions[id] })
      const allIds = collectAllMenuIds(db.menus)
      const defaultIds = role?.code === 'super_admin' ? allIds : [1, 11, 111, 112, 12]
      return ok({ menuIds: defaultIds })
    },
  },
  // ===== 分配权限(持久化到内存)=====
  {
    method: 'put',
    pattern: /^\/api\/roles\/(\d+)\/permissions$/,
    handler: (config, match) => {
      const id = Number(match[1])
      const body = JSON.parse(config.data || '{}')
      rolePermissions[id] = body.menuIds || []
      return ok({ menuIds: rolePermissions[id] }, '权限保存成功')
    },
  },
  // ===== 更新个人资料(姓名/手机/邮箱)=====
  {
    method: 'put',
    pattern: /^\/api\/user\/profile$/,
    handler: (config) => {
      const token = config.headers?.Authorization as string
      const username = parseToken(token || '')
      const account = mockAccounts.find((a) => a.username === username)
      if (!account) return fail('用户不存在', 401)
      const body = JSON.parse(config.data || '{}')
      if (body.name) account.name = body.name
      if (body.phone) account.phone = body.phone
      if (body.email) account.email = body.email
      return ok({ name: account.name, phone: account.phone, email: account.email }, '资料更新成功')
    },
  },
  // ===== 修改密码 =====
  {
    method: 'put',
    pattern: /^\/api\/user\/password$/,
    handler: (config) => {
      const token = config.headers?.Authorization as string
      const username = parseToken(token || '')
      const account = mockAccounts.find((a) => a.username === username)
      if (!account) return fail('用户不存在', 401)
      const body = JSON.parse(config.data || '{}')
      if (account.password !== body.oldPassword) {
        return fail('原密码不正确', 400)
      }
      if (!body.newPassword || body.newPassword.length < 6) {
        return fail('新密码至少 6 位', 400)
      }
      if (body.newPassword === body.oldPassword) {
        return fail('新密码不能与原密码相同', 400)
      }
      account.password = body.newPassword
      return ok(null, '密码修改成功')
    },
  },
  // ===== 通知列表 =====
  {
    method: 'get',
    pattern: /^\/api\/notifications$/,
    handler: () => ok(clone(db.notifications)),
  },
  // ===== 标记单条已读 =====
  {
    method: 'put',
    pattern: /^\/api\/notifications\/(\d+)\/read$/,
    handler: (_config, match) => {
      const id = Number(match[1])
      const item = db.notifications.find((n) => n.id === id)
      if (!item) return fail('通知不存在')
      item.read = true
      return ok(null, '已标记为已读')
    },
  },
  // ===== 全部已读 =====
  {
    method: 'put',
    pattern: /^\/api\/notifications\/read-all$/,
    handler: () => {
      db.notifications.forEach((n) => (n.read = true))
      return ok(null, '全部已读')
    },
  },
  // ===== 清空通知 =====
  {
    method: 'delete',
    pattern: /^\/api\/notifications$/,
    handler: () => {
      db.notifications = []
      return ok(null, '已清空通知')
    },
  },
]

// 自定义 adapter:拦截所有请求
export function mockAdapter(config: InternalAxiosRequestConfig): Promise<AxiosResponse> {
  const method = (config.method || 'get').toLowerCase()
  const url = config.url || ''
  // baseURL 是 /api,config.url 是去掉 baseURL 后的部分,需要补回
  const fullUrl = `${config.baseURL || ''}${url}`.replace(/^\/+/, '/')

  for (const route of handlers) {
    if (route.method !== method) continue
    const match = fullUrl.match(route.pattern)
    if (match) {
      return delay(300).then(() => {
        const result = route.handler(config, match)
        return {
          data: result,
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        } as AxiosResponse
      })
    }
  }

  // 未匹配的请求,返回 404
  return delay(100).then(() =>
    Promise.reject({
      response: { status: 404, data: fail(`Mock 未匹配: ${method.toUpperCase()} ${fullUrl}`) },
      message: `Mock 未匹配: ${method.toUpperCase()} ${fullUrl}`,
      config,
    }),
  )
}
