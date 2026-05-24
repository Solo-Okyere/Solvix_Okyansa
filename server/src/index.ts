import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import type { Server } from 'node:http'

dotenv.config()

const app = express()
const port = Number(process.env.PORT || 3001)

app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

import chatRouter from './routes/chat'
app.use('/api/chat', chatRouter)

const server: Server = app.listen(port, () => {
  console.log(`Server running on port ${port}`)
})

server.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use. Stop the existing server or set PORT to another value.`)
    process.exit(1)
  }

  console.error('Server failed to start:', error)
  process.exit(1)
})
