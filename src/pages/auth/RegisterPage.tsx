import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../utils/api'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'react-hot-toast'
import Button from '../../components/Button'
import Input from '../../components/Input'
import Select from '../../components/Select'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/Card'
import { HiUser, HiMail, HiLockClosed, HiIdentification } from 'react-icons/hi'

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  role: z.enum(['student', 'warden']),
  idNumber: z.string().min(3, 'Registration / Employee ID is required'),
  gender: z.enum(['male', 'female', 'other']),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

type RegisterFormValues = z.infer<typeof registerSchema>

export default function RegisterPage() {
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      role: 'student',
      idNumber: '',
      gender: 'male',
      password: '',
      confirmPassword: '',
    },
  })

  const selectedRole = watch('role')

  const onSubmit = async (_data: RegisterFormValues) => {
    try {
      const payload = {
        name: _data.name,
        email: _data.email,
        password: _data.password,
        role: _data.role,
        gender: _data.gender,
        ...(_data.role === 'student'
          ? {
              studentId: _data.idNumber,
              course: 'B.Tech Computer Science', // Default placeholder
              year: 1,
              phone: '9999999999',
              parentName: 'Parent Name',
              parentPhone: '9999999998',
              parentEmail: 'parent@test.com'
            }
          : {
              employeeId: _data.idNumber,
              assignedHostel: 'Boys Hostel Wing A & B', // Default assigned hostel
              assignedWings: ['A-Wing']
            })
      }

      await api.post('/auth/register', payload)
      toast.success('Registration request submitted! Please login.')
      navigate('/auth/login')
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Registration failed. Please try again.')
    }
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">Create Room Account</CardTitle>
        <CardDescription>Join HostelHub to manage your university residence</CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Full Name */}
          <Input
            id="name"
            label="Full Name"
            placeholder="John Doe"
            leftIcon={<HiUser className="w-5 h-5" />}
            error={errors.name?.message}
            {...register('name')}
          />

          {/* Email Address */}
          <Input
            id="email"
            label="Email Address"
            type="email"
            placeholder="john.doe@university.com"
            leftIcon={<HiMail className="w-5 h-5" />}
            error={errors.email?.message}
            {...register('email')}
          />

          <div className="grid grid-cols-2 gap-4">
            {/* Role selection */}
            <Select
              id="role"
              label="System Role"
              options={[
                { label: 'Student', value: 'student' },
                { label: 'Warden', value: 'warden' },
              ]}
              error={errors.role?.message}
              {...register('role')}
            />

            {/* Gender Selection */}
            <Select
              id="gender"
              label="Gender"
              options={[
                { label: 'Male', value: 'male' },
                { label: 'Female', value: 'female' },
                { label: 'Other', value: 'other' },
              ]}
              error={errors.gender?.message}
              {...register('gender')}
            />
          </div>

          {/* Registration / Employee ID */}
          <Input
            id="idNumber"
            label={selectedRole === 'student' ? 'Roll Number / ID' : 'Warden Employee ID'}
            placeholder={selectedRole === 'student' ? 'e.g. STD12345' : 'e.g. WRD8872'}
            leftIcon={<HiIdentification className="w-5 h-5" />}
            error={errors.idNumber?.message}
            {...register('idNumber')}
          />

          {/* Password */}
          <Input
            id="password"
            label="Password"
            type="password"
            placeholder="••••••••"
            leftIcon={<HiLockClosed className="w-5 h-5" />}
            error={errors.password?.message}
            {...register('password')}
          />

          {/* Confirm Password */}
          <Input
            id="confirmPassword"
            label="Confirm Password"
            type="password"
            placeholder="••••••••"
            leftIcon={<HiLockClosed className="w-5 h-5" />}
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          {/* Submit */}
          <Button
            type="submit"
            isLoading={isSubmitting}
            fullWidth
            className="mt-2"
          >
            Request Registration
          </Button>
        </form>

        {/* Login Redirect */}
        <div className="mt-6 text-center text-xs text-gray-500 dark:text-gray-400">
          Already have an account?{' '}
          <Link
            to="/auth/login"
            className="font-bold text-primary-600 dark:text-primary-400 hover:underline"
          >
            Sign In
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
