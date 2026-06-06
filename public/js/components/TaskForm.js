app.component('task-form', {
  props: ['boardId', 'columns', 'users', 'editTask'],
  emits: ['close', 'save', 'delete'],
  data() {
    return {
      title: '',
      description: '',
      column_id: '',
      assignee_id: '',
      priority: 'medium',
      due_date: '',
      estimated_hours: '',
      labels: '',
      error: '',
      saving: false
    };
  },
  template: `
    <div class="modal-overlay" @click.self="$emit('close')">
      <div class="modal">
        <div class="modal-header">
          <h2>{{ editTask ? '编辑任务' : '新建任务' }}</h2>
          <button class="modal-close" @click="$emit('close')">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>任务标题 *</label>
            <input v-model="title" type="text" placeholder="请输入任务标题" required>
          </div>
          <div class="form-group">
            <label>描述</label>
            <textarea v-model="description" placeholder="任务描述"></textarea>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
            <div class="form-group">
              <label>所属列</label>
              <select v-model="column_id">
                <option v-for="col in columns" :key="col.id" :value="col.id">{{ col.name }}</option>
              </select>
            </div>
            <div class="form-group">
              <label>优先级</label>
              <select v-model="priority">
                <option value="low">低</option>
                <option value="medium">中</option>
                <option value="high">高</option>
                <option value="urgent">紧急</option>
              </select>
            </div>
            <div class="form-group">
              <label>负责人</label>
              <select v-model="assignee_id">
                <option :value="null">未分配</option>
                <option v-for="u in users" :key="u.id" :value="u.id">{{ u.display_name }}</option>
              </select>
            </div>
            <div class="form-group">
              <label>截止日期</label>
              <input v-model="due_date" type="date">
            </div>
            <div class="form-group">
              <label>预估工时(小时)</label>
              <input v-model="estimated_hours" type="number" min="0" step="0.5">
            </div>
            <div class="form-group">
              <label>标签 (逗号分隔)</label>
              <input v-model="labels" type="text" placeholder="前端,后端,紧急">
            </div>
          </div>
          <div v-if="error" class="form-error">{{ error }}</div>
        </div>
        <div class="modal-footer">
          <button v-if="editTask" class="btn btn-danger" @click="$emit('delete', editTask.id)">删除</button>
          <button class="btn" @click="$emit('close')">取消</button>
          <button class="btn btn-primary" @click="handleSave" :disabled="saving">
            {{ saving ? '保存中...' : '保存' }}
          </button>
        </div>
      </div>
    </div>
  `,
  methods: {
    async handleSave() {
      if (!this.title.trim()) {
        this.error = '请输入任务标题';
        return;
      }
      this.error = '';
      this.saving = true;
      try {
        const labelArray = this.labels ? this.labels.split(',').map(l => l.trim()).filter(Boolean) : [];
        const data = {
          id: this.editTask ? this.editTask.id : undefined,
          title: this.title,
          description: this.description,
          board_id: this.boardId,
          column_id: this.column_id || this.columns[0]?.id,
          assignee_id: this.assignee_id || null,
          priority: this.priority,
          due_date: this.due_date || null,
          estimated_hours: this.estimated_hours ? parseFloat(this.estimated_hours) : 0,
          labels: labelArray
        };
        this.$emit('save', data);
      } catch (err) {
        this.error = err.message;
      } finally {
        this.saving = false;
      }
    }
  },
  mounted() {
    if (this.editTask) {
      this.title = this.editTask.title;
      this.description = this.editTask.description || '';
      this.column_id = this.editTask.column_id;
      this.assignee_id = this.editTask.assignee_id || '';
      this.priority = this.editTask.priority;
      this.due_date = this.editTask.due_date || '';
      this.estimated_hours = this.editTask.estimated_hours || '';
      try {
        const labels = typeof this.editTask.labels === 'string' ? JSON.parse(this.editTask.labels) : (this.editTask.labels || []);
        this.labels = labels.join(', ');
      } catch (e) {
        this.labels = '';
      }
    } else if (this.columns.length > 0) {
      this.column_id = this.columns[0].id;
    }
  }
});