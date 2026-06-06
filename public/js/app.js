const { createApp } = Vue

const app = createApp({
  data() {
    return {
      loading: true,
      currentUser: null,
      currentView: 'boards',
      selectedBoard: null,
      columns: [],
      tasks: [],
      boardMembers: [],
      showTaskForm: false,
      editingTask: null,
      detailTask: null,
      showSprintModal: false,
      showMemberModal: false,
      draggedTask: null,
      toast: null,
    }
  },

  methods: {
    async init() {
      const token = localStorage.getItem('token')
      if (token) {
        try {
          const user = await API.auth.me()
          this.currentUser = user
        } catch (err) {
          localStorage.removeItem('token')
        }
      }
      this.loading = false
    },

    handleLoginSuccess(user, token) {
      this.currentUser = user
      localStorage.setItem('token', token)
      this.currentView = 'boards'
    },

    handleLogout() {
      this.currentUser = null
      localStorage.removeItem('token')
      this.currentView = 'boards'
      this.selectedBoard = null
    },

    navigate(view) {
      this.currentView = view
      if (view !== 'board-detail') {
        this.selectedBoard = null
      }
    },

    async selectBoard(board) {
      try {
        const [columns, tasks, members] = await Promise.all([
          API.boards.getColumns(board.id),
          API.boards.getTasks(board.id),
          API.users.getAll(),
        ])

        this.selectedBoard = board
        this.columns = columns
        this.tasks = tasks
        this.boardMembers = members
        this.currentView = 'board-detail'
      } catch (err) {
        this.showToast('加载看板失败: ' + err.message, 'error')
      }
    },

    async createBoard() {
      const name = prompt('请输入看板名称:')
      if (!name) return
      const desc = prompt('请输入看板描述:') || ''

      try {
        await API.boards.create({ name, description: desc })
        this.showToast('看板创建成功', 'success')
        this.navigate('boards')
      } catch (err) {
        this.showToast('创建失败: ' + err.message, 'error')
      }
    },

    getColumnTasks(columnId) {
      return this.tasks
        .filter((t) => t.column_id === columnId)
        .sort((a, b) => a.position - b.position)
    },

    handleDragStart(event, task) {
      this.draggedTask = task
      event.dataTransfer.effectAllowed = 'move'
      event.dataTransfer.setData('text/plain', task.id)
    },

    async handleDrop(event, columnId) {
      event.preventDefault()
      if (!this.draggedTask) return

      try {
        const tasksInColumn = this.getColumnTasks(columnId)
        const newPosition = tasksInColumn.length

        await API.tasks.updatePosition(
          this.draggedTask.id,
          columnId,
          newPosition,
        )

        const taskIdx = this.tasks.findIndex(
          (t) => t.id === this.draggedTask.id,
        )
        if (taskIdx >= 0) {
          this.tasks[taskIdx].column_id = columnId
          this.tasks[taskIdx].position = newPosition
        }

        this.showToast('任务已移动', 'success')
      } catch (err) {
        this.showToast('移动失败: ' + err.message, 'error')
      }

      this.draggedTask = null
    },

    openTaskDetail(task) {
      this.detailTask = { ...task }
    },

    async handleTaskSave(taskData) {
      try {
        if (taskData.id) {
          const updated = await API.tasks.update(taskData.id, taskData)
          const idx = this.tasks.findIndex((t) => t.id === updated.id)
          if (idx >= 0) this.tasks[idx] = updated
          this.showToast('任务已更新', 'success')
        } else {
          const created = await API.tasks.create(taskData)
          this.tasks.push(created)
          this.showToast('任务已创建', 'success')
        }
        this.closeTaskForm()
      } catch (err) {
        this.showToast('保存失败: ' + err.message, 'error')
      }
    },

    async handleTaskDelete(taskId) {
      if (!confirm('确定要删除该任务吗？')) return
      try {
        await API.tasks.delete(taskId)
        this.tasks = this.tasks.filter((t) => t.id !== taskId)
        this.closeTaskForm()
        this.showToast('任务已删除', 'success')
      } catch (err) {
        this.showToast('删除失败: ' + err.message, 'error')
      }
    },

    async handleTaskUpdate(taskData) {
      try {
        const updated = await API.tasks.update(taskData.id, taskData)
        const idx = this.tasks.findIndex((t) => t.id === updated.id)
        if (idx >= 0) this.tasks[idx] = updated
        this.detailTask = updated
        this.showToast('任务已更新', 'success')
      } catch (err) {
        this.showToast('更新失败: ' + err.message, 'error')
      }
    },

    async handleTaskDeleteFromDetail(taskId) {
      if (!confirm('确定要删除该任务吗？')) return
      try {
        await API.tasks.delete(taskId)
        this.tasks = this.tasks.filter((t) => t.id !== taskId)
        this.detailTask = null
        this.showToast('任务已删除', 'success')
      } catch (err) {
        this.showToast('删除失败: ' + err.message, 'error')
      }
    },

    async handleAddComment(taskId, content) {
      try {
        await API.tasks.addComment(taskId, content)
        const comments = await API.tasks.getComments(taskId)
        if (this.detailTask) {
          this.detailTask.comments = comments
        }
        this.showToast('评论已添加', 'success')
      } catch (err) {
        this.showToast('添加评论失败: ' + err.message, 'error')
      }
    },

    closeTaskForm() {
      this.showTaskForm = false
      this.editingTask = null
    },

    showToast(message, type = 'success') {
      this.toast = { message, type }
      setTimeout(() => {
        this.toast = null
      }, 3000)
    },
  },

  mounted() {
    this.init()
  },
})

app.mount('#app')
