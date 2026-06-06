const sprintService = require('../services/sprintService')

const sprintController = {
  async getByBoard(req, res, next) {
    try {
      const sprints = sprintService.getByBoard(req.params.boardId)
      res.json(sprints)
    } catch (err) {
      next(err)
    }
  },

  async getOne(req, res, next) {
    try {
      const sprint = sprintService.getOne(req.params.id)
      if (!sprint) return res.status(404).json({ error: 'Sprint不存在' })
      res.json(sprint)
    } catch (err) {
      next(err)
    }
  },

  async create(req, res, next) {
    try {
      const sprint = sprintService.create(req.body)
      res.status(201).json(sprint)
    } catch (err) {
      next(err)
    }
  },

  async update(req, res, next) {
    try {
      const sprint = sprintService.update(req.params.id, req.body)
      res.json(sprint)
    } catch (err) {
      next(err)
    }
  },

  async delete(req, res, next) {
    try {
      sprintService.delete(req.params.id)
      res.json({ message: 'Sprint已删除' })
    } catch (err) {
      next(err)
    }
  },

  async addTask(req, res, next) {
    try {
      sprintService.addTask(req.params.id, req.params.taskId)
      res.json({ message: '任务已添加到Sprint' })
    } catch (err) {
      next(err)
    }
  },

  async removeTask(req, res, next) {
    try {
      sprintService.removeTask(req.params.id, req.params.taskId)
      res.json({ message: '任务已从Sprint移除' })
    } catch (err) {
      next(err)
    }
  },

  async getTasks(req, res, next) {
    try {
      const tasks = sprintService.getTasks(req.params.id)
      res.json(tasks)
    } catch (err) {
      next(err)
    }
  },

  async getStats(req, res, next) {
    try {
      const stats = sprintService.getStats(req.params.id)
      res.json(stats)
    } catch (err) {
      next(err)
    }
  },

  async getBurnDown(req, res, next) {
    try {
      const data = sprintService.getBurnDown(req.params.id)
      res.json(data)
    } catch (err) {
      next(err)
    }
  },
}

module.exports = sprintController
