const authService = require('../services/authService')

const authController = {
  async login(req, res, next) {
    try {
      const { username, password } = req.body
      const result = await authService.login(username, password)
      res.json(result)
    } catch (err) {
      next(err)
    }
  },

  async register(req, res, next) {
    try {
      const { username, password, display_name } = req.body
      const user = await authService.register(username, password, display_name)
      res.status(201).json(user)
    } catch (err) {
      next(err)
    }
  },

  async getMe(req, res, next) {
    try {
      const user = await authService.getMe(req.user.id)
      res.json(user)
    } catch (err) {
      next(err)
    }
  },
}

module.exports = authController
