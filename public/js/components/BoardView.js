app.component('board-view', {
  emits: ['select-board', 'create-board'],
  data() {
    return {
      boards: [],
      loading: true,
      error: null,
    }
  },
  template: `
    <div>
      <h2 class="section-title">我的看板</h2>
      <div v-if="loading" class="empty-state">
        <div class="loading-spinner"></div>
        <p>加载中...</p>
      </div>
      <div v-else-if="error" class="empty-state">
        <p>{{ error }}</p>
        <button class="btn btn-primary" @click="fetchBoards">重新加载</button>
      </div>
      <div v-else class="boards-grid">
        <div v-for="board in boards" :key="board.id" class="board-card"
             :style="{ borderLeftColor: board.color }"
             @click="$emit('select-board', board)">
          <h3>{{ board.name }}</h3>
          <p class="board-desc">{{ board.description || '暂无描述' }}</p>
          <div class="board-meta">
            <span>{{ board.owner_name }}</span>
            <span>{{ formatDate(board.updated_at) }}</span>
          </div>
        </div>
        <div class="board-card board-card-add" @click="$emit('create-board')">
          + 创建新看板
        </div>
      </div>
    </div>
  `,
  methods: {
    async fetchBoards() {
      this.loading = true
      this.error = null
      try {
        this.boards = await API.boards.getAll()
      } catch (err) {
        this.error = '加载看板失败: ' + err.message
      } finally {
        this.loading = false
      }
    },
    formatDate(dateStr) {
      if (!dateStr) return ''
      return dateStr.substring(0, 10)
    },
  },
  mounted() {
    this.fetchBoards()
  },
})
