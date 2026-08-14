import { request } from '@/utils/request'
import type { User, Role, MenuItem, Notification } from '@/mock/data'

// ===== 登录相关 =====
export interface LoginParams {
  username: string
  password: string
}
export interface UserInfo {
  id: number
  name: string
  username: string
  roleName: string
  roleCode: string
  avatar: string
  phone: string
  email: string
  createTime: string
}
export interface LoginResult {
  token: string
}

export function login(data: LoginParams) {
  return request<LoginResult>({ url: '/login', method: 'post', data })
}
export function getUserInfo() {
  return request<UserInfo>({ url: '/user/info', method: 'get' })
}
export function getUserMenus() {
  return request<MenuItem[]>({ url: '/user/menus', method: 'get' })
}
export function updateProfile(data: { name?: string; phone?: string; email?: string }) {
  return request<{ name: string; phone: string; email: string }>({
    url: '/user/profile',
    method: 'put',
    data,
  })
}
export function updatePassword(data: { oldPassword: string; newPassword: string }) {
  return request<null>({ url: '/user/password', method: 'put', data })
}

// ===== 用户管理 =====
export function getUserList() {
  return request<User[]>({ url: '/users', method: 'get' })
}
export function createUser(data: Partial<User>) {
  return request<User>({ url: '/users', method: 'post', data })
}
export function updateUser(id: number, data: Partial<User>) {
  return request<User>({ url: `/users/${id}`, method: 'put', data })
}
export function deleteUser(id: number) {
  return request<null>({ url: `/users/${id}`, method: 'delete' })
}

// ===== 角色管理 =====
export function getRoleList() {
  return request<Role[]>({ url: '/roles', method: 'get' })
}
export function createRole(data: Partial<Role>) {
  return request<Role>({ url: '/roles', method: 'post', data })
}
export function updateRole(id: number, data: Partial<Role>) {
  return request<Role>({ url: `/roles/${id}`, method: 'put', data })
}
export function deleteRole(id: number) {
  return request<null>({ url: `/roles/${id}`, method: 'delete' })
}
export function getRolePermissions(id: number) {
  return request<{ menuIds: number[] }>({ url: `/roles/${id}/permissions`, method: 'get' })
}
export function assignRolePermissions(id: number, menuIds: number[]) {
  return request<{ menuIds: number[] }>({
    url: `/roles/${id}/permissions`,
    method: 'put',
    data: { menuIds },
  })
}

// ===== 菜单管理 =====
export function getMenuTree() {
  return request<MenuItem[]>({ url: '/menus', method: 'get' })
}
export function createMenu(data: Partial<MenuItem>) {
  return request<MenuItem>({ url: '/menus', method: 'post', data })
}
export function updateMenu(id: number, data: Partial<MenuItem>) {
  return request<null>({ url: `/menus/${id}`, method: 'put', data })
}
export function deleteMenu(id: number) {
  return request<null>({ url: `/menus/${id}`, method: 'delete' })
}

// ===== 通知中心 =====
export function getNotifications() {
  return request<Notification[]>({ url: '/notifications', method: 'get' })
}
export function readNotification(id: number) {
  return request<null>({ url: `/notifications/${id}/read`, method: 'put' })
}
export function readAllNotifications() {
  return request<null>({ url: '/notifications/read-all', method: 'put' })
}
export function clearNotifications() {
  return request<null>({ url: '/notifications', method: 'delete' })
}
