const Task = require('../models/Task')
const Comment = require('../models/Comment')

class TaskService {
  create(data, userId) {
    const task = Task.create(data)
    Comment.addActivity({
      task_id: task.id,
      user_id: userId,
      action: 'create',
      details: `创建了任务: ${task.title}`,
    })
    return task
  }

  getOne(id) {
    return Task.findById(id)
  }

  update(id, data, userId) {
    const oldTask = Task.findById(id)
    const task = Task.update(id, data)

    const changes = []
    if (data.title && data.title !== oldTask.title)
      changes.push(`标题: "${oldTask.title}" → "${data.title}"`)
    if (data.status && data.status !== oldTask.status)
      changes.push(`状态: ${oldTask.status} → ${data.status}`)
    if (data.priority && data.priority !== oldTask.priority)
      changes.push(`优先级: ${oldTask.priority} → ${data.priority}`)
    if (data.column_id && data.column_id !== oldTask.column_id)
      changes.push(`移动到新列`)

    if (changes.length > 0) {
      Comment.addActivity({
        task_id: id,
        user_id: userId,
        action: 'update',
        details: changes.join('; '),
      })
    }

    return task
  }

  delete(id) {
    return Task.delete(id)
  }

  updatePosition(id, columnId, position, userId) {
    const task = Task.updatePosition(id, columnId, position)
    if (task) {
      Comment.addActivity({
        task_id: id,
        user_id: userId,
        action: 'move',
        details: `任务移动到列: ${task.column_name}`,
      })
    }
    return task
  }

  addComment(taskId, userId, content) {
    const comment = Comment.create({
      task_id: taskId,
      user_id: userId,
      content,
    })
    Comment.addActivity({
      task_id: taskId,
      user_id: userId,
      action: 'comment',
      details: '添加了评论',
    })
    return comment
  }

  getComments(taskId) {
    return Comment.findByTask(taskId)
  }

  getActivities(taskId) {
    return Comment.getActivities(taskId)
  }

  reorderColumn(columnId, taskIds) {
    return Task.reorderColumnTasks(columnId, taskIds)
  }
}

module.exports = new TaskService()
