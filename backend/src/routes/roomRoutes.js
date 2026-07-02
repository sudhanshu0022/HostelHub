import express from 'express'
import { protect, authorize } from '../middleware/authMiddleware.js'
import validate from '../middleware/validate.js'
import { createRoomSchema, updateRoomSchema } from '../validations/roomValidation.js'
import {
  getAllRooms,
  getRoomDetails,
  createRoom,
  updateRoom,
  deleteRoom,
  allocateRoom,
  deallocateRoom,
  autoAllocateRooms
} from '../controllers/roomController.js'

const router = express.Router()

// All routes require user authentication
router.use(protect)

router.route('/')
  .get(getAllRooms)
  .post(authorize('admin'), validate(createRoomSchema), createRoom)

router.route('/:id')
  .get(getRoomDetails)
  .put(authorize('admin'), validate(updateRoomSchema), updateRoom)
  .delete(authorize('admin'), deleteRoom)

router.post('/allocate', authorize('warden', 'admin'), allocateRoom)
router.post('/deallocate', authorize('warden', 'admin'), deallocateRoom)
router.post('/auto-allocate', authorize('warden', 'admin'), autoAllocateRooms)

export default router
