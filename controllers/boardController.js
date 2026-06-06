const boardService = require('../services/boardService')

const boardController = {
  async getAll(req, res, next) {
    try {
      const boards = boardService.getAll(req.user.id)
      res.json(boards)
    } catch (err) {
      next(err)
    }
  },

  async getOne(req, res, next) {
    try {
      const board = boardService.getOne(req.params.id)
      if (!board) return res.status(404).json({ error: '看板不存在' })
      res.json(board)
    } catch (err) {
      next(err)
    }
  },

  async create(req, res, next) {
    try {
      const board = boardService.create({ ...req.body, owner_id: req.user.id })
      res.status(201).json(board)
    } catch (err) {
      next(err)
    }
  },

  async update(req, res, next) {
    try {
      const board = boardService.update(req.params.id, req.body)
      res.json(board)
    } catch (err) {
      next(err)
    }
  },

  async delete(req, res, next) {
    try {
      boardService.delete(req.params.id)
      res.json({ message: '看板已删除' })
    } catch (err) {
      next(err)
    }
  },

  async getColumns(req, res, next) {
    try {
      const columns = boardService.getColumns(req.params.id)
      res.json(columns)
    } catch (err) {
      next(err)
    }
  },

  async getTasksByBoard(req, res, next) {
    try {
      const tasks = boardService.getTasksByBoard(req.params.id)
      res.json(tasks)
    } catch (err) {
      next(err)
    }
  },

  async getStats(req, res, next) {
    try {
      const stats = boardService.getStats(req.params.id)
      res.json(stats)
    } catch (err) {
      next(err)
    }
  },

  async addMember(req, res, next) {
    try {
      const { user_id, role } = req.body
      boardService.addMember(req.params.id, user_id, role)
      res.json({ message: '成员已添加' })
    } catch (err) {
      next(err)
    }
  },

  async removeMember(req, res, next) {
    try {
      boardService.removeMember(req.params.id, req.params.userId)
      res.json({ message: '成员已移除' })
    } catch (err) {
      next(err)
    }
  },

  async updateMemberRole(req, res, next) {
    try {
      boardService.updateMemberRole(
        req.params.id,
        req.params.userId,
        req.body.role,
      )
      res.json({ message: '成员角色已更新' })
    } catch (err) {
      next(err)
    }
  },
}

module.exports = boardController
