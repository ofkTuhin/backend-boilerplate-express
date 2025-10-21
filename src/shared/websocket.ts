/* eslint-disable no-console */
// src/shared/websocket.ts
import http from 'http'
import app from '../app'
import { Server } from 'socket.io'

const server = http.createServer(app)
const io = new Server(server, {
  cors: { origin: '*' }, // adjust for production
})

io.on('connection', socket => {
  console.log('User connected:', socket.id)
  socket.on('join', (userId: string) => {
    socket.join(userId)
    console.log(`User ${userId} joined room ${userId}`)
  })
})

export { server, io }
