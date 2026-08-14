// ===== Mock 数据:账号 / 用户 / 角色 / 菜单树 / 动态路由 =====

export interface User {
  id: number
  username: string
  name: string
  email: string
  phone: string
  roleId: number
  roleName: string
  status: number // 1 启用 0 禁用
  createTime: string
}

export interface Role {
  id: number
  code: string
  name: string
  desc: string
  userCount: number
  status: number
  createTime: string
}

export interface MenuItem {
  id: number
  parentId: number
  name: string
  type: 'directory' | 'menu' | 'button' // 目录 / 菜单 / 按钮
  icon: string
  path: string
  component: string
  perm: string
  sort: number
  status: number
  children?: MenuItem[]
}

// ===== 账号表(用于登录)=====
export interface Account {
  username: string
  password: string
  name: string
  roleId: number
  roleName: string
  roleCode: string
  avatar?: string
  phone: string
  email: string
  createTime: string
}

export const mockAccounts: Account[] = [
  { username: 'admin', password: '123456', name: '系统管理员', roleId: 1, roleName: '超级管理员', roleCode: 'super_admin', phone: '138****8001', email: 'admin@nexus.com', createTime: '2026-01-15 10:23:00' },
  { username: 'operator', password: '123456', name: '运营经理', roleId: 2, roleName: '运营经理', roleCode: 'ops_manager', phone: '138****8002', email: 'operator@nexus.com', createTime: '2026-02-03 14:08:00' },
  { username: 'guest', password: '123456', name: '访客', roleId: 5, roleName: '访客', roleCode: 'guest', phone: '138****8006', email: 'guest@nexus.com', createTime: '2026-04-05 13:55:00' },
]

// ===== 用户列表 =====
export const mockUsers: User[] = [
  { id: 1, username: 'admin', name: '系统管理员', email: 'admin@nexus.com', phone: '138****8001', roleId: 1, roleName: '超级管理员', status: 1, createTime: '2026-01-15 10:23:00' },
  { id: 2, username: 'zhangsan', name: '张三', email: 'zhangsan@nexus.com', phone: '138****8002', roleId: 2, roleName: '运营经理', status: 1, createTime: '2026-02-03 14:08:00' },
  { id: 3, username: 'lisi', name: '李四', email: 'lisi@nexus.com', phone: '138****8003', roleId: 3, roleName: '运营专员', status: 1, createTime: '2026-02-20 09:45:00' },
  { id: 4, username: 'wangwu', name: '王五', email: 'wangwu@nexus.com', phone: '138****8004', roleId: 3, roleName: '运营专员', status: 1, createTime: '2026-03-11 16:32:00' },
  { id: 5, username: 'zhaoliu', name: '赵六', email: 'zhaoliu@nexus.com', phone: '138****8005', roleId: 4, roleName: '财务', status: 0, createTime: '2026-03-28 11:20:00' },
  { id: 6, username: 'qianqi', name: '钱七', email: 'qianqi@nexus.com', phone: '138****8006', roleId: 5, roleName: '访客', status: 1, createTime: '2026-04-05 13:55:00' },
  { id: 7, username: 'sunba', name: '孙八', email: 'sunba@nexus.com', phone: '138****8007', roleId: 2, roleName: '运营经理', status: 1, createTime: '2026-04-19 08:12:00' },
  { id: 8, username: 'zhoujiu', name: '周九', email: 'zhoujiu@nexus.com', phone: '138****8008', roleId: 3, roleName: '运营专员', status: 0, createTime: '2026-05-02 17:40:00' },
]

// ===== 角色列表 =====
export const mockRoles: Role[] = [
  { id: 1, code: 'super_admin', name: '超级管理员', desc: '拥有系统全部权限', userCount: 1, status: 1, createTime: '2026-01-01 00:00:00' },
  { id: 2, code: 'ops_manager', name: '运营经理', desc: '运营团队管理,可分配专员', userCount: 2, status: 1, createTime: '2026-01-20 10:00:00' },
  { id: 3, code: 'ops_staff', name: '运营专员', desc: '日常运营操作', userCount: 3, status: 1, createTime: '2026-02-01 10:00:00' },
  { id: 4, code: 'finance', name: '财务', desc: '财务数据查看与导出', userCount: 1, status: 1, createTime: '2026-03-01 10:00:00' },
  { id: 5, code: 'guest', name: '访客', desc: '只读浏览', userCount: 1, status: 1, createTime: '2026-04-01 10:00:00' },
]

