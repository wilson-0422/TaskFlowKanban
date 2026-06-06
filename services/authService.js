const bcrypt = require('bcryptjs')
const User = require('../models/User')
const { generateToken } = require('../middleware/auth')

class AuthService {
  async login(username, password) {
    const user = User.findByUsername(username)
    if (!user) {
      const err = new Error('用户名或密码错误')
      err.status = 401
      throw err
    }

    const valid = await bcrypt.compare(password, user.password)
    if (!valid) {
      const err = new Error('用户名或密码错误')
      err.status = 401
      throw err
    }

    const token = generateToken(user)

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        display_name: user.display_name,
        role: user.role,
        email: user.email,
        avatar_url: user.avatar_url,
      },
    }
  }

  async register(username, password, display_name) {
    const existing = User.findByUsername(username)
    if (existing) {
      const err = new Error('用户名已存在')
      err.status = 409
      throw err
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const user = User.create({
      username,
      password: hashedPassword,
      display_name,
      role: 'member',
      email: '',
    })

    return {
      id: user.id,
      username: user.username,
      display_name: user.display_name,
      role: user.role,
      email: user.email,
    }
  }

  getMe(userId) {
    const user = User.findById(userId)
    if (!user) {
      const err = new Error('用户不存在')
      err.status = 404
      throw err
    }
    return user
  }
}

module.exports = new AuthService()
