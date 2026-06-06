const express = require('express')
const cors = require('cors')
const morgan = require('morgan')
const path = require('path')
const { initDatabase } = require('./config/database')
const errorHandler = require('./middleware/errorHandler')
const authRoutes = require('./routes/authRoutes')
const boardRoutes = require('./routes/boardRoutes')
const taskRoutes = require('./routes/taskRoutes')
const userRoutes = require('./routes/userRoutes')
const sprintRoutes = require('./routes/sprintRoutes')

const app = express()
const PORT = process.env.PORT || 3000

initDatabase()

app.use(cors())
app.use(morgan('dev'))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(express.static(path.join(__dirname, 'public')))

app.use('/api/auth', authRoutes)
app.use('/api/boards', boardRoutes)
app.use('/api/tasks', taskRoutes)
app.use('/api/users', userRoutes)
app.use('/api/sprints', sprintRoutes)

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'))
})

app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`TaskFlowKanban server running on port ${PORT}`)
  console.log(`Open http://localhost:${PORT} to access the application`)
})

module.exports = app
