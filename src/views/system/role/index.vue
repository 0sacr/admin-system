<template>
  <div class="page">
    <PageHeader title="角色管理" sub="ROLE MANAGEMENT">
      <template #actions>
        <button v-permission="'system:role:add'" class="primary-btn cursor-target" @click="openCreate">
          <el-icon><Plus /></el-icon> 新建角色
        </button>
      </template>
    </PageHeader>

    <!-- 表格 -->
    <div class="table-wrap">
      <div class="table-head">
        <span class="result-count mono">共 {{ roles.length }} 个角色</span>
      </div>
      <el-table :data="roles" style="width: 100%" row-key="id">
        <el-table-column type="index" label="#" width="50" />
        <el-table-column label="角色名称" min-width="140">
          <template #default="{ row }">
            <div class="role-cell">
              <span class="role-name">{{ row.name }}</span>
              <el-tag v-if="row.code === 'super_admin'" type="success" effect="plain" size="small">内置</el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="编码" min-width="150">
          <template #default="{ row }">
            <span class="mono">{{ row.code }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="desc" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column label="用户数" width="100" align="center">
          <template #default="{ row }">
            <span class="mono user-count">{{ row.userCount }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              :active-value="1"
              :inactive-value="0"
              :disabled="row.code === 'super_admin'"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="170">
          <template #default="{ row }">
            <span class="mono muted">{{ row.createTime }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <button v-permission="'system:role:edit'" class="row-btn cursor-target" @click="openEdit(row)">编辑</button>
            <span v-permission="'system:role:edit'" class="row-sep">·</span>
            <button v-permission="'system:role:perm'" class="row-btn cursor-target" @click="openAssignPerm(row)">分配权限</button>
            <template v-if="row.code !== 'super_admin'">
              <span v-permission="'system:role:delete'" class="row-sep">·</span>
              <button v-permission="'system:role:delete'" class="row-btn danger cursor-target" @click="handleDelete(row)">删除</button>
            </template>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 新建/编辑 弹窗 -->
    <el-dialog
      v-model="formVisible"
      :title="formMode === 'create' ? '新建角色' : '编辑角色'"
      width="480px"
      destroy-on-close
    >
      <el-form :model="form" label-width="80px" label-position="right">
        <el-form-item label="角色名称">
          <el-input v-model="form.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="角色编码">
          <el-input v-model="form.code" placeholder="如:ops_staff" :disabled="formMode === 'edit'" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.desc" type="textarea" :rows="3" placeholder="请输入角色描述" />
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

    <!-- 分配权限 弹窗 -->
    <el-dialog
      v-model="permVisible"
      title="分配权限"
      width="560px"
      destroy-on-close
    >
      <div class="assign-tip mono">
        当前角色:<span class="accent">{{ currentRole?.name }} ({{ currentRole?.code }})</span>
      </div>
      <div class="perm-toolbar">
        <div class="perm-actions">
          <button class="link-btn cursor-target" @click="expandAll(true)">全部展开</button>
          <span class="sep">/</span>
          <button class="link-btn cursor-target" @click="expandAll(false)">全部收起</button>
        </div>
        <div class="perm-actions">
          <button class="link-btn cursor-target" @click="checkAll">全选</button>
          <span class="sep">/</span>
          <button class="link-btn cursor-target" @click="checkNone">清空</button>
        </div>
      </div>
      <div class="perm-tree-wrap">
        <el-tree
          ref="treeRef"
          :data="menuTree"
          show-checkbox
          node-key="id"
          :default-expand-all="false"
          :default-expanded-keys="expandedKeys"
          :props="{ label: 'name', children: 'children' }"
          @check="onTreeCheck"
        >
          <template #default="{ data }">
            <div class="tree-node">
              <span class="node-name">{{ data.name }}</span>
              <span class="node-meta mono">
                <el-icon v-if="data.icon" class="node-icon"><component :is="data.icon" /></el-icon>
                <span class="node-type" :class="data.type">{{ typeLabel(data.type) }}</span>
                <span v-if="data.perm" class="node-perm">{{ data.perm }}</span>
              </span>
            </div>
          </template>
        </el-tree>
      </div>
      <div class="perm-stat mono">
        已选 {{ checkedCount }} 项权限
      </div>
      <template #footer>
        <button class="ghost-btn cursor-target" @click="permVisible = false">取消</button>
        <button class="primary-btn cursor-target" @click="submitPerm">保存</button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, nextTick, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { ElTree } from 'element-plus'
import PageHeader from '@/components/PageHeader.vue'
import {
  getRoleList,
  createRole,
  updateRole,
  deleteRole,
  getMenuTree,
  getRolePermissions,
  assignRolePermissions,
} from '@/api'
import type { Role, MenuItem } from '@/mock/data'

const roles = ref<Role[]>([])
const menuTree = ref<MenuItem[]>([])
const treeRef = ref<InstanceType<typeof ElTree>>()
const expandedKeys = ref<number[]>([])

async function loadData() {
  const [roleList, menuList] = await Promise.all([getRoleList(), getMenuTree()])
  roles.value = roleList
  menuTree.value = menuList
}

onMounted(loadData)

// 新建/编辑
const formVisible = ref(false)
const formMode = ref<'create' | 'edit'>('create')
const form = reactive({
  id: 0,
  code: '',
  name: '',
  desc: '',
  status: 1,
})
function resetForm() {
  form.id = 0
  form.code = ''
  form.name = ''
  form.desc = ''
  form.status = 1
}
function openCreate() {
  formMode.value = 'create'
  resetForm()
  formVisible.value = true
}
function openEdit(row: Role) {
  formMode.value = 'edit'
  form.id = row.id
  form.code = row.code
  form.name = row.name
  form.desc = row.desc
  form.status = row.status
  formVisible.value = true
}
async function submitForm() {
  if (!form.name || !form.code) {
    ElMessage.warning('请填写角色名称和编码')
    return
  }
  const payload = {
    code: form.code,
    name: form.name,
    desc: form.desc || '—',
    status: form.status,
  }
  try {
    if (formMode.value === 'create') {
      await createRole(payload)
      ElMessage.success('角色创建成功')
    } else {
      await updateRole(form.id, payload)
      ElMessage.success('角色更新成功')
    }
    formVisible.value = false
    loadData()
  } catch {
    /* 错误已由拦截器提示 */
  }
}

// 删除
async function handleDelete(row: Role) {
  if (row.userCount > 0) {
    ElMessage.warning(`该角色下有 ${row.userCount} 个用户,无法删除`)
    return
  }
  try {
    await ElMessageBox.confirm(`确定删除角色「${row.name}」吗?`, '删除确认', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消',
    })
    await deleteRole(row.id)
    ElMessage.success('删除成功')
    loadData()
  } catch {
    /* 取消 */
  }
}

// 分配权限
const permVisible = ref(false)
const currentRole = ref<Role | null>(null)
const checkedCount = ref(0)

async function openAssignPerm(row: Role) {
  currentRole.value = row
  permVisible.value = true
  try {
    // 从后端拉取该角色已保存的权限(首次为默认值,保存后为真实勾选)
    const { menuIds } = await getRolePermissions(row.id)
    nextTick(() => {
      if (!treeRef.value) return
      treeRef.value.setCheckedKeys(menuIds)
      expandedKeys.value = [10]
      updateCheckedCount()
    })
  } catch {
    /* 错误已由拦截器提示 */
  }
}

function collectIds(nodes: MenuItem[]): number[] {
  const ids: number[] = []
  const walk = (list: MenuItem[]) => {
    list.forEach((n) => {
      ids.push(n.id)
      if (n.children) walk(n.children)
    })
  }
  walk(nodes)
  return ids
}

function expandAll(expand: boolean) {
  const ids = expand ? collectIds(menuTree.value) : []
  expandedKeys.value = ids
  // el-tree 需要 nextTick 后才能展开新节点
  nextTick(() => {
    const nodes = treeRef.value?.getNode?.(0)?.store?.nodesMap
    if (nodes) {
      Object.values(nodes).forEach((n: any) => {
        n.expanded = expand
      })
    }
  })
}

function checkAll() {
  treeRef.value?.setCheckedKeys(collectIds(menuTree.value))
  updateCheckedCount()
}
function checkNone() {
  treeRef.value?.setCheckedKeys([])
  updateCheckedCount()
}
function updateCheckedCount() {
  checkedCount.value = treeRef.value?.getCheckedKeys().length || 0
}
async function submitPerm() {
  const keys = (treeRef.value?.getCheckedKeys() || []) as number[]
  if (!currentRole.value) return
  try {
    await assignRolePermissions(currentRole.value.id, keys)
    ElMessage.success(`已为「${currentRole.value.name}」分配 ${keys.length} 项权限`)
    permVisible.value = false
  } catch {
    /* 错误已由拦截器提示 */
  }
}

// 监听树勾选变化
function onTreeCheck() {
  updateCheckedCount()
}

function typeLabel(type: string) {
  return { directory: '目录', menu: '菜单', button: '按钮' }[type] || type
}
</script>

<style scoped lang="scss">
.page {
  display: flex;
  flex-direction: column;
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

.role-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}
.role-name {
  font-weight: 500;
  color: var(--text-primary);
}
.user-count {
  color: var(--accent);
  font-weight: 600;
}
.muted {
  color: var(--text-tertiary);
}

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

.switch-hint {
  font-size: 11px;
  color: var(--text-tertiary);
  margin-left: 8px;
  letter-spacing: 0.08em;
}

// 分配权限弹窗
.assign-tip {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 12px;
  padding: 10px 12px;
  background: var(--bg-panel);
  border-radius: var(--radius-sm);
}
.accent {
  color: var(--accent);
}
.perm-toolbar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
}
.perm-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.link-btn {
  font-size: 12px;
  color: var(--text-secondary);
  transition: color var(--duration-fast) var(--ease);
  &:hover {
    color: var(--accent);
  }
}
.sep {
  color: var(--text-disabled);
}
.perm-tree-wrap {
  max-height: 360px;
  overflow-y: auto;
  padding: 12px;
  background: var(--bg-panel);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
}
.tree-node {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding-right: 8px;
}
.node-name {
  font-size: 13px;
  color: var(--text-primary);
}
.node-meta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: var(--text-tertiary);
}
.node-icon {
  font-size: 12px;
}
.node-type {
  padding: 1px 6px;
  border-radius: 3px;
  font-size: 10px;
  letter-spacing: 0.05em;
  &.directory {
    background: rgba(107, 158, 255, 0.12);
    color: var(--info);
  }
  &.menu {
    background: var(--accent-soft);
    color: var(--accent);
  }
  &.button {
    background: var(--bg-hover);
    color: var(--text-tertiary);
  }
}
.node-perm {
  font-family: var(--font-mono);
}
.perm-stat {
  margin-top: 12px;
  font-size: 12px;
  color: var(--text-tertiary);
  text-align: right;
}
</style>
