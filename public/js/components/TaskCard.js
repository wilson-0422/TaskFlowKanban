app.component('task-card', {
  props: ['task', 'draggable'],
  emits: ['dragstart', 'click'],
  template: `
    <div class="task-card"
         :class="['priority-' + task.priority, { dragging: false }]"
         :draggable="draggable"
         @dragstart="$emit('dragstart', $event)"
         @click="$emit('click')">
      <div class="task-labels" v-if="parsedLabels.length > 0">
        <span v-for="label in parsedLabels" :key="label" class="task-label">{{ label }}</span>
      </div>
      <div class="task-card-title">{{ task.title }}</div>
      <div class="task-card-meta">
        <span class="task-badge" :class="'badge-' + task.priority">
          {{ priorityText }}
        </span>
        <span v-if="task.assignee_name" style="font-size:12px">{{ task.assignee_name }}</span>
        <span v-if="task.due_date" style="font-size:12px">{{ task.due_date }}</span>
      </div>
    </div>
  `,
  computed: {
    parsedLabels() {
      try {
        return typeof task.labels === 'string'
          ? JSON.parse(task.labels)
          : task.labels || []
      } catch (e) {
        return []
      }
    },
    priorityText() {
      const map = { urgent: '紧急', high: '高', medium: '中', low: '低' }
      return map[this.task.priority] || '中'
    },
  },
})
