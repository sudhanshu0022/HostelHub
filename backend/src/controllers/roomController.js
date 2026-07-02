import Room from '../models/Room.js'
import Student from '../models/Student.js'
import CustomError from '../utils/customError.js'
import asyncHandler from '../utils/asyncHandler.js'

// @desc    Get all rooms with filter
// @route   GET /api/v1/rooms
// @access  Private (Student/Warden/Admin)
export const getAllRooms = asyncHandler(async (req, res, next) => {
  const { hostelName, search, status } = req.query
  const queryObj = {}

  if (hostelName) {
    queryObj.hostelName = hostelName
  }
  if (status) {
    queryObj.status = status
  }
  if (search) {
    queryObj.roomNumber = { $regex: search, $options: 'i' }
  }

  const rooms = await Room.find(queryObj).populate('occupants', 'name email avatar')

  res.status(200).json({
    success: true,
    count: rooms.length,
    data: rooms
  })
})

// @desc    Get details of a single room
// @route   GET /api/v1/rooms/:id
// @access  Private (Student/Warden/Admin)
export const getRoomDetails = asyncHandler(async (req, res, next) => {
  const room = await Room.findById(req.params.id).populate('occupants', 'name email avatar role')

  if (!room) {
    return next(new CustomError('Room not found', 404))
  }

  res.status(200).json({
    success: true,
    data: room
  })
})

// @desc    Create a new room
// @route   POST /api/v1/rooms
// @access  Private/Admin
export const createRoom = asyncHandler(async (req, res, next) => {
  const { roomNumber, hostelName, type, rentPerSemester, facilities } = req.body

  const roomExists = await Room.findOne({ roomNumber })
  if (roomExists) {
    return next(new CustomError('Room number already exists', 400))
  }

  const capacity = type === 'single' ? 1 : type === 'double' ? 2 : 3

  const room = await Room.create({
    roomNumber,
    hostelName,
    type,
    capacity,
    rentPerSemester,
    facilities: facilities || []
  })

  res.status(201).json({
    success: true,
    message: `Room ${roomNumber} created successfully`,
    data: room
  })
})

// @desc    Update a room
// @route   PUT /api/v1/rooms/:id
// @access  Private/Admin
export const updateRoom = asyncHandler(async (req, res, next) => {
  const { hostelName, type, rentPerSemester, facilities, status } = req.body

  let room = await Room.findById(req.params.id)
  if (!room) {
    return next(new CustomError('Room not found', 404))
  }

  if (hostelName !== undefined) room.hostelName = hostelName
  if (type !== undefined) {
    room.type = type
    room.capacity = type === 'single' ? 1 : type === 'double' ? 2 : 3
  }
  if (rentPerSemester !== undefined) room.rentPerSemester = rentPerSemester
  if (facilities !== undefined) room.facilities = facilities
  if (status !== undefined) room.status = status

  // Adjust status based on occupants
  if (room.occupiedCount >= room.capacity) {
    room.status = 'full'
  } else if (room.status === 'full' && room.occupiedCount < room.capacity) {
    room.status = 'available'
  }

  await room.save()

  res.status(200).json({
    success: true,
    message: 'Room details updated successfully',
    data: room
  })
})

// @desc    Delete a room
// @route   DELETE /api/v1/rooms/:id
// @access  Private/Admin
export const deleteRoom = asyncHandler(async (req, res, next) => {
  const room = await Room.findById(req.params.id)
  if (!room) {
    return next(new CustomError('Room not found', 404))
  }

  if (room.occupiedCount > 0) {
    return next(new CustomError('Cannot delete room with active occupants allocated', 400))
  }

  await Room.findByIdAndDelete(req.params.id)

  res.status(200).json({
    success: true,
    message: 'Room deleted successfully'
  })
})

