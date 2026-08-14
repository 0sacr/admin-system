// v-permission 按钮级权限指令
// 用法:
//   v-permission="'system:user:add'"         单个权限
//   v-permission="['system:user:add', ...]"  任一权限满足即可
// 无权限的元素会从 DOM 中移除(不渲染)
import type { Directive, DirectiveBinding } from 'vue'
import { usePermissionStore } from '@/stores/permission'

function check(value: string | string[]): boolean {
  const permStore = usePermissionStore()
  if (Array.isArray(value)) {
    // 数组:任一满足即可
    return value.some((v) => permStore.hasPermission(v))
  }
  return permStore.hasPermission(value)
}

const permission: Directive = {
  mounted(el: HTMLElement, binding: DirectiveBinding) {
    if (!check(binding.value)) {
      // 无权限:移除元素
      el.parentNode?.removeChild(el)
    }
  },
}

export default permission
