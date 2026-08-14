<template>
  <div class="page">
    <PageHeader title="用户管理" sub="USER MANAGEMENT">
      <template #actions>
        <button class="ghost-btn cursor-target" @click="handleExport">
          <el-icon><Download /></el-icon> 导出
        </button>
        <button v-permission="'system:user:add'" class="primary-btn cursor-target" @click="openCreate">
          <el-icon><Plus /></el-icon> 新建用户
        </button>
      </template>
    </PageHeader>

    <!-- 搜索栏 -->
    <div class="toolbar">
      <div class="search-fields">
        <div class="field-inline">
          <label class="mono">账号</label>
          <el-input v-model="query.username" placeholder="搜索账号" clearable style="width: 160px" />
        </div>
        <div class="field-inline">
          <label class="mono">姓名</label>
          <el-input v-model="query.name" placeholder="搜索姓名" clearable style="width: 160px" />
        </div>
        <div class="field-inline">
          <label class="mono">角色</label>
          <el-select v-model="query.roleId" placeholder="全部" clearable style="width: 150px">
            <el-option v-for="r in roles" :key="r.id" :label="r.name" :value="r.id" />
          </el-select>
        </div>
        <div class="field-inline">
          <label class="mono">状态</label>
          <el-select v-model="query.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="启用" :value="1" />
            <el-option label="禁用" :value="0" />
          </el-select>
        </div>
      </div>
      <div class="search-actions">
        <button class="primary-btn sm cursor-target" @click="handleSearch">
          <el-icon><Search /></el-icon> 查询
        </button>
        <button class="ghost-btn sm cursor-target" @click="handleReset">
          <el-icon><Refresh /></el-icon> 重置
        </button>
      </div>
    </div>

    <!-- 表格 -->
    <div class="table-wrap">
      <div class="table-head">
        <span class="result-count mono">共 {{ filtered.length }} 条记录</span>
      </div>
      <el-table
        :data="pageData"
        style="width: 100%"
        row-key="id"
        :header-cell-style="{ background: 'transparent' }"
      >
        <el-table-column type="index" label="#" width="50" />
        <el-table-column prop="username" label="账号" min-width="120">
          <template #default="{ row }">
            <span class="mono username">{{ row.username }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="姓名" min-width="100" />
        <el-table-column label="角色" min-width="120">
          <template #default="{ row }">
            <el-tag :type="row.roleId === 1 ? 'success' : 'info'" effect="plain">
              {{ row.roleName }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="手机号" min-width="130">
          <template #default="{ row }">
            <span class="mono">{{ row.phone }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="email" label="邮箱" min-width="180" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="mono">{{ row.email }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <span class="status" :class="row.status === 1 ? 'on' : 'off'">
              <i class="status-dot"></i>{{ row.status === 1 ? '启用' : '禁用' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="170">
          <template #default="{ row }">
            <span class="mono muted">{{ row.createTime }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <button v-permission="'system:user:edit'" class="row-btn cursor-target" @click="openEdit(row)">编辑</button>
            <span v-permission="'system:user:edit'" class="row-sep">·</span>
            <button v-permission="'system:user:edit'" class="row-btn cursor-target" @click="openAssignRole(row)">分配角色</button>
            <span v-permission="'system:user:delete'" class="row-sep">·</span>
            <button v-permission="'system:user:delete'" class="row-btn danger cursor-target" @click="handleDelete(row)">删除</button>
          </template>
        </el-table-column>
      </el-table>

      <div class="table-foot">
        <el-pagination
          v-model:current-page="page.current"
          v-model:page-size="page.size"
          :page-sizes="[5, 10, 20, 50]"
          :total="filtered.length"
          layout="total, sizes, prev, pager, next, jumper"
          background
        />
      </div>
    </div>

    <!-- 新建/编辑 弹窗 -->
    <el-dialog
      v-model="formVisible"
      :title="formMode === 'create' ? '新建用户' : '编辑用户'"
      width="520px"
      destroy-on-close
    >
      <el-form :model="form" label-width="80px" label-position="right">
        <el-form-item label="账号">
          <el-input v-model="form.username" placeholder="字母/数字组合" :disabled="formMode === 'edit'" />
        </el-form-item>
        <el-form-item label="姓名">
          <el-input v-model="form.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="form.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="form.roleId" placeholder="请选择角色" style="width: 100%">
            <el-option v-for="r in roles" :key="r.id" :label="r.name" :value="r.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="form.status" :active-value="1" :inactive-value="0" />
          <span class="mono switch-hint">{{ form.status === 1 ? 'ENABLED' : 'DISABLED' }}</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <button class="ghost-btn cursor-target" @click="formVisible = false">取消</button>
        <button class="primary-btn cursor-target" @click="submitForm">确定</button>
      </template>
    </el-dialog>

    <!-- 分配角色 弹窗 -->
    <el-dialog v-model="assignVisible" title="分配角色" width="420px" destroy-on-close>
      <div class="assign-tip mono">
        当前用户:<span class="accent">{{ currentRow?.name }} ({{ currentRow?.username }})</span>
      </div>
      <el-radio-group v-model="assignRoleId" class="role-radio-list">
        <el-radio v-for="r in roles" :key="r.id" :value="r.id" class="role-radio-item">
          <div class="role-card">
            <div class="role-card-head">
              <span class="role-name">{{ r.name }}</span>
              <span class="mono role-code">{{ r.code }}</span>
            </div>
            <div class="role-desc">{{ r.desc }}</div>
          </div>
        </el-radio>
      </el-radio-group>
      <template #footer>
        <button class="ghost-btn cursor-target" @click="assignVisible = false">取消</button>
        <button class="primary-btn cursor-target" @click="submitAssign">确定</button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import PageHeader from '@/components/PageHeader.vue'
import {
  getUserList,
  createUser,
  updateUser,
  deleteUser,
  getRoleList,
} from '@/api'
import type { User, Role } from '@/mock/data'

const roles = ref<Role[]>([])
const users = ref<User[]>([])
const loading = ref(false)

async function loadData() {
  loading.value = true
  try {
    const [userList, roleList] = await Promise.all([getUserList(), getRoleList()])
    users.value = userList
    roles.value = roleList
  } finally {
    loading.value = false
  }
}

onMounted(loadData)

// 搜索
const query = reactive({
  username: '',
  name: '',
  roleId: undefined as number | undefined,
  status: undefined as number | undefined,
})
const filtered = computed(() => {
  return users.value.filter((u) => {
    if (query.username && !u.username.toLowerCase().includes(query.username.toLowerCase())) return false
    if (query.name && !u.name.includes(query.name)) return false
    if (query.roleId !== undefined && u.roleId !== query.roleId) return false
    if (query.status !== undefined && u.status !== query.status) return false
    return true
  })
})
function handleSearch() {
  page.current = 1
}
function handleReset() {
  query.username = ''
  query.name = ''
  query.roleId = undefined
  query.status = undefined
  page.current = 1
}

// 分页
const page = reactive({ current: 1, size: 10 })
const pageData = computed(() => {
  const start = (page.current - 1) * page.size
  return filtered.value.slice(start, start + page.size)
})

// 新建/编辑
const formVisible = ref(false)
const formMode = ref<'create' | 'edit'>('create')
const form = reactive({
  id: 0,
  username: '',
  name: '',
  phone: '',
  email: '',
  roleId: undefined as number | undefined,
  status: 1,
})
function resetForm() {
  form.id = 0
  form.username = ''
  form.name = ''
  form.phone = ''
  form.email = ''
  form.roleId = undefined
  form.status = 1
}
function openCreate() {
  formMode.value = 'create'
  resetForm()
  formVisible.value = true
}
function openEdit(row: User) {
  formMode.value = 'edit'
  form.id = row.id
  form.username = row.username
  form.name = row.name
  form.phone = row.phone
  form.email = row.email
  form.roleId = row.roleId
  form.status = row.status
  formVisible.value = true
}
async function submitForm() {
  if (!form.username || !form.name || form.roleId === undefined) {
    ElMessage.warning('请填写完整信息')
    return
  }
  const payload = {
    username: form.username,
    name: form.name,
    phone: form.phone || '—',
    email: form.email || '—',
    roleId: form.roleId,
    status: form.status,
  }
  try {
    if (formMode.value === 'create') {
      await createUser(payload)
      ElMessage.success('用户创建成功')
    } else {
      await updateUser(form.id, payload)
      ElMessage.success('用户更新成功')
    }
    formVisible.value = false
    loadData()
  } catch {
    /* 错误已由拦截器提示 */
  }
}

// 分配角色
const assignVisible = ref(false)
const currentRow = ref<User | null>(null)
const assignRoleId = ref<number>()
function openAssignRole(row: User) {
  currentRow.value = row
  assignRoleId.value = row.roleId
  assignVisible.value = true
}
async function submitAssign() {
  if (assignRoleId.value === undefined || !currentRow.value) return
  try {
    await updateUser(currentRow.value.id, { roleId: assignRoleId.value })
    const role = roles.value.find((r) => r.id === assignRoleId.value)
    ElMessage.success(`已为 ${currentRow.value.name} 分配角色:${role?.name}`)
    assignVisible.value = false
    loadData()
  } catch {
    /* 错误已由拦截器提示 */
  }
}

// 删除
async function handleDelete(row: User) {
  try {
    await ElMessageBox.confirm(`确定删除用户「${row.name}」吗?此操作不可撤销。`, '删除确认', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消',
    })
    await deleteUser(row.id)
    ElMessage.success('删除成功')
    loadData()
  } catch {
    /* 取消 */
  }
}

// 导出 CSV(导出当前筛选后的全部数据,非当前页)
function handleExport() {
  if (filtered.value.length === 0) {
    ElMessage.warning('没有可导出的数据')
    return
  }

  // 表头
  const headers = ['账号', '姓名', '角色', '手机号', '邮箱', '状态', '创建时间']
  // 数据行(字段转义:含逗号/换行/引号的内容用双引号包裹,内部引号双写转义)
  const escapeCell = (val: string | number) => {
    const s = String(val ?? '')
    if (/[",\n\r]/.test(s)) {
      return `"${s.replace(/"/g, '""')}"`
    }
    return s
  }
  const rows = filtered.value.map((u) =>
    [
      escapeCell(u.username),
      escapeCell(u.name),
      escapeCell(u.roleName),
      escapeCell(u.phone),
      escapeCell(u.email),
      escapeCell(u.status === 1 ? '启用' : '禁用'),
      escapeCell(u.createTime),
    ].join(','),
  )

  // UTF-8 BOM 头防 Excel 中文乱码
  const csv = '\uFEFF' + [headers.join(','), ...rows].join('\r\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)

  // 文件名带时间戳
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  const ts = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
  const a = document.createElement('a')
  a.href = url
  a.download = `用户列表_${ts}.csv`
  a.click()
  URL.revokeObjectURL(url)

  ElMessage.success(`已导出 ${filtered.value.length} 条数据`)
}
</script>

<style scoped lang="scss">
.page {
  display: flex;
  flex-direction: column;
}

// 通用按钮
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
.ghost-btn.sm,
.primary-btn.sm {
  height: 32px;
  padding: 0 12px;
  font-size: 12px;
}
.ghost-btn {
  color: var(--text-secondary);
  border: 1px solid var(--border-default);
  background: transparent;
  &:hover {
    border-color: var(--border-strong);
    color: var(--text-primary);
  }
}
.primary-btn {
  color: #050505;
  background: var(--accent);
  border: 1px solid var(--accent);
  &:hover {
    background: var(--accent-hover);
    transform: scale(1.02);
  }
}

// 搜索栏
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  padding: 16px 20px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  margin-bottom: 16px;
}
.search-fields {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}
.field-inline {
  display: flex;
  align-items: center;
  gap: 8px;
  label {
    font-size: 11px;
    color: var(--text-tertiary);
    letter-spacing: 0.08em;
  }
}
.search-actions {
  display: flex;
  gap: 8px;
}

// 表格容器
.table-wrap {
  background: var(--bg-elevated);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  padding: 4px 20px 16px;
}
.table-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 0 8px;
}
.result-count {
  font-size: 11px;
  color: var(--text-tertiary);
  letter-spacing: 0.06em;
}
.table-foot {
  display: flex;
  justify-content: flex-end;
  padding-top: 12px;
}

// 表格内文字
.username {
  color: var(--text-primary);
  font-weight: 500;
}
.muted {
  color: var(--text-tertiary);
}

// 状态
.status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  &.on {
    color: var(--success);
    .status-dot {
      background: var(--success);
      box-shadow: 0 0 0 3px rgba(15, 220, 120, 0.15);
    }
  }
  &.off {
    color: var(--text-tertiary);
    .status-dot {
      background: var(--text-tertiary);
    }
  }
}
.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

// 行内操作按钮
.row-btn {
  font-size: 12px;
  color: var(--text-secondary);
  padding: 2px 4px;
  transition: color var(--duration-fast) var(--ease);
  &:hover {
    color: var(--accent);
  }
  &.danger:hover {
    color: var(--danger);
  }
}
.row-sep {
  color: var(--text-disabled);
  margin: 0 2px;
}

// switch 提示
.switch-hint {
  font-size: 11px;
  color: var(--text-tertiary);
  margin-left: 8px;
  letter-spacing: 0.08em;
}

// 分配角色弹窗
.assign-tip {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 16px;
  padding: 10px 12px;
  background: var(--bg-panel);
  border-radius: var(--radius-sm);
}
.accent {
  color: var(--accent);
}
.role-radio-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}
.role-radio-item {
  width: 100%;
  margin-right: 0 !important;
  height: auto !important;
  padding: 12px !important;
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md) !important;
  transition: all var(--duration-fast) var(--ease);
  &:hover {
    border-color: var(--border-strong);
    background: var(--bg-hover);
  }
}
.role-radio-item.is-checked {
  border-color: var(--accent);
  background: var(--accent-soft);
}
.role-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.role-card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.role-name {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}
.role-code {
  font-size: 11px;
  color: var(--text-tertiary);
}
.role-desc {
  font-size: 12px;
  color: var(--text-secondary);
}
</style>
