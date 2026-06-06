app.component('nav-bar', {
  props: ['user', 'currentView'],
  emits: ['navigate', 'logout'],
  template: `
    <nav class="nav-bar">
      <div class="nav-brand" @click="$emit('navigate', 'boards')">TaskFlowKanban</div>
      <div class="nav-links">
        <div class="nav-link" :class="{ active: currentView === 'boards' || currentView === 'board-detail' }"
             @click="$emit('navigate', 'boards')">看板</div>
        <div class="nav-link" :class="{ active: currentView === 'users' }"
             @click="$emit('navigate', 'users')">用户管理</div>
      </div>
      <div class="nav-user">
        <span class="nav-user-name">{{ user.display_name }}</span>
        <span class="nav-user-role">{{ user.role === 'admin' ? '管理员' : user.role === 'manager' ? '管理者' : '成员' }}</span>
        <button class="btn btn-sm" @click="$emit('logout')">退出</button>
      </div>
    </nav>
  `,
})