// @desc    Allocate a room bed to student ID
// @route   POST /api/v1/rooms/allocate
// @access  Private (Warden/Admin)
export const allocateRoom = asyncHandler(async (req, res, next) => {
  const { studentId, roomNumber } = req.body

  const student = await Student.findOne({ studentId }).populate('user')
  if (!student) {
    return next(new CustomError('Student not found in registry', 404))
  }

  const room = await Room.findOne({ roomNumber })
  if (!room) {
    return next(new CustomError('Room not found', 404))
  }

  if (room.status !== 'available' || room.occupiedCount >= room.capacity) {
    return next(new CustomError('Selected room is already full or undergoing maintenance', 400))
  }

  // Deallocate student from old room if already allocated
  if (student.roomNumber) {
    const oldRoom = await Room.findOne({ roomNumber: student.roomNumber })
    if (oldRoom) {
      oldRoom.occupants = oldRoom.occupants.filter((occId) => occId.toString() !== student.user._id.toString())
      oldRoom.occupiedCount = Math.max(0, oldRoom.occupiedCount - 1)
      oldRoom.status = 'available'
      await oldRoom.save()
    }
  }

  // Add student to new room
  room.occupants.push(student.user._id)
  room.occupiedCount += 1
  if (room.occupiedCount >= room.capacity) {
    room.status = 'full'
  }
  await room.save()

  // Update Student profile record
  student.roomNumber = room.roomNumber
  student.hostelName = room.hostelName
  await student.save()

  res.status(200).json({
    success: true,
    message: `Student ${student.user.name} allocated to Room ${roomNumber}`,
    room,
    student
  })
})

// @desc    Deallocate student from room
// @route   POST /api/v1/rooms/deallocate
// @access  Private (Warden/Admin)
export const deallocateRoom = asyncHandler(async (req, res, next) => {
  const { studentId } = req.body

  const student = await Student.findOne({ studentId }).populate('user')
  if (!student) {
    return next(new CustomError('Student not found in registry', 404))
  }

  if (!student.roomNumber) {
    return next(new CustomError('Student is not currently allocated to any room', 400))
  }

  const room = await Room.findOne({ roomNumber: student.roomNumber })
  if (room) {
    room.occupants = room.occupants.filter((occId) => occId.toString() !== student.user._id.toString())
    room.occupiedCount = Math.max(0, room.occupiedCount - 1)
    room.status = 'available'
    await room.save()
  }

  student.roomNumber = undefined
  student.hostelName = undefined
  await student.save()

  res.status(200).json({
    success: true,
    message: `Student ${student.user.name} deallocated successfully`
  })
})

// @desc    Auto allocate rooms for all unallocated students
// @route   POST /api/v1/rooms/auto-allocate
// @access  Private (Warden/Admin)
export const autoAllocateRooms = asyncHandler(async (req, res, next) => {
  const unallocatedStudents = await Student.find({ roomNumber: { $exists: false } }).populate('user')
  const availableRooms = await Room.find({ status: 'available' })

  if (unallocatedStudents.length === 0) {
    return res.status(200).json({
      success: true,
      message: 'All students are already allocated to rooms.'
    })
  }

  if (availableRooms.length === 0) {
    return next(new CustomError('No available rooms/beds found for auto-allocation', 400))
  }

  let studentIdx = 0
  let roomIdx = 0
  const allocationReport = []

  while (studentIdx < unallocatedStudents.length && roomIdx < availableRooms.length) {
    const student = unallocatedStudents[studentIdx]
    const room = availableRooms[roomIdx]

    // Verify bed vacancy
    if (room.occupiedCount < room.capacity) {
      room.occupants.push(student.user._id)
      room.occupiedCount += 1
      if (room.occupiedCount >= room.capacity) {
        room.status = 'full'
      }
      await room.save()

      student.roomNumber = room.roomNumber
      student.hostelName = room.hostelName
      await student.save()

      allocationReport.push({
        studentName: student.user.name,
        studentId: student.studentId,
        allocatedRoom: room.roomNumber,
        hostel: room.hostelName
      })

      studentIdx++
    } else {
      roomIdx++
    }
  }

  res.status(200).json({
    success: true,
    message: `Successfully auto-allocated ${allocationReport.length} students.`,
    allocationsCount: allocationReport.length,
    report: allocationReport
  })
})
