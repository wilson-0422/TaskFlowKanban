app.component('task-detail-modal', {
  props: ['task', 'columns', 'users', 'currentUser'],
  emits: ['close', 'update', 'delete', 'add-comment'],
  data() {
    return {
      editTitle: '',
      editDescription: '',
      editColumnId: null,
      editAssigneeId: null,
      editPriority: '',
      editDueDate: '',
      editStatus: '',
      editEstimatedHours: 0,
      editSpentHours: 0,
      comments: [],
      activities: [],
      newComment: '',
      showComments: true,
      loading: false,
    }
  },
  template: `
    <div class="modal-overlay" @click.self="$emit('close')">
      <div class="modal" style="max-width:700px">
        <div class="modal-header">
          <h2>任务详情</h2>
          <button class="modal-close" @click="$emit('close')">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <input v-model="editTitle" type="text" style="font-size:16px;font-weight:600;width:100%">
          </div>
          <div class="form-group">
            <label>描述</label>
            <textarea v-model="editDescription" placeholder="任务描述" style="width:100%"></textarea>
          </div>

          <div class="task-detail-grid">
            <div class="detail-field">
              <label>状态</label>
              <select v-model="editStatus">
                <option value="open">待办</option>
                <option value="in_progress">进行中</option>
                <option value="review">评审中</option>
                <option value="done">已完成</option>
                <option value="blocked">已阻塞</option>
              </select>
            </div>
            <div class="detail-field">
              <label>所属列</label>
              <select v-model="editColumnId">
                <option v-for="col in columns" :key="col.id" :value="col.id">{{ col.name }}</option>
              </select>
            </div>
            <div class="detail-field">
              <label>优先级</label>
              <select v-model="editPriority">
                <option value="low">低</option>
                <option value="medium">中</option>
                <option value="high">高</option>
                <option value="urgent">紧急</option>
              </select>
            </div>
            <div class="detail-field">
              <label>负责人</label>
              <select v-model="editAssigneeId">
                <option :value="null">未分配</option>
                <option v-for="u in users" :key="u.id" :value="u.id">{{ u.display_name }}</option>
              </select>
            </div>
            <div class="detail-field">
              <label>截止日期</label>
              <input v-model="editDueDate" type="date">
            </div>
            <div class="detail-field">
              <label>预估工时</label>
              <input v-model="editEstimatedHours" type="number" min="0" step="0.5">
            </div>
            <div class="detail-field">
              <label>已用工时</label>
              <input v-model="editSpentHours" type="number" min="0" step="0.5">
            </div>
          </div>

          <div style="display:flex;gap:8px;margin-bottom:16px">
            <button class="btn btn-primary" @click="handleUpdate" :disabled="loading">保存修改</button>
            <button class="btn btn-danger" @click="handleDelete">删除任务</button>
          </div>

          <div class="comments-section">
            <h4 style="margin-bottom:12px">评论</h4>
            <div v-if="comments.length === 0" style="color:var(--text-light);font-size:13px">暂无评论</div>
            <div v-for="comment in comments" :key="comment.id" class="comment-item">
              <div class="comment-header">
                <span class="comment-author">{{ comment.user_name }}</span>
                <span class="comment-time">{{ formatTime(comment.created_at) }}</span>
              </div>
              <div class="comment-content">{{ comment.content }}</div>
            </div>
            <div class="comment-form">
              <textarea v-model="newComment" placeholder="添加评论..." rows="2"></textarea>
              <button class="btn btn-primary btn-sm" @click="handleAddComment" :disabled="!newComment.trim()">发送</button>
            </div>
          </div>

          <div v-if="activities.length > 0" class="activities-list">
            <h4 style="margin-bottom:12px">活动记录</h4>
            <div v-for="act in activities" :key="act.id" class="activity-item">
              <span class="activity-user">{{ act.user_name }}</span>
              <span>{{ act.details }}</span>
              <span style="margin-left:auto;font-size:11px">{{ formatTime(act.created_at) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  methods: {
    async loadData() {
      try {
        const [comments, activities] = await Promise.all([
          API.tasks.getComments(this.task.id),
          API.tasks.getActivities(this.task.id),
        ])
        this.comments = comments
        this.activities = activities
      } catch (err) {
        console.error('加载详情失败:', err)
      }
    },
    async handleUpdate() {
      this.loading = true
      try {
        this.$emit('update', {
          id: this.task.id,
          title: this.editTitle,
          description: this.editDescription,
          column_id: this.editColumnId,
          assignee_id: this.editAssigneeId,
          priority: this.editPriority,
          status: this.editStatus,
          due_date: this.editDueDate,
          estimated_hours: parseFloat(this.editEstimatedHours) || 0,
          spent_hours: parseFloat(this.editSpentHours) || 0,
        })
      } finally {
        this.loading = false
      }
    },
    handleDelete() {
      this.$emit('delete', this.task.id)
    },
    handleAddComment() {
      if (!this.newComment.trim()) return
      this.$emit('add-comment', this.task.id, this.newComment)
      this.newComment = ''
      this.loadData()
    },
    formatTime(dateStr) {
      if (!dateStr) return ''
      return dateStr.replace('T', ' ').substring(0, 16)
    },
  },
  mounted() {
    this.editTitle = this.task.title
    this.editDescription = this.task.description || ''
    this.editColumnId = this.task.column_id
    this.editAssigneeId = this.task.assignee_id || null
    this.editPriority = this.task.priority
    this.editStatus = this.task.status
    this.editDueDate = this.task.due_date || ''
    this.editEstimatedHours = this.task.estimated_hours || 0
    this.editSpentHours = this.task.spent_hours || 0
    this.loadData()
  },
})
