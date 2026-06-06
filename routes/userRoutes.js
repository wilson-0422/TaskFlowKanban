const express = require('express')
const router = express.Router()
const userController = require('../controllers/userController')
const { auth, adminOnly } = require('../middleware/auth')

router.get('/', auth, userController.getAll)
router.get('/:id', auth, userController.getOne)
router.put('/:id', auth, userController.update)
router.delete('/:id', auth, adminOnly, userController.delete)

module.exports = router
