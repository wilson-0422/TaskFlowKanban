app.component('login-form', {
  emits: ['login-success'],
  data() {
    return {
      username: '',
      password: '',
      error: '',
      loading: false,
      showRegister: false,
      regUsername: '',
      regPassword: '',
      regDisplayName: '',
      regError: '',
    }
  },
  template: `
    <div class="login-container">
      <div class="login-card">
        <template v-if="!showRegister">
          <h1>TaskFlowKanban</h1>
          <p class="subtitle">看板项目管理工具</p>
          <form @submit.prevent="handleLogin">
            <div class="form-group">
              <label>用户名</label>
              <input v-model="username" type="text" placeholder="请输入用户名" required>
            </div>
            <div class="form-group">
              <label>密码</label>
              <input v-model="password" type="password" placeholder="请输入密码" required>
            </div>
            <div v-if="error" class="form-error">{{ error }}</div>
            <button type="submit" class="btn btn-primary" style="width:100%;margin-top:12px" :disabled="loading">
              {{ loading ? '登录中...' : '登录' }}
            </button>
          </form>
          <p style="text-align:center;margin-top:16px;font-size:13px;color:var(--text-light)">
            还没有账号？<a href="#" @click.prevent="showRegister = true" style="color:var(--primary)">注册</a>
          </p>
          <p style="text-align:center;margin-top:8px;font-size:12px;color:var(--text-light)">
            默认账号: admin/admin123 或 user/user123
          </p>
        </template>
        <template v-else>
          <h1>注册账号</h1>
          <p class="subtitle">创建您的TaskFlowKanban账号</p>
          <form @submit.prevent="handleRegister">
            <div class="form-group">
              <label>用户名</label>
              <input v-model="regUsername" type="text" placeholder="3-50个字符" required>
            </div>
            <div class="form-group">
              <label>显示名称</label>
              <input v-model="regDisplayName" type="text" placeholder="您的显示名称" required>
            </div>
            <div class="form-group">
              <label>密码</label>
              <input v-model="regPassword" type="password" placeholder="至少6位" required>
            </div>
            <div v-if="regError" class="form-error">{{ regError }}</div>
            <button type="submit" class="btn btn-primary" style="width:100%;margin-top:12px" :disabled="loading">
              {{ loading ? '注册中...' : '注册' }}
            </button>
          </form>
          <p style="text-align:center;margin-top:16px;font-size:13px;color:var(--text-light)">
            已有账号？<a href="#" @click.prevent="showRegister = false" style="color:var(--primary)">登录</a>
          </p>
        </template>
      </div>
    </div>
  `,
  methods: {
    async handleLogin() {
      this.error = ''
      this.loading = true
      try {
        const result = await API.auth.login(this.username, this.password)
        this.$emit('login-success', result.user, result.token)
      } catch (err) {
        this.error = err.message
      } finally {
        this.loading = false
      }
    },
    async handleRegister() {
      this.regError = ''
      this.loading = true
      try {
        await API.auth.register(
          this.regUsername,
          this.regPassword,
          this.regDisplayName,
        )
        const result = await API.auth.login(this.regUsername, this.regPassword)
        this.$emit('login-success', result.user, result.token)
      } catch (err) {
        this.regError = err.message
      } finally {
        this.loading = false
      }
    },
  },
})
