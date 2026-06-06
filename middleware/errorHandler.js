function errorHandler(err, req, res, _next) {
  console.error('Error:', err.message)
  console.error('Stack:', err.stack)

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: '请求体格式无效' })
  }

  if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
    return res.status(409).json({ error: '数据已存在，请勿重复创建' })
  }

  if (err.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
    return res.status(400).json({ error: '引用的关联数据不存在' })
  }

  res.status(err.status || 500).json({
    error: err.message || '服务器内部错误',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  })
}

module.exports = errorHandler
