const { getDb } = require('../config/database')

class User {
  static findAll() {
    const db = getDb()
    return db
      .prepare(
        'SELECT id, username, display_name, avatar_url, role, email, created_at, updated_at FROM users ORDER BY id',
      )
      .all()
  }

  static findById(id) {
    const db = getDb()
    return db
      .prepare(
        'SELECT id, username, display_name, avatar_url, role, email, created_at, updated_at FROM users WHERE id = ?',
      )
      .get(id)
  }

  static findByUsername(username) {
    const db = getDb()
    return db.prepare('SELECT * FROM users WHERE username = ?').get(username)
  }

  static create({ username, password, display_name, role, email }) {
    const db = getDb()
    const result = db
      .prepare(
        'INSERT INTO users (username, password, display_name, role, email) VALUES (?, ?, ?, ?, ?)',
      )
      .run(username, password, display_name, role || 'member', email || '')
    return this.findById(result.lastInsertRowid)
  }

  static update(id, { display_name, avatar_url, role, email }) {
    const db = getDb()
    const fields = []
    const values = []

    if (display_name !== undefined) {
      fields.push('display_name = ?')
      values.push(display_name)
    }
    if (avatar_url !== undefined) {
      fields.push('avatar_url = ?')
      values.push(avatar_url)
    }
    if (role !== undefined) {
      fields.push('role = ?')
      values.push(role)
    }
    if (email !== undefined) {
      fields.push('email = ?')
      values.push(email)
    }
    fields.push("updated_at = datetime('now')")
    values.push(id)

    db.prepare(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`).run(
      ...values,
    )
    return this.findById(id)
  }

  static delete(id) {
    const db = getDb()
    return db.prepare('DELETE FROM users WHERE id = ?').run(id)
  }

  static updatePassword(id, password) {
    const db = getDb()
    db.prepare(
      "UPDATE users SET password = ?, updated_at = datetime('now') WHERE id = ?",
    ).run(password, id)
  }

  static getBoardMembers(boardId) {
    const db = getDb()
    return db
      .prepare(
        `
      SELECT u.id, u.username, u.display_name, u.avatar_url, u.role, u.email, bm.role as board_role
      FROM users u
      JOIN board_members bm ON u.id = bm.user_id
      WHERE bm.board_id = ?
      ORDER BY u.display_name
    `,
      )
      .all(boardId)
  }
}

module.exports = User
