const API = {
  baseUrl: '/api',

  getToken() {
    return localStorage.getItem('token')
  },

  async request(method, path, body = null) {
    const headers = {
      'Content-Type': 'application/json',
    }
    const token = this.getToken()
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    const options = { method, headers }
    if (body) {
      options.body = JSON.stringify(body)
    }

    const res = await fetch(`${this.baseUrl}${path}`, options)
    const data = await res.json()

    if (!res.ok) {
      const err = new Error(data.error || '请求失败')
      err.status = res.status
      throw err
    }

    return data
  },

  get(path) {
    return this.request('GET', path)
  },
  post(path, body) {
    return this.request('POST', path, body)
  },
  put(path, body) {
    return this.request('PUT', path, body)
  },
  delete(path) {
    return this.request('DELETE', path)
  },

  auth: {
    login(username, password) {
      return API.post('/auth/login', { username, password })
    },
    register(username, password, display_name) {
      return API.post('/auth/register', { username, password, display_name })
    },
    me() {
      return API.get('/auth/me')
    },
  },

  boards: {
    getAll() {
      return API.get('/boards')
    },
    getOne(id) {
      return API.get(`/boards/${id}`)
    },
    create(data) {
      return API.post('/boards', data)
    },
    update(id, data) {
      return API.put(`/boards/${id}`, data)
    },
    delete(id) {
      return API.delete(`/boards/${id}`)
    },
    getColumns(id) {
      return API.get(`/boards/${id}/columns`)
    },
    getTasks(id) {
      return API.get(`/boards/${id}/tasks`)
    },
    getStats(id) {
      return API.get(`/boards/${id}/stats`)
    },
    addMember(id, userId, role) {
      return API.post(`/boards/${id}/members`, { user_id: userId, role })
    },
    removeMember(id, userId) {
      return API.delete(`/boards/${id}/members/${userId}`)
    },
    updateMemberRole(id, userId, role) {
      return API.put(`/boards/${id}/members/${userId}`, { role })
    },
  },

  tasks: {
    create(data) {
      return API.post('/tasks', data)
    },
    getOne(id) {
      return API.get(`/tasks/${id}`)
    },
    update(id, data) {
      return API.put(`/tasks/${id}`, data)
    },
    delete(id) {
      return API.delete(`/tasks/${id}`)
    },
    updatePosition(id, column_id, position) {
      return API.put(`/tasks/${id}/position`, { column_id, position })
    },
    reorderColumn(columnId, taskIds) {
      return API.put(`/tasks/reorder/column/${columnId}`, { taskIds })
    },
    getComments(taskId) {
      return API.get(`/tasks/${taskId}/comments`)
    },
    addComment(taskId, content) {
      return API.post(`/tasks/${taskId}/comments`, { content })
    },
    getActivities(taskId) {
      return API.get(`/tasks/${taskId}/activities`)
    },
  },

  users: {
    getAll() {
      return API.get('/users')
    },
    getOne(id) {
      return API.get(`/users/${id}`)
    },
    update(id, data) {
      return API.put(`/users/${id}`, data)
    },
    delete(id) {
      return API.delete(`/users/${id}`)
    },
  },

  sprints: {
    getByBoard(boardId) {
      return API.get(`/sprints/board/${boardId}`)
    },
    getOne(id) {
      return API.get(`/sprints/${id}`)
    },
    create(data) {
      return API.post('/sprints', data)
    },
    update(id, data) {
      return API.put(`/sprints/${id}`, data)
    },
    delete(id) {
      return API.delete(`/sprints/${id}`)
    },
    addTask(sprintId, taskId) {
      return API.post(`/sprints/${sprintId}/tasks/${taskId}`)
    },
    removeTask(sprintId, taskId) {
      return API.delete(`/sprints/${sprintId}/tasks/${taskId}`)
    },
    getTasks(sprintId) {
      return API.get(`/sprints/${sprintId}/tasks`)
    },
    getStats(sprintId) {
      return API.get(`/sprints/${sprintId}/stats`)
    },
    getBurnDown(sprintId) {
      return API.get(`/sprints/${sprintId}/burndown`)
    },
  },
}
