<template>
  <div class="dashboard">
    <!-- 页头 -->
    <div class="page-head">
      <div>
        <h1 class="page-title">工作台概览</h1>
        <p class="page-sub mono">{{ dateStr }} · 实时数据</p>
      </div>

    </div>

    <!-- KPI 卡片 -->
    <div class="kpi-grid">
      <div v-for="kpi in kpis" :key="kpi.label" class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label mono">{{ kpi.label }}</span>
          <span
            class="kpi-trend mono"
            :class="kpi.trend > 0 ? 'up' : 'down'"
          >
            <el-icon v-if="kpi.trend > 0"><CaretTop /></el-icon>
            <el-icon v-else><CaretBottom /></el-icon>
            {{ Math.abs(kpi.trend) }}%
          </span>
        </div>
        <div class="kpi-value mono">{{ kpi.value }}</div>
        <div class="kpi-foot">
          <span class="kpi-unit mono">{{ kpi.unit }}</span>
          <!-- mini sparkline -->
          <svg class="spark" viewBox="0 0 80 20" preserveAspectRatio="none">
            <polyline
              :points="kpi.spark"
              fill="none"
              :stroke="kpi.trend > 0 ? 'var(--success)' : 'var(--danger)'"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </div>
      </div>
    </div>

    <!-- 主区域:图表 + 活动流 -->
    <div class="main-grid">
      <!-- 访问趋势图 -->
      <div class="chart-card">
        <div class="card-head">
          <div>
            <div class="card-title">访问趋势</div>
            <div class="card-sub mono">近 7 天 · 每日活跃会话</div>
          </div>
          <div class="chart-legend">
            <span class="legend-item">
              <i class="legend-dot" style="background: var(--accent)"></i>
              <span class="mono">会话数</span>
            </span>
            <span class="legend-item">
              <i class="legend-dot" style="background: var(--text-tertiary)"></i>
              <span class="mono">上周</span>
            </span>
          </div>
        </div>
        <div class="chart-body">
          <svg class="line-chart" viewBox="0 0 700 220" preserveAspectRatio="none">
            <defs>
              <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.25" />
                <stop offset="100%" stop-color="var(--accent)" stop-opacity="0" />
              </linearGradient>
            </defs>
            <!-- 网格线 -->
            <line v-for="g in 4" :key="g" :x1="0" :x2="700" :y1="g * 44" :y2="g * 44"
              stroke="var(--border-subtle)" stroke-width="1" />
            <!-- 上周(虚线) -->
            <polyline
              :points="lastWeekPoints"
              fill="none"
              stroke="var(--text-tertiary)"
              stroke-width="1.5"
              stroke-dasharray="4 4"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <!-- 本周面积 -->
            <polygon :points="areaPoints" fill="url(#areaGrad)" />
            <!-- 本周折线 -->
            <polyline
              :points="linePoints"
              fill="none"
              stroke="var(--accent)"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <!-- 数据点 -->
            <circle
              v-for="(p, i) in pointList"
              :key="i"
              :cx="p.x"
              :cy="p.y"
              r="3"
              fill="var(--bg-elevated)"
              stroke="var(--accent)"
              stroke-width="1.5"
            />
          </svg>
          <div class="chart-xaxis mono">
            <span v-for="d in weekDays" :key="d">{{ d }}</span>
          </div>
        </div>
      </div>

      <!-- 活动流 -->
      <div class="activity-card">
        <div class="card-head">
          <div>
            <div class="card-title">实时活动</div>
            <div class="card-sub mono">RECENT EVENTS</div>
          </div>
          <span class="live-tag mono">
            <span class="live-dot"></span> LIVE
          </span>
        </div>
        <div class="activity-list">
          <div v-for="(act, i) in activities" :key="i" class="activity-item">
            <span class="act-dot" :style="{ background: act.color }"></span>
            <div class="act-body">
              <div class="act-text">
                <span class="act-user">{{ act.user }}</span>
                {{ act.action }}
              </div>
              <div class="act-time mono">{{ act.time }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部:系统状态 -->
    <div class="status-grid">
      <div class="status-card">
        <div class="status-head">
          <span class="status-title">系统服务状态</span>
          <span class="tag mono">ALL OPERATIONAL</span>
        </div>
        <div class="service-list">
          <div v-for="svc in services" :key="svc.name" class="service-item">
            <span class="svc-name mono">{{ svc.name }}</span>
            <div class="svc-bar">
              <i :style="{ width: svc.load + '%', background: svc.color }"></i>
            </div>
            <span class="svc-load mono">{{ svc.load }}%</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const dateStr = computed(() => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
})

