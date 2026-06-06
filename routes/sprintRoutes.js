const express = require('express')
const router = express.Router()
const sprintController = require('../controllers/sprintController')
const { auth } = require('../middleware/auth')
const { validateSprint } = require('../middleware/validation')

router.get('/board/:boardId', auth, sprintController.getByBoard)
router.get('/:id', auth, sprintController.getOne)
router.post('/', auth, validateSprint, sprintController.create)
router.put('/:id', auth, sprintController.update)
router.delete('/:id', auth, sprintController.delete)

router.post('/:id/tasks/:taskId', auth, sprintController.addTask)
router.delete('/:id/tasks/:taskId', auth, sprintController.removeTask)
router.get('/:id/tasks', auth, sprintController.getTasks)
router.get('/:id/stats', auth, sprintController.getStats)
router.get('/:id/burndown', auth, sprintController.getBurnDown)

module.exports = router
