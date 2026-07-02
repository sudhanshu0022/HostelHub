import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'react-hot-toast'
import { useAuth, type UserRole } from '../../context/AuthContext'
import Button from '../../components/Button'
import Input from '../../components/Input'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/Card'
import { HiMail, HiLockClosed } from 'react-icons/hi'

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['student', 'warden', 'admin']),
})

type LoginFormValues = z.infer<typeof loginSchema>

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [selectedRole, setSelectedRole] = useState<UserRole>('student')

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      role: 'student',
    },
  })

  const onSubmit = async (data: LoginFormValues) => {
    try {
      await login(data.email, data.password)
      toast.success(`Welcome back! Logged in as ${data.role}.`)
      navigate(`/${data.role}`)
    } catch (error: any) {
      toast.error(error.message || 'Login failed. Please check your credentials.')
    }
  }

  // Helper to select role and update form value
  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role)
    setValue('role', role)
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">Sign In to HostelHub</CardTitle>
        <CardDescription>Enter your credentials to access your dashboard</CardDescription>
      </CardHeader>
      
      <CardContent>
        {/* Role Selector Buttons */}
        <div className="mb-6">
          <label className="block text-xs font-semibold text-gray-750 dark:text-gray-350 mb-2 text-left">
            Select Portal Role
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['student', 'warden', 'admin'] as const).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => handleRoleSelect(role)}
                className={`py-2 px-3 text-xs font-bold capitalize rounded-xl border transition-all ${
                  selectedRole === role
                    ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-950/20 text-primary-655'
                    : 'border-gray-250 dark:border-gray-800 bg-white/40 dark:bg-gray-900/40 text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-850'
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4.5">
          {/* Email */}
          <Input
            id="email"
            label="Email Address"
            type="email"
            placeholder="name@university.com"
            leftIcon={<HiMail className="w-5 h-5" />}
            error={errors.email?.message}
            {...register('email')}
          />

          {/* Password */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label htmlFor="password" className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                Password
              </label>
              <Link
                to="/auth/forgot-password"
                className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline"
              >
                Forgot?
              </Link>
            </div>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              leftIcon={<HiLockClosed className="w-5 h-5" />}
              error={errors.password?.message}
              {...register('password')}
            />
          </div>

          {/* Hidden input to register role with React Hook Form */}
          <input type="hidden" {...register('role')} />

          {/* Sign In Button */}
          <Button
            type="submit"
            isLoading={isSubmitting}
            fullWidth
          >
            Sign In
          </Button>
        </form>

        {/* Register Redirect */}
        <div className="mt-6 text-center text-xs text-gray-500 dark:text-gray-400">
          Don't have a room account yet?{' '}
          <Link
            to="/auth/register"
            className="font-bold text-primary-600 dark:text-primary-400 hover:underline"
          >
            Sign Up
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