// ===== 完整菜单树(数据库里的全部菜单,后端会按角色过滤后返回)=====
export const mockMenus: MenuItem[] = [
  {
    id: 1, parentId: 0, name: '工作台', type: 'menu', icon: 'Monitor', path: '/dashboard', component: 'dashboard/index', perm: '', sort: 1, status: 1,
  },
  {
    id: 10, parentId: 0, name: '系统管理', type: 'directory', icon: 'Setting', path: '/system', component: '', perm: '', sort: 2, status: 1,
    children: [
      { id: 11, parentId: 10, name: '用户管理', type: 'menu', icon: 'User', path: 'user', component: 'system/user/index', perm: 'system:user:list', sort: 1, status: 1, children: [
        { id: 111, parentId: 11, name: '新增', type: 'button', icon: '', path: '', component: '', perm: 'system:user:add', sort: 1, status: 1 },
        { id: 112, parentId: 11, name: '编辑', type: 'button', icon: '', path: '', component: '', perm: 'system:user:edit', sort: 2, status: 1 },
        { id: 113, parentId: 11, name: '删除', type: 'button', icon: '', path: '', component: '', perm: 'system:user:delete', sort: 3, status: 1 },
      ]},
      { id: 12, parentId: 10, name: '角色管理', type: 'menu', icon: 'UserFilled', path: 'role', component: 'system/role/index', perm: 'system:role:list', sort: 2, status: 1, children: [
        { id: 121, parentId: 12, name: '新增', type: 'button', icon: '', path: '', component: '', perm: 'system:role:add', sort: 1, status: 1 },
        { id: 122, parentId: 12, name: '编辑', type: 'button', icon: '', path: '', component: '', perm: 'system:role:edit', sort: 2, status: 1 },
        { id: 123, parentId: 12, name: '删除', type: 'button', icon: '', path: '', component: '', perm: 'system:role:delete', sort: 3, status: 1 },
        { id: 124, parentId: 12, name: '分配权限', type: 'button', icon: '', path: '', component: '', perm: 'system:role:perm', sort: 4, status: 1 },
      ]},
      { id: 13, parentId: 10, name: '菜单管理', type: 'menu', icon: 'Menu', path: 'menu', component: 'system/menu/index', perm: 'system:menu:list', sort: 3, status: 1, children: [
        { id: 131, parentId: 13, name: '新增', type: 'button', icon: '', path: '', component: '', perm: 'system:menu:add', sort: 1, status: 1 },
        { id: 132, parentId: 13, name: '编辑', type: 'button', icon: '', path: '', component: '', perm: 'system:menu:edit', sort: 2, status: 1 },
        { id: 133, parentId: 13, name: '删除', type: 'button', icon: '', path: '', component: '', perm: 'system:menu:delete', sort: 3, status: 1 },
      ]},
    ],
  },
]

// ===== 各角色对应的权限点(菜单 id 列表)=====
// 后端按角色返回菜单树时,会基于这个映射过滤
export const roleMenuMap: Record<string, number[]> = {
  // 超级管理员:全部
  super_admin: [1, 10, 11, 111, 112, 113, 12, 121, 122, 123, 124, 13, 131, 132, 133],
  // 运营经理:工作台 + 用户管理(查看/新增/编辑)+ 角色管理(查看)
  ops_manager: [1, 10, 11, 111, 112, 12],
  // 访客:仅工作台 + 用户管理(只读)
  guest: [1, 10, 11],
}

// ===== 通知 =====
export type NotificationType = 'system' | 'task' | 'permission' | 'security'

export interface Notification {
  id: number
  type: NotificationType
  title: string
  content: string
  time: string // 显示用相对时间文案
  read: boolean
}

export const mockNotifications: Notification[] = [
  { id: 1, type: 'security', title: '检测到异常登录', content: '账号于 03:42 在新设备(IP 117.36.xx.xx)登录,若非本人操作请及时修改密码。', time: '2 分钟前', read: false },
  { id: 2, type: 'permission', title: '权限变更通知', content: '管理员已将您的角色调整为「运营经理」,新增用户管理相关权限。', time: '15 分钟前', read: false },
  { id: 3, type: 'task', title: '待办任务提醒', content: '有 3 条用户入职申请待审核,请在今日内完成处理。', time: '1 小时前', read: false },
  { id: 4, type: 'system', title: '系统维护公告', content: '系统将于本周日 02:00-04:00 进行例行维护,期间服务可能短暂不可用。', time: '3 小时前', read: true },
  { id: 5, type: 'system', title: '版本更新 v1.0.0', content: '新增动态路由与按钮级权限控制,优化登录页视觉体验。', time: '昨天', read: true },
  { id: 6, type: 'security', title: '密码即将过期', content: '您的账号密码将在 7 天后过期,建议提前修改以保障账号安全。', time: '2 天前', read: true },
]

// 根据角色 code 过滤菜单树(模拟后端逻辑)
export function filterMenusByRole(roleCode: string): MenuItem[] {
  const allowedIds = roleMenuMap[roleCode] || []
  const clone = (node: MenuItem): MenuItem | null => {
    if (!allowedIds.includes(node.id)) return null
    const newNode: MenuItem = { ...node }
    if (node.children) {
      newNode.children = node.children
        .map((c) => clone(c))
        .filter((n): n is MenuItem => n !== null)
    }
    return newNode
  }
  return mockMenus.map((n) => clone(n)).filter((n): n is MenuItem => n !== null)
}