const kpis = [
  { label: '在线用户', value: '1,284', unit: 'USERS', trend: 12.3, spark: '0,15 13,12 26,14 40,8 53,10 66,5 80,3' },
  { label: '角色数量', value: '8', unit: 'ROLES', trend: 0, spark: '0,10 13,10 26,10 40,10 53,10 66,10 80,10' },
  { label: '今日请求', value: '24.5K', unit: 'REQ', trend: 5.2, spark: '0,12 13,14 26,9 40,11 53,7 66,8 80,4' },
  { label: '待审批', value: '3', unit: 'PENDING', trend: -8.1, spark: '0,4 13,7 26,9 40,11 53,8 66,12 80,15' },
]

const weekDays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
const thisWeek = [120, 165, 140, 195, 175, 210, 188]
const lastWeek = [100, 130, 125, 160, 145, 170, 155]

// 计算折线坐标
const W = 700
const H = 220
const pad = 20
function toPoints(data: number[]) {
  const max = Math.max(...data, ...lastWeek) * 1.15
  const step = (W - pad * 2) / (data.length - 1)
  return data.map((v, i) => {
    const x = pad + i * step
    const y = H - pad - (v / max) * (H - pad * 2)
    return { x, y }
  })
}
const thisPoints = toPoints(thisWeek)
const lastPoints = toPoints(lastWeek)
const linePoints = computed(() => thisPoints.map((p) => `${p.x},${p.y}`).join(' '))
const lastWeekPoints = computed(() => lastPoints.map((p) => `${p.x},${p.y}`).join(' '))
const areaPoints = computed(
  () => `${pad},${H - pad} ${linePoints.value} ${W - pad},${H - pad}`,
)
const pointList = computed(() => thisPoints)

const activities = [
  { user: '管理员', action: '更新了「运营」角色的菜单权限', time: '2 分钟前', color: 'var(--accent)' },
  { user: '张三', action: '登录系统', time: '8 分钟前', color: 'var(--success)' },
  { user: '李四', action: '创建了新用户「王五」', time: '15 分钟前', color: 'var(--info)' },
  { user: '系统', action: '自动清理了 12 条过期会话', time: '32 分钟前', color: 'var(--text-tertiary)' },
  { user: '管理员', action: '导出了用户列表', time: '1 小时前', color: 'var(--accent)' },
  { user: '赵六', action: '修改了个人资料', time: '2 小时前', color: 'var(--info)' },
]

const services = [
  { name: 'AUTH SERVICE', load: 23, color: 'var(--success)' },
  { name: 'API GATEWAY', load: 47, color: 'var(--accent)' },
  { name: 'PERMISSION ENGINE', load: 68, color: 'var(--warning)' },
  { name: 'AUDIT LOG', load: 15, color: 'var(--success)' },
]
</script>

<style scoped lang="scss">
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

// 页头
.page-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 4px;
}
.page-title {
  font-size: 24px;
  font-weight: 500;
  letter-spacing: -0.01em;
  color: var(--text-primary);
}
.page-sub {
  font-size: 12px;
  color: var(--text-tertiary);
  margin-top: 6px;
  letter-spacing: 0.08em;
}
.head-actions {
  display: flex;
  gap: 10px;
}
.ghost-btn,
.primary-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 14px;
  font-size: 13px;
  border-radius: var(--radius);
  transition: all var(--duration) var(--ease);
}
.ghost-btn {
  color: var(--text-secondary);
  border: 1px solid var(--border-default);
  &:hover {
    border-color: var(--border-strong);
    color: var(--text-primary);
  }
}
.primary-btn {
  color: #050505;
  background: var(--accent);
  &:hover {
    background: var(--accent-hover);
    transform: scale(1.02);
  }
}

