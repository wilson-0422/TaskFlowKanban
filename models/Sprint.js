const { getDb } = require('../config/database')

class Sprint {
  static findByBoard(boardId) {
    const db = getDb()
    return db
      .prepare(
        'SELECT * FROM sprints WHERE board_id = ? ORDER BY start_date DESC',
      )
      .all(boardId)
  }

  static findById(id) {
    const db = getDb()
    return db.prepare('SELECT * FROM sprints WHERE id = ?').get(id)
  }

  static findActive(boardId) {
    const db = getDb()
    return db
      .prepare("SELECT * FROM sprints WHERE board_id = ? AND status = 'active'")
      .get(boardId)
  }

  static create({ board_id, name, goal, start_date, end_date }) {
    const db = getDb()
    const result = db
      .prepare(
        'INSERT INTO sprints (board_id, name, goal, start_date, end_date) VALUES (?, ?, ?, ?, ?)',
      )
      .run(board_id, name, goal || '', start_date, end_date)
    return this.findById(result.lastInsertRowid)
  }

  static update(id, { name, goal, start_date, end_date, status }) {
    const db = getDb()
    const fields = []
    const values = []

    if (name !== undefined) {
      fields.push('name = ?')
      values.push(name)
    }
    if (goal !== undefined) {
      fields.push('goal = ?')
      values.push(goal)
    }
    if (start_date !== undefined) {
      fields.push('start_date = ?')
      values.push(start_date)
    }
    if (end_date !== undefined) {
      fields.push('end_date = ?')
      values.push(end_date)
    }
    if (status !== undefined) {
      fields.push('status = ?')
      values.push(status)
    }
    fields.push("updated_at = datetime('now')")
    values.push(id)

    db.prepare(`UPDATE sprints SET ${fields.join(', ')} WHERE id = ?`).run(
      ...values,
    )
    return this.findById(id)
  }

  static delete(id) {
    const db = getDb()
    return db.prepare('DELETE FROM sprints WHERE id = ?').run(id)
  }

  static getSprintStats(sprintId) {
    const db = getDb()
    const total = db
      .prepare(
        `
      SELECT COUNT(*) as count FROM sprint_tasks WHERE sprint_id = ?
    `,
      )
      .get(sprintId)

    const byStatus = db
      .prepare(
        `
      SELECT t.status, COUNT(*) as count
      FROM tasks t
      JOIN sprint_tasks st ON t.id = st.task_id
      WHERE st.sprint_id = ?
      GROUP BY t.status
    `,
      )
      .all(sprintId)

    return { total: total ? total.count : 0, byStatus }
  }

  static getBurnDownData(sprintId) {
    const db = getDb()
    const sprint = db
      .prepare('SELECT start_date, end_date FROM sprints WHERE id = ?')
      .get(sprintId)
    if (!sprint) return []

    const total = db
      .prepare('SELECT COUNT(*) as count FROM sprint_tasks WHERE sprint_id = ?')
      .get(sprintId)
    const totalTasks = total ? total.count : 0

    const completed = db
      .prepare(
        `
      SELECT COUNT(*) as count
      FROM sprint_tasks st
      JOIN tasks t ON st.task_id = t.id
      WHERE st.sprint_id = ? AND t.status = 'done'
    `,
      )
      .get(sprintId)

    return {
      startDate: sprint.start_date,
      endDate: sprint.end_date,
      totalTasks,
      completedTasks: completed ? completed.count : 0,
    }
  }
}

module.exports = Sprint
