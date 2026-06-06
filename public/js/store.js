const Store = {
  state: {
    currentUser: null,
    token: localStorage.getItem('token'),
    boards: [],
    columns: [],
    tasks: [],
    users: [],
    boardMembers: [],
    sprints: [],
  },

  setUser(user) {
    this.state.currentUser = user
  },

  setToken(token) {
    this.state.token = token
    if (token) {
      localStorage.setItem('token', token)
    } else {
      localStorage.removeItem('token')
    }
  },

  clearAuth() {
    this.state.currentUser = null
    this.state.token = null
    localStorage.removeItem('token')
  },

  setBoards(boards) {
    this.state.boards = boards
  },

  setColumns(columns) {
    this.state.columns = columns
  },

  setTasks(tasks) {
    this.state.tasks = tasks
  },

  setUsers(users) {
    this.state.users = users
  },

  setBoardMembers(members) {
    this.state.boardMembers = members
  },

  setSprints(sprints) {
    this.state.sprints = sprints
  },
}