// KPI 卡片
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}
.kpi-card {
  background: var(--bg-elevated);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  padding: 18px 20px;
  transition: border-color var(--duration) var(--ease);
  &:hover {
    border-color: var(--border-strong);
  }
}
.kpi-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
.kpi-label {
  font-size: 11px;
  letter-spacing: 0.12em;
  color: var(--text-tertiary);
}
.kpi-trend {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: 11px;
  &.up {
    color: var(--success);
  }
  &.down {
    color: var(--danger);
  }
}
.kpi-value {
  font-size: 32px;
  font-weight: 600;
  color: var(--text-primary);
  line-height: 1;
  letter-spacing: -0.02em;
}
.kpi-foot {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-top: 14px;
}
.kpi-unit {
  font-size: 10px;
  color: var(--text-tertiary);
  letter-spacing: 0.1em;
}
.spark {
  width: 80px;
  height: 20px;
}

// 主区域
.main-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 16px;
}
.chart-card,
.activity-card,
.status-card {
  background: var(--bg-elevated);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  padding: 20px;
}
.card-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}
.card-title {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-primary);
}
.card-sub {
  font-size: 11px;
  color: var(--text-tertiary);
  margin-top: 4px;
  letter-spacing: 0.1em;
}
.chart-legend {
  display: flex;
  gap: 16px;
}
.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: var(--text-secondary);
}
.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 2px;
}

.chart-body {
  position: relative;
}
.line-chart {
  width: 100%;
  height: 220px;
  display: block;
}
.chart-xaxis {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  padding: 0 20px;
  font-size: 11px;
  color: var(--text-tertiary);
}

// 活动流
.live-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 10px;
  letter-spacing: 0.12em;
  color: var(--success);
  padding: 3px 8px;
  background: rgba(61, 220, 145, 0.1);
  border-radius: var(--radius-sm);
}
.live-dot {
  width: 6px;
  height: 6px;
  background: var(--success);
  border-radius: 50%;
  animation: pulse 1.6s ease-in-out infinite;
}
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}
.activity-list {
  display: flex;
  flex-direction: column;
}
.activity-item {
  display: flex;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid var(--border-subtle);
  &:last-child {
    border-bottom: none;
  }
}
.act-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-top: 5px;
  flex-shrink: 0;
}
.act-body {
  flex: 1;
  min-width: 0;
}
.act-text {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.5;
}
.act-user {
  color: var(--text-primary);
  font-weight: 500;
}
.act-time {
  font-size: 10px;
  color: var(--text-tertiary);
  margin-top: 4px;
  letter-spacing: 0.05em;
}

// 系统状态
.status-grid {
  display: grid;
  grid-template-columns: 1fr;
}
.status-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.status-title {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-primary);
}
.service-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px 32px;
}
.service-item {
  display: grid;
  grid-template-columns: 160px 1fr 50px;
  align-items: center;
  gap: 12px;
}
.svc-name {
  font-size: 11px;
  color: var(--text-secondary);
  letter-spacing: 0.08em;
}
.svc-bar {
  height: 4px;
  background: var(--border-default);
  border-radius: 2px;
  overflow: hidden;
}
.svc-bar i {
  display: block;
  height: 100%;
  border-radius: 2px;
  transition: width 0.6s var(--ease);
}
.svc-load {
  font-size: 12px;
  color: var(--text-primary);
  text-align: right;
  font-weight: 500;
}

// 响应式
@media (max-width: 1200px) {
  .kpi-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .main-grid {
    grid-template-columns: 1fr;
  }
  .service-list {
    grid-template-columns: 1fr;
  }
}
</style>
