import { Server } from 'socket.io'
import Chat from '../models/Chat.js'

let io = null
const activeUsers = new Map() // maps userId -> socket.id

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true
    }
  })

  io.on('connection', (socket) => {
    const userId = socket.handshake.auth?.userId || socket.handshake.query?.userId

    if (userId) {
      activeUsers.set(userId, socket.id)
      console.log(`User connected: ${userId} on socket ${socket.id}`)
      
      // Broadcast online status to everyone
      io.emit('online_users', Array.from(activeUsers.keys()))
    }

    // Direct Message Channel (Student <-> Warden)
    socket.on('send_message', async (data) => {
      const { receiverId, message } = data
      
      if (!userId || !receiverId || !message) return

      try {
        // Save chat message to database
        const newChat = await Chat.create({
          sender: userId,
          receiver: receiverId,
          message
        })

        const receiverSocketId = activeUsers.get(receiverId)
        
        // If receiver is online, dispatch real-time message
        if (receiverSocketId) {
          io.to(receiverSocketId).emit('receive_message', newChat)
        }

        // Acknowledge back to sender
        socket.emit('message_sent', newChat)
      } catch (error) {
        socket.emit('error', { message: 'Failed to deliver message' })
      }
    })

    // Typing Indicators
    socket.on('typing', (data) => {
      const { receiverId, isTyping } = data
      const receiverSocketId = activeUsers.get(receiverId)
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('typing_status', {
          senderId: userId,
          isTyping
        })
      }
    })

    // Read Receipts
    socket.on('mark_as_read', async (data) => {
      const { senderId } = data // The other person in chat
      if (!userId || !senderId) return

      try {
        // Update database records
        await Chat.updateMany(
          { sender: senderId, receiver: userId, isRead: false },
          { isRead: true, readAt: Date.now() }
        )

        const senderSocketId = activeUsers.get(senderId)
        if (senderSocketId) {
          io.to(senderSocketId).emit('messages_read', {
            readerId: userId
          })
        }
      } catch (error) {
        console.error(`Read receipt database update failed: ${error.message}`)
      }
    })

    // Disconnect Handler
    socket.on('disconnect', () => {
      if (userId) {
        activeUsers.delete(userId)
        console.log(`User disconnected: ${userId}`)
        // Broadcast updated online status
        io.emit('online_users', Array.from(activeUsers.keys()))
      }
    })
  })

  return io
}

export const getIO = () => {
  if (!io) {
    throw new Error('Socket.IO is not initialized!')
  }
  return io
}

export const getSocketId = (userId) => {
  return activeUsers.get(userId)
}
