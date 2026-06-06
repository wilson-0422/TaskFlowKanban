const { getDb } = require('../config/database');

class Task {
  static findByColumn(columnId, boardId) {
    const db = getDb();
    return db.prepare(`
      SELECT t.*,
             u.display_name as assignee_name,
             u.avatar_url as assignee_avatar
      FROM tasks t
      LEFT JOIN users u ON t.assignee_id = u.id
      WHERE t.column_id = ? AND t.board_id = ?
      ORDER BY t.position
    `).all(columnId, boardId);
  }

  static findByBoard(boardId) {
    const db = getDb();
    return db.prepare(`
      SELECT t.*,
             c.name as column_name,
             u.display_name as assignee_name,
             u.avatar_url as assignee_avatar
      FROM tasks t
      LEFT JOIN users u ON t.assignee_id = u.id
      JOIN columns c ON t.column_id = c.id
      WHERE t.board_id = ?
      ORDER BY c.position, t.position
    `).all(boardId);
  }

  static findById(id) {
    const db = getDb();
    return db.prepare(`
      SELECT t.*,
             u.display_name as assignee_name,
             u.avatar_url as assignee_avatar,
             c.name as column_name
      FROM tasks t
      LEFT JOIN users u ON t.assignee_id = u.id
      JOIN columns c ON t.column_id = c.id
      WHERE t.id = ?
    `).get(id);
  }

  static create({ title, description, board_id, column_id, assignee_id, priority, due_date, estimated_hours, labels }) {
    const db = getDb();

    const maxPos = db.prepare('SELECT MAX(position) as max FROM tasks WHERE column_id = ?').get(column_id);
    const position = (maxPos && maxPos.max !== null) ? maxPos.max + 1 : 0;

    const labelsJson = Array.isArray(labels) ? JSON.stringify(labels) : '[]';

    const result = db.prepare(`
      INSERT INTO tasks (title, description, board_id, column_id, assignee_id, priority, position, due_date, estimated_hours, labels)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(title, description || '', board_id, column_id, assignee_id || null, priority || 'medium', position, due_date || null, estimated_hours || 0, labelsJson);

    return this.findById(result.lastInsertRowid);
  }

  static update(id, { title, description, column_id, assignee_id, priority, status, due_date, estimated_hours, spent_hours, labels }) {
    const db = getDb();
    const fields = [];
    const values = [];

    if (title !== undefined) { fields.push('title = ?'); values.push(title); }
    if (description !== undefined) { fields.push('description = ?'); values.push(description); }
    if (column_id !== undefined) { fields.push('column_id = ?'); values.push(column_id); }
    if (assignee_id !== undefined) { fields.push('assignee_id = ?'); values.push(assignee_id); }
    if (priority !== undefined) { fields.push('priority = ?'); values.push(priority); }
    if (status !== undefined) { fields.push('status = ?'); values.push(status); }
    if (due_date !== undefined) { fields.push('due_date = ?'); values.push(due_date); }
    if (estimated_hours !== undefined) { fields.push('estimated_hours = ?'); values.push(estimated_hours); }
    if (spent_hours !== undefined) { fields.push('spent_hours = ?'); values.push(spent_hours); }
    if (labels !== undefined) { fields.push('labels = ?'); values.push(Array.isArray(labels) ? JSON.stringify(labels) : labels); }
    fields.push("updated_at = datetime('now')");
    values.push(id);

    db.prepare(`UPDATE tasks SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    return this.findById(id);
  }

  static updatePosition(id, columnId, position) {
    const db = getDb();
    db.prepare("UPDATE tasks SET column_id = ?, position = ?, updated_at = datetime('now') WHERE id = ?").run(columnId, position, id);
    return this.findById(id);
  }

  static delete(id) {
    const db = getDb();
    return db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
  }

  static findBySprint(sprintId) {
    const db = getDb();
    return db.prepare(`
      SELECT t.*,
             c.name as column_name,
             u.display_name as assignee_name
      FROM tasks t
      JOIN sprint_tasks st ON t.id = st.task_id
      LEFT JOIN users u ON t.assignee_id = u.id
      JOIN columns c ON t.column_id = c.id
      WHERE st.sprint_id = ?
      ORDER BY c.position, t.position
    `).all(sprintId);
  }

  static addToSprint(sprintId, taskId) {
    const db = getDb();
    db.prepare('INSERT OR IGNORE INTO sprint_tasks (sprint_id, task_id) VALUES (?, ?)').run(sprintId, taskId);
  }

  static removeFromSprint(sprintId, taskId) {
    const db = getDb();
    db.prepare('DELETE FROM sprint_tasks WHERE sprint_id = ? AND task_id = ?').run(sprintId, taskId);
  }

  static reorderColumnTasks(columnId, taskIds) {
    const db = getDb();
    const updateStmt = db.prepare('UPDATE tasks SET position = ? WHERE id = ?');
    const trans = db.transaction(() => {
      taskIds.forEach((taskId, idx) => updateStmt.run(idx, taskId));
    });
    trans();
  }
}

module.exports = Task;