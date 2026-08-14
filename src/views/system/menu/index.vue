<template>
  <div class="page">
    <PageHeader title="菜单管理" sub="MENU MANAGEMENT">
      <template #actions>
        <button class="ghost-btn cursor-target" @click="expandAll(false)">
          <el-icon><Fold /></el-icon> 全部收起
        </button>
        <button class="ghost-btn cursor-target" @click="expandAll(true)">
          <el-icon><Expand /></el-icon> 全部展开
        </button>
        <button v-permission="'system:menu:add'" class="primary-btn cursor-target" @click="openCreate(0)">
          <el-icon><Plus /></el-icon> 新建菜单
        </button>
      </template>
    </PageHeader>

    <!-- 树形表格 -->
    <div class="table-wrap">
      <div class="table-head">
        <span class="result-count mono">共 {{ totalCount }} 个节点</span>
        <span class="legend mono">
          <span class="legend-item"><i class="dot directory"></i>目录</span>
          <span class="legend-item"><i class="dot menu"></i>菜单</span>
          <span class="legend-item"><i class="dot button"></i>按钮</span>
        </span>
      </div>
      <el-table
        ref="tableRef"
        :data="menuTree"
        style="width: 100%"
        row-key="id"
        border
        default-expand-all
      >
        <el-table-column prop="name" label="菜单名称" min-width="220">
          <template #default="{ row }">
            <div class="name-cell">
              <el-icon v-if="row.icon" class="menu-icon"><component :is="row.icon" /></el-icon>
              <span class="menu-name">{{ row.name }}</span>
              <span class="type-badge" :class="row.type">{{ typeLabel(row.type) }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="路径" min-width="140">
          <template #default="{ row }">
            <span class="mono">{{ row.path || '—' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="组件" min-width="160">
          <template #default="{ row }">
            <span class="mono muted">{{ row.component || '—' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="权限标识" min-width="180">
          <template #default="{ row }">
            <span v-if="row.perm" class="mono perm-code">{{ row.perm }}</span>
            <span v-else class="muted">—</span>
          </template>
        </el-table-column>
        <el-table-column label="排序" width="80" align="center">
          <template #default="{ row }">
            <span class="mono">{{ row.sort }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <span class="status" :class="row.status === 1 ? 'on' : 'off'">
              <i class="status-dot"></i>{{ row.status === 1 ? '正常' : '停用' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <button v-if="row.type !== 'button'" v-permission="'system:menu:add'" class="row-btn cursor-target" @click="openCreate(row.id)">
              <el-icon><Plus /></el-icon> 新增
            </button>
            <span v-if="row.type !== 'button'" v-permission="'system:menu:add'" class="row-sep">·</span>
            <button v-permission="'system:menu:edit'" class="row-btn cursor-target" @click="openEdit(row)">编辑</button>
            <span v-permission="'system:menu:delete'" class="row-sep">·</span>
            <button v-permission="'system:menu:delete'" class="row-btn danger cursor-target" @click="handleDelete(row)">删除</button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 新建/编辑 弹窗 -->
    <el-dialog
      v-model="formVisible"
      :title="formMode === 'create' ? '新建菜单' : '编辑菜单'"
      width="560px"
      destroy-on-close
    >
      <el-form :model="form" label-width="90px" label-position="right">
        <el-form-item label="上级菜单">
          <el-tree-select
            v-model="form.parentId"
            :data="parentOptions"
            :props="{ label: 'name', value: 'id', children: 'children' }"
            check-strictly
            placeholder="不选则为顶级菜单"
            clearable
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="菜单类型">
          <el-radio-group v-model="form.type">
            <el-radio value="directory">目录</el-radio>
            <el-radio value="menu">菜单</el-radio>
            <el-radio value="button">按钮</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="菜单名称">
          <el-input v-model="form.name" placeholder="请输入菜单名称" />
        </el-form-item>
        <el-form-item v-if="form.type !== 'button'" label="图标">
          <el-input v-model="form.icon" placeholder="Element Plus 图标名,如 User" />
        </el-form-item>
        <el-form-item v-if="form.type !== 'button'" label="路由路径">
          <el-input v-model="form.path" placeholder="如 user 或 /system" />
        </el-form-item>
        <el-form-item v-if="form.type === 'menu'" label="组件路径">
          <el-input v-model="form.component" placeholder="如 system/user/index" />
        </el-form-item>
        <el-form-item v-if="form.type !== 'directory'" label="权限标识">
          <el-input v-model="form.perm" placeholder="如 system:user:add" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort" :min="0" :max="999" controls-position="right" />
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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, nextTick, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import PageHeader from '@/components/PageHeader.vue'
import { getMenuTree, createMenu, updateMenu, deleteMenu } from '@/api'
import type { MenuItem } from '@/mock/data'

const menuTree = ref<MenuItem[]>([])

async function loadData() {
  menuTree.value = await getMenuTree()
}

onMounted(loadData)
const tableRef = ref()

// 统计
const totalCount = computed(() => {
  let count = 0
  const walk = (list: MenuItem[]) => {
    list.forEach((n) => {
      count++
      if (n.children) walk(n.children)
    })
  }
  walk(menuTree.value)
  return count
})

// 展开收起
function expandAll(expand: boolean) {
  nextTick(() => {
    const store = tableRef.value?.store
    if (!store) return
    const walk = (nodes: any[]) => {
      nodes.forEach((n) => {
        n.expanded = expand
        if (n.childNodes?.length) walk(n.childNodes)
      })
    }
    walk(store.root.childNodes || [])
  })
}

// 父级选项(目录和菜单可作为父级,排除按钮)
const parentOptions = computed(() => {
  const build = (list: MenuItem[]): any[] => {
    return list
      .filter((n) => n.type !== 'button')
      .map((n) => ({
        id: n.id,
        name: n.name,
        children: n.children ? build(n.children) : undefined,
      }))
  }
  return build(menuTree.value)
})

// 新建/编辑
const formVisible = ref(false)
const formMode = ref<'create' | 'edit'>('create')
const form = reactive({
  id: 0,
  parentId: 0,
  name: '',
  type: 'menu' as MenuItem['type'],
  icon: '',
  path: '',
  component: '',
  perm: '',
  sort: 1,
  status: 1,
})
function resetForm() {
  form.id = 0
  form.parentId = 0
  form.name = ''
  form.type = 'menu'
  form.icon = ''
  form.path = ''
  form.component = ''
  form.perm = ''
  form.sort = 1
  form.status = 1
}
function openCreate(parentId: number) {
  formMode.value = 'create'
  resetForm()
  form.parentId = parentId
  formVisible.value = true
}
function openEdit(row: MenuItem) {
  formMode.value = 'edit'
  form.id = row.id
  form.parentId = row.parentId
  form.name = row.name
  form.type = row.type
  form.icon = row.icon
  form.path = row.path
  form.component = row.component
  form.perm = row.perm
  form.sort = row.sort
  form.status = row.status
  formVisible.value = true
}
async function submitForm() {
  if (!form.name) {
    ElMessage.warning('请输入菜单名称')
    return
  }
  const payload = {
    parentId: form.parentId || 0,
    name: form.name,
    type: form.type,
    icon: form.icon,
    path: form.path,
    component: form.component,
    perm: form.perm,
    sort: form.sort,
    status: form.status,
  }
  try {
    if (formMode.value === 'create') {
      await createMenu(payload)
      ElMessage.success('菜单创建成功')
    } else {
      await updateMenu(form.id, payload)
      ElMessage.success('菜单更新成功')
    }
    formVisible.value = false
    loadData()
  } catch {
    /* 错误已由拦截器提示 */
  }
}

// 删除
async function handleDelete(row: MenuItem) {
  const hasChildren = row.children && row.children.length > 0
  try {
    await ElMessageBox.confirm(
      `确定删除菜单「${row.name}」吗?${hasChildren ? '该操作将同时删除其所有子菜单。' : ''}`,
      '删除确认',
      { type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消' },
    )
    await deleteMenu(row.id)
    ElMessage.success('删除成功')
    loadData()
  } catch {
    /* 取消 */
  }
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
.legend {
  display: flex;
  gap: 16px;
}
.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: var(--text-tertiary);
}
.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  &.directory { background: var(--info); }
  &.menu { background: var(--accent); }
  &.button { background: var(--text-tertiary); }
}

.name-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}
.menu-icon {
  font-size: 15px;
  color: var(--text-secondary);
}
.menu-name {
  font-size: 13px;
  color: var(--text-primary);
  font-weight: 500;
}
.type-badge {
  padding: 1px 6px;
  border-radius: 3px;
  font-family: var(--font-mono);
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
.muted {
  color: var(--text-tertiary);
}
.perm-code {
  color: var(--accent);
}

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

.row-btn {
  display: inline-flex;
  align-items: center;
  gap: 3px;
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

// 数字输入框
:deep(.el-input-number) {
  .el-input-number__decrease,
  .el-input-number__increase {
    background: var(--bg-hover);
    border-color: var(--border-default);
    color: var(--text-secondary);
  }
  .el-input__wrapper {
    background: transparent !important;
  }
}
</style>
