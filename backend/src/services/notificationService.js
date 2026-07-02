import Notification from '../models/Notification.js'
import { getIO, getSocketId } from '../sockets/socketManager.js'

/**
 * Reusable utility service to create and dispatch notification records
 * @param {string} recipientId - User ID of the recipient
 * @param {string} title - Title of the notification
 * @param {string} message - Message details
 * @param {string} type - Notification category type
 * @param {string} [relatedId] - Associated entity ID
 */
export const createNotification = async (recipientId, title, message, type, relatedId = null) => {
  try {
    const notification = await Notification.create({
      recipient: recipientId,
      title,
      message,
      type,
      relatedId
    })

    console.log(`Notification created for user ${recipientId}: [${type}] ${title}`)
    
    // Attempt Socket.IO real-time dispatch
    try {
      const io = getIO()
      const recipientSocketId = getSocketId(recipientId.toString())
      if (recipientSocketId) {
        io.to(recipientSocketId).emit('new_notification', notification)
      }
    } catch (socketErr) {
      // Sockets not initialized yet (e.g. server startup / console commands)
    }
    
    return notification
  } catch (error) {
    console.error(`Failed to create notification: ${error.message}`)
    return null
  }
}
