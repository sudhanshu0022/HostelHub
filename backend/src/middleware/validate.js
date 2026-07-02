import CustomError from '../utils/customError.js'

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body)
  if (!result.success) {
    const errorMessages = result.error.errors.map((err) => err.message).join(', ')
    return next(new CustomError(errorMessages, 400))
  }
  next()
}

export default validate
