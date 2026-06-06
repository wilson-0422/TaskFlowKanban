const express = require('express')
const router = express.Router()
const taskController = require('../controllers/taskController')
const { auth } = require('../middleware/auth')
const {
  validateCreateTask,
  validateUpdateTask,
} = require('../middleware/validation')

router.post('/', auth, validateCreateTask, taskController.create)
router.get('/:id', auth, taskController.getOne)
router.put('/:id', auth, validateUpdateTask, taskController.update)
router.delete('/:id', auth, taskController.delete)

router.put('/:id/position', auth, taskController.updatePosition)
router.post('/:id/comments', auth, taskController.addComment)
router.get('/:id/comments', auth, taskController.getComments)
router.get('/:id/activities', auth, taskController.getActivities)

router.put('/reorder/column/:columnId', auth, taskController.reorderColumn)

module.exports = router
