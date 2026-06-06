const User = require('../models/User')

class UserService {
  getAll() {
    return User.findAll()
  }

  getOne(id) {
    return User.findById(id)
  }

  update(id, data) {
    return User.update(id, data)
  }

  delete(id) {
    return User.delete(id)
  }
}

module.exports = new UserService()
