const Board = require('../models/Board')
const Task = require('../models/Task')
const User = require('../models/User')

class BoardService {
  getAll(userId) {
    return Board.findAll(userId)
  }

  getOne(id) {
    return Board.findById(id)
  }

  create(data) {
    return Board.create(data)
  }

  update(id, data) {
    return Board.update(id, data)
  }

  delete(id) {
    return Board.delete(id)
  }

  getColumns(boardId) {
    return Board.getColumns(boardId)
  }

  getTasksByBoard(boardId) {
    return Task.findByBoard(boardId)
  }

  getStats(boardId) {
    return Board.getBoardStats(boardId)
  }

  addMember(boardId, userId, role) {
    return Board.addMember(boardId, userId, role)
  }

  removeMember(boardId, userId) {
    return Board.removeMember(boardId, userId)
  }

  updateMemberRole(boardId, userId, role) {
    return Board.updateMemberRole(boardId, userId, role)
  }

  getMembers(boardId) {
    return User.getBoardMembers(boardId)
  }
}

module.exports = new BoardService()
