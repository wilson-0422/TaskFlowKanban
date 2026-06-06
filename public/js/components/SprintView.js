app.component('sprint-view', {
  props: ['boardId'],
  emits: ['close'],
  data() {
    return {
      sprints: [],
      loading: true,
      showCreateForm: false,
      newSprint: { name: '', goal: '', start_date: '', end_date: '' },
      error: null,
    }
  },
  template: `
    <div class="modal-overlay" @click.self="$emit('close')">
      <div class="modal" style="max-width:700px">
        <div class="modal-header">
          <h2>Sprint管理</h2>
          <button class="modal-close" @click="$emit('close')">&times;</button>
        </div>
        <div class="modal-body">
          <div v-if="loading" style="text-align:center;padding:20px">加载中...</div>
          <div v-else>
            <div style="margin-bottom:16px">
              <button class="btn btn-primary" @click="showCreateForm = !showCreateForm">
                {{ showCreateForm ? '取消' : '+ 新建Sprint' }}
              </button>
            </div>

            <div v-if="showCreateForm" style="background:var(--bg);padding:16px;border-radius:8px;margin-bottom:16px">
              <div class="form-group">
                <label>Sprint名称</label>
                <input v-model="newSprint.name" type="text" placeholder="如: Sprint 1">
              </div>
              <div class="form-group">
                <label>Sprint目标</label>
                <input v-model="newSprint.goal" type="text" placeholder="本次Sprint的目标">
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
                <div class="form-group">
                  <label>开始日期</label>
                  <input v-model="newSprint.start_date" type="date">
                </div>
                <div class="form-group">
                  <label>结束日期</label>
                  <input v-model="newSprint.end_date" type="date">
                </div>
              </div>
              <div v-if="error" class="form-error">{{ error }}</div>
              <button class="btn btn-primary" @click="createSprint" style="margin-top:8px">创建</button>
            </div>

            <div v-if="sprints.length === 0" class="empty-state">暂无Sprint</div>
            <div class="sprint-list">
              <div v-for="sprint in sprints" :key="sprint.id" class="sprint-item"
                   :class="sprint.status">
                <div class="sprint-header">
                  <span class="sprint-name">{{ sprint.name }}</span>
                  <span class="sprint-dates">{{ sprint.start_date }} ~ {{ sprint.end_date }}</span>
                </div>
                <div v-if="sprint.goal" class="sprint-goal">目标: {{ sprint.goal }}</div>
                <div class="sprint-stats">
                  <span class="sprint-stat">状态: {{ statusText(sprint.status) }}</span>
                  <button class="btn btn-sm btn-outline" @click="viewSprintTasks(sprint)">查看任务</button>
                  <button v-if="sprint.status === 'planning'" class="btn btn-sm btn-primary" @click="startSprint(sprint)">开始</button>
                  <button v-if="sprint.status === 'active'" class="btn btn-sm btn-outline" @click="completeSprint(sprint)">完成</button>
                  <button class="btn btn-sm btn-danger" @click="deleteSprint(sprint)">删除</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  methods: {
    async fetchSprints() {
      try {
        this.sprints = await API.sprints.getByBoard(this.boardId)
      } catch (err) {
        this.error = '加载失败: ' + err.message
      } finally {
        this.loading = false
      }
    },
    async createSprint() {
      if (
        !this.newSprint.name ||
        !this.newSprint.start_date ||
        !this.newSprint.end_date
      ) {
        this.error = '请填写完整信息'
        return
      }
      try {
        await API.sprints.create({
          board_id: this.boardId,
          ...this.newSprint,
        })
        this.showCreateForm = false
        this.newSprint = { name: '', goal: '', start_date: '', end_date: '' }
        this.error = null
        this.fetchSprints()
      } catch (err) {
        this.error = err.message
      }
    },
    async startSprint(sprint) {
      await API.sprints.update(sprint.id, { status: 'active' })
      this.fetchSprints()
    },
    async completeSprint(sprint) {
      await API.sprints.update(sprint.id, { status: 'completed' })
      this.fetchSprints()
    },
    async deleteSprint(sprint) {
      if (!confirm('确定删除该Sprint?')) return
      await API.sprints.delete(sprint.id)
      this.fetchSprints()
    },
    viewSprintTasks(sprint) {
      window.alert(`Sprint "${sprint.name}" 的任务列表正在开发中`)
    },
    statusText(status) {
      const map = {
        planning: '规划中',
        active: '进行中',
        completed: '已完成',
        cancelled: '已取消',
      }
      return map[status] || status
    },
  },
  mounted() {
    this.fetchSprints()
  },
})
