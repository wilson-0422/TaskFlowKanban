const userService = require('../services/userService')

const userController = {
  async getAll(req, res, next) {
    try {
      const users = userService.getAll()
      res.json(users)
    } catch (err) {
      next(err)
    }
  },

  async getOne(req, res, next) {
    try {
      const user = userService.getOne(req.params.id)
      if (!user) return res.status(404).json({ error: '用户不存在' })
      res.json(user)
    } catch (err) {
      next(err)
    }
  },

  async update(req, res, next) {
    try {
      const user = userService.update(req.params.id, req.body)
      res.json(user)
    } catch (err) {
      next(err)
    }
  },

  async delete(req, res, next) {
    try {
      userService.delete(req.params.id)
      res.json({ message: '用户已删除' })
    } catch (err) {
      next(err)
    }
  },
}

module.exports = userController
