const Sprint = require('../models/Sprint')
const Task = require('../models/Task')

class SprintService {
  getByBoard(boardId) {
    return Sprint.findByBoard(boardId)
  }

  getOne(id) {
    return Sprint.findById(id)
  }

  create(data) {
    return Sprint.create(data)
  }

  update(id, data) {
    return Sprint.update(id, data)
  }

  delete(id) {
    return Sprint.delete(id)
  }

  addTask(sprintId, taskId) {
    return Task.addToSprint(sprintId, taskId)
  }

  removeTask(sprintId, taskId) {
    return Task.removeFromSprint(sprintId, taskId)
  }

  getTasks(sprintId) {
    return Task.findBySprint(sprintId)
  }

  getStats(sprintId) {
    return Sprint.getSprintStats(sprintId)
  }

  getBurnDown(sprintId) {
    return Sprint.getBurnDownData(sprintId)
  }
}

module.exports = new SprintService()
