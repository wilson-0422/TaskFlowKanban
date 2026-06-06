const { body, param, validationResult } = require('express-validator');

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
}

const validateCreateBoard = [
  body('name').trim().notEmpty().withMessage('看板名称不能为空').isLength({ max: 100 }),
  handleValidation
];

const validateCreateTask = [
  body('title').trim().notEmpty().withMessage('任务标题不能为空').isLength({ max: 200 }),
  body('board_id').isInt().withMessage('无效的看板ID'),
  body('column_id').isInt().withMessage('无效的列ID'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
  handleValidation
];

const validateUpdateTask = [
  param('id').isInt().withMessage('无效的任务ID'),
  body('title').optional().trim().notEmpty(),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']),
  body('status').optional().isIn(['open', 'in_progress', 'review', 'done', 'blocked']),
  handleValidation
];

const validateLogin = [
  body('username').trim().notEmpty().withMessage('用户名不能为空'),
  body('password').notEmpty().withMessage('密码不能为空'),
  handleValidation
];

const validateRegister = [
  body('username').trim().notEmpty().withMessage('用户名不能为空').isLength({ min: 3, max: 50 }),
  body('password').notEmpty().withMessage('密码不能为空').isLength({ min: 6 }),
  body('display_name').trim().notEmpty().withMessage('显示名称不能为空'),
  handleValidation
];

const validateSprint = [
  body('name').trim().notEmpty().withMessage('Sprint名称不能为空'),
  body('start_date').notEmpty().withMessage('开始日期不能为空'),
  body('end_date').notEmpty().withMessage('结束日期不能为空'),
  handleValidation
];

module.exports = {
  validateCreateBoard,
  validateCreateTask,
  validateUpdateTask,
  validateLogin,
  validateRegister,
  validateSprint
};