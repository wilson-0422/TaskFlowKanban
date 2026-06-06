app.component('member-manage', {
  props: ['boardId'],
  emits: ['close'],
  data() {
    return {
      members: [],
      allUsers: [],
      loading: true,
      showAddForm: false,
      selectedUserId: null,
      selectedRole: 'member',
      error: null,
    }
  },
  template: `
    <div class="modal-overlay" @click.self="$emit('close')">
      <div class="modal" style="max-width:500px">
        <div class="modal-header">
          <h2>成员管理</h2>
          <button class="modal-close" @click="$emit('close')">&times;</button>
        </div>
        <div class="modal-body">
          <div v-if="loading" style="text-align:center;padding:20px">加载中...</div>
          <div v-else>
            <div style="margin-bottom:16px">
              <button class="btn btn-primary btn-sm" @click="showAddForm = !showAddForm">
                {{ showAddForm ? '取消' : '+ 添加成员' }}
              </button>
            </div>

            <div v-if="showAddForm" style="background:var(--bg);padding:12px;border-radius:8px;margin-bottom:16px;display:flex;gap:8px;align-items:center">
              <select v-model="selectedUserId" style="flex:1">
                <option :value="null">选择用户</option>
                <option v-for="u in availableUsers" :key="u.id" :value="u.id">{{ u.display_name }} ({{ u.username }})</option>
              </select>
              <select v-model="selectedRole">
                <option value="member">成员</option>
                <option value="admin">管理员</option>
                <option value="viewer">观察者</option>
              </select>
              <button class="btn btn-primary btn-sm" @click="addMember" :disabled="!selectedUserId">添加</button>
            </div>
            <div v-if="error" class="form-error">{{ error }}</div>

            <div class="member-list">
              <div v-for="m in members" :key="m.id" class="member-item">
                <div class="member-info">
                  <span class="member-name">{{ m.display_name }}</span>
                  <span class="member-role">({{ m.username }})</span>
                </div>
                <div style="display:flex;gap:8px;align-items:center">
                  <select v-model="m.board_role" @change="updateRole(m)">
                    <option value="admin">管理员</option>
                    <option value="member">成员</option>
                    <option value="viewer">观察者</option>
                  </select>
                  <button class="btn btn-sm btn-danger" @click="removeMember(m)">移除</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  computed: {
    availableUsers() {
      const memberIds = this.members.map((m) => m.id)
      return this.allUsers.filter((u) => !memberIds.includes(u.id))
    },
  },
  methods: {
    async fetchData() {
      try {
        const [members, allUsers] = await Promise.all([
          API.users.getAll(),
          API.users.getAll(),
        ])
        this.allUsers = allUsers
        this.members = members
      } catch (err) {
        this.error = '加载失败: ' + err.message
      } finally {
        this.loading = false
      }
    },
    async addMember() {
      try {
        await API.boards.addMember(
          this.boardId,
          this.selectedUserId,
          this.selectedRole,
        )
        this.showAddForm = false
        this.selectedUserId = null
        this.fetchData()
      } catch (err) {
        this.error = err.message
      }
    },
    async removeMember(member) {
      if (!confirm('确定移除该成员?')) return
      try {
        await API.boards.removeMember(this.boardId, member.id)
        this.fetchData()
      } catch (err) {
        this.error = err.message
      }
    },
    async updateRole(member) {
      try {
        await API.boards.updateMemberRole(
          this.boardId,
          member.id,
          member.board_role,
        )
      } catch (err) {
        this.error = err.message
      }
    },
  },
  mounted() {
    this.fetchData()
  },
})
