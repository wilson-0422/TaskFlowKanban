app.component('user-manage', {
  data() {
    return {
      users: [],
      loading: true,
      error: null,
    }
  },
  template: `
    <div>
      <h2 class="section-title">用户管理</h2>
      <div v-if="loading" class="empty-state">加载中...</div>
      <div v-else-if="error" class="empty-state">{{ error }}</div>
      <table v-else class="users-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>用户名</th>
            <th>显示名称</th>
            <th>角色</th>
            <th>邮箱</th>
            <th>注册时间</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in users" :key="user.id">
            <td>{{ user.id }}</td>
            <td>{{ user.username }}</td>
            <td>{{ user.display_name }}</td>
            <td>
              <span class="role-badge" :class="'role-' + user.role">
                {{ roleText(user.role) }}
              </span>
            </td>
            <td>{{ user.email || '-' }}</td>
            <td>{{ formatDate(user.created_at) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  methods: {
    async fetchUsers() {
      try {
        this.users = await API.users.getAll()
      } catch (err) {
        this.error = '加载失败: ' + err.message
      } finally {
        this.loading = false
      }
    },
    roleText(role) {
      const map = { admin: '管理员', manager: '管理者', member: '成员' }
      return map[role] || role
    },
    formatDate(dateStr) {
      if (!dateStr) return ''
      return dateStr.substring(0, 10)
    },
  },
  mounted() {
    this.fetchUsers()
  },
})
