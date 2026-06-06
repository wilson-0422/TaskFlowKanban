const { getDb } = require('../config/database')

class Comment {
  static findByTask(taskId) {
    const db = getDb()
    return db
      .prepare(
        `
      SELECT c.*, u.display_name as user_name, u.avatar_url as user_avatar
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.task_id = ?
      ORDER BY c.created_at
    `,
      )
      .all(taskId)
  }

  static create({ task_id, user_id, content }) {
    const db = getDb()
    const result = db
      .prepare(
        'INSERT INTO comments (task_id, user_id, content) VALUES (?, ?, ?)',
      )
      .run(task_id, user_id, content)

    return db
      .prepare(
        `
      SELECT c.*, u.display_name as user_name, u.avatar_url as user_avatar
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.id = ?
    `,
      )
      .get(result.lastInsertRowid)
  }

  static update(id, content) {
    const db = getDb()
    db.prepare(
      "UPDATE comments SET content = ?, updated_at = datetime('now') WHERE id = ?",
    ).run(content, id)
    return db
      .prepare(
        `
      SELECT c.*, u.display_name as user_name, u.avatar_url as user_avatar
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.id = ?
    `,
      )
      .get(id)
  }

  static delete(id) {
    const db = getDb()
    return db.prepare('DELETE FROM comments WHERE id = ?').run(id)
  }

  static addActivity({ task_id, user_id, action, details }) {
    const db = getDb()
    db.prepare(
      'INSERT INTO task_activities (task_id, user_id, action, details) VALUES (?, ?, ?, ?)',
    ).run(task_id, user_id, action, details || '')
  }

  static getActivities(taskId) {
    const db = getDb()
    return db
      .prepare(
        `
      SELECT a.*, u.display_name as user_name
      FROM task_activities a
      JOIN users u ON a.user_id = u.id
      WHERE a.task_id = ?
      ORDER BY a.created_at DESC
    `,
      )
      .all(taskId)
  }
}

module.exports = Comment
