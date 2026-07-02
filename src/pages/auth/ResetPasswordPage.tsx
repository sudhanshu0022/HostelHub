import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'react-hot-toast'
import api from '../../utils/api'
import Button from '../../components/Button'
import Input from '../../components/Input'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/Card'
import { HiLockClosed, HiArrowNarrowLeft } from 'react-icons/hi'

const resetPasswordSchema = z.object({
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

type ResetPasswordValues = z.infer<typeof resetPasswordSchema>

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const { token } = useParams()
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  })

  const onSubmit = async (data: ResetPasswordValues) => {
    try {
      await api.put(`/auth/reset-password/${token}`, {
        password: data.password
      })
      toast.success('Password reset successful! You can now log in with your new password.')
      navigate('/auth/login')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to reset password.')
    }
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">Reset Password</CardTitle>
        <CardDescription>Create a new strong password for your account</CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* New Password */}
          <Input
            id="password"
            label="New Password"
            type="password"
            placeholder="••••••••"
            leftIcon={<HiLockClosed className="w-5 h-5" />}
            error={errors.password?.message}
            {...register('password')}
          />

          {/* Confirm Password */}
          <Input
            id="confirmPassword"
            label="Confirm New Password"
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
            Reset Password
          </Button>
        </form>

        {/* Redirect */}
        <div className="mt-6 text-center">
          <Link
            to="/auth/login"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 dark:text-gray-400 hover:text-primary-655 dark:hover:text-primary-400 transition-colors"
          >
            <HiArrowNarrowLeft className="w-4.5 h-4.5" /> Back to Sign In
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
