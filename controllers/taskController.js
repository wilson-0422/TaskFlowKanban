const taskService = require('../services/taskService')

const taskController = {
  async create(req, res, next) {
    try {
      const task = taskService.create(req.body, req.user.id)
      res.status(201).json(task)
    } catch (err) {
      next(err)
    }
  },

  async getOne(req, res, next) {
    try {
      const task = taskService.getOne(req.params.id)
      if (!task) return res.status(404).json({ error: '任务不存在' })
      res.json(task)
    } catch (err) {
      next(err)
    }
  },

  async update(req, res, next) {
    try {
      const task = taskService.update(req.params.id, req.body, req.user.id)
      res.json(task)
    } catch (err) {
      next(err)
    }
  },

  async delete(req, res, next) {
    try {
      taskService.delete(req.params.id)
      res.json({ message: '任务已删除' })
    } catch (err) {
      next(err)
    }
  },

  async updatePosition(req, res, next) {
    try {
      const { column_id, position } = req.body
      const task = taskService.updatePosition(
        req.params.id,
        column_id,
        position,
        req.user.id,
      )
      res.json(task)
    } catch (err) {
      next(err)
    }
  },

  async addComment(req, res, next) {
    try {
      const comment = taskService.addComment(
        req.params.id,
        req.user.id,
        req.body.content,
      )
      res.status(201).json(comment)
    } catch (err) {
      next(err)
    }
  },

  async getComments(req, res, next) {
    try {
      const comments = taskService.getComments(req.params.id)
      res.json(comments)
    } catch (err) {
      next(err)
    }
  },

  async getActivities(req, res, next) {
    try {
      const activities = taskService.getActivities(req.params.id)
      res.json(activities)
    } catch (err) {
      next(err)
    }
  },

  async reorderColumn(req, res, next) {
    try {
      const { taskIds } = req.body
      taskService.reorderColumn(req.params.columnId, taskIds)
      res.json({ message: '排序已更新' })
    } catch (err) {
      next(err)
    }
  },
}

module.exports = taskController
