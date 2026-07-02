import Chat from '../models/Chat.js'
import asyncHandler from '../utils/asyncHandler.js'

// @desc    Get historical chat messages with a specific partner
// @route   GET /api/v1/chats/:partnerId
// @access  Private
export const getConversation = asyncHandler(async (req, res, next) => {
  const { partnerId } = req.params
  const userId = req.user._id

  // Fetch messages exchanged between current user and partner
  const messages = await Chat.find({
    $or: [
      { sender: userId, receiver: partnerId },
      { sender: partnerId, receiver: userId }
    ]
  })
    .sort('createdAt') // Ascending order of delivery
    .populate('sender', 'name email avatar role')
    .populate('receiver', 'name email avatar role')

  res.status(200).json({
    success: true,
    count: messages.length,
    data: messages
  })
})
