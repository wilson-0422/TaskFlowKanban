const express = require('express')
const router = express.Router()
const boardController = require('../controllers/boardController')
const { auth } = require('../middleware/auth')
const { validateCreateBoard } = require('../middleware/validation')

router.get('/', auth, boardController.getAll)
router.get('/:id', auth, boardController.getOne)
router.post('/', auth, validateCreateBoard, boardController.create)
router.put('/:id', auth, boardController.update)
router.delete('/:id', auth, boardController.delete)

router.get('/:id/columns', auth, boardController.getColumns)
router.get('/:id/tasks', auth, boardController.getTasksByBoard)
router.get('/:id/stats', auth, boardController.getStats)

router.post('/:id/members', auth, boardController.addMember)
router.delete('/:id/members/:userId', auth, boardController.removeMember)
router.put('/:id/members/:userId', auth, boardController.updateMemberRole)

module.exports = router
