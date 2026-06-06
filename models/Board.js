const { getDb } = require('../config/database')

class Board {
  static findAll(userId) {
    const db = getDb()
    return db
      .prepare(
        `
      SELECT DISTINCT b.*, u.display_name as owner_name
      FROM boards b
      JOIN users u ON b.owner_id = u.id
      LEFT JOIN board_members bm ON b.id = bm.board_id AND bm.user_id = ?
      WHERE b.is_archived = 0 AND (b.owner_id = ? OR bm.user_id IS NOT NULL)
      ORDER BY b.updated_at DESC
    `,
      )
      .all(userId, userId)
  }

  static findById(id) {
    const db = getDb()
    return db
      .prepare(
        `
      SELECT b.*, u.display_name as owner_name
      FROM boards b
      JOIN users u ON b.owner_id = u.id
      WHERE b.id = ?
    `,
      )
      .get(id)
  }

  static create({ name, description, owner_id, color }) {
    const db = getDb()
    const result = db
      .prepare(
        'INSERT INTO boards (name, description, owner_id, color) VALUES (?, ?, ?, ?)',
      )
      .run(name, description || '', owner_id, color || '#4A90D9')

    const boardId = result.lastInsertRowid
    const defaultColumns = [
      { name: '待办', color: '#E8E8E8', position: 0 },
      { name: '进行中', color: '#FFF3E0', position: 1 },
      { name: '评审中', color: '#E3F2FD', position: 2 },
      { name: '已完成', color: '#E8F5E9', position: 3 },
    ]

    const insertCol = db.prepare(
      'INSERT INTO columns (board_id, name, position, color) VALUES (?, ?, ?, ?)',
    )
    for (const col of defaultColumns) {
      insertCol.run(boardId, col.name, col.position, col.color)
    }

    db.prepare(
      'INSERT INTO board_members (board_id, user_id, role) VALUES (?, ?, ?)',
    ).run(boardId, owner_id, 'admin')

    return this.findById(boardId)
  }

  static update(id, { name, description, color, is_archived }) {
    const db = getDb()
    const fields = []
    const values = []

    if (name !== undefined) {
      fields.push('name = ?')
      values.push(name)
    }
    if (description !== undefined) {
      fields.push('description = ?')
      values.push(description)
    }
    if (color !== undefined) {
      fields.push('color = ?')
      values.push(color)
    }
    if (is_archived !== undefined) {
      fields.push('is_archived = ?')
      values.push(is_archived)
    }
    fields.push("updated_at = datetime('now')")
    values.push(id)

    db.prepare(`UPDATE boards SET ${fields.join(', ')} WHERE id = ?`).run(
      ...values,
    )
    return this.findById(id)
  }

  static delete(id) {
    const db = getDb()
    return db.prepare('DELETE FROM boards WHERE id = ?').run(id)
  }

  static getColumns(boardId) {
    const db = getDb()
    return db
      .prepare('SELECT * FROM columns WHERE board_id = ? ORDER BY position')
      .all(boardId)
  }

  static addMember(boardId, userId, role) {
    const db = getDb()
    db.prepare(
      'INSERT OR IGNORE INTO board_members (board_id, user_id, role) VALUES (?, ?, ?)',
    ).run(boardId, userId, role || 'member')
  }

  static removeMember(boardId, userId) {
    const db = getDb()
    return db
      .prepare('DELETE FROM board_members WHERE board_id = ? AND user_id = ?')
      .run(boardId, userId)
  }

  static updateMemberRole(boardId, userId, role) {
    const db = getDb()
    return db
      .prepare(
        'UPDATE board_members SET role = ? WHERE board_id = ? AND user_id = ?',
      )
      .run(role, boardId, userId)
  }

  static getBoardStats(boardId) {
    const db = getDb()
    const tasks = db
      .prepare(
        'SELECT status, COUNT(*) as count FROM tasks WHERE board_id = ? GROUP BY status',
      )
      .all(boardId)
    const total = db
      .prepare('SELECT COUNT(*) as count FROM tasks WHERE board_id = ?')
      .get(boardId)
    return { byStatus: tasks, total: total ? total.count : 0 }
  }
}

module.exports = Board
