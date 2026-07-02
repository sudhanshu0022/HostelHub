import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'react-hot-toast'
import Button from '../../components/Button'
import Input from '../../components/Input'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/Card'
import { HiMail, HiArrowNarrowLeft } from 'react-icons/hi'

import api from '../../utils/api'

const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
})

type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>

export default function ForgotPasswordPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  })

  const onSubmit = async (data: ForgotPasswordValues) => {
    try {
      await api.post('/auth/forgot-password', {
        email: data.email
      })
      toast.success('Password reset link sent to your registered email address.')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to request password reset link.')
    }
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">Forgot Password?</CardTitle>
        <CardDescription>
          No worries! Enter your email and we'll send you a link to reset your password.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Email */}
          <Input
            id="email"
            label="Registered Email Address"
            type="email"
            placeholder="john.doe@university.com"
            leftIcon={<HiMail className="w-5 h-5" />}
            error={errors.email?.message}
            {...register('email')}
          />

          {/* Submit */}
          <Button
            type="submit"
            isLoading={isSubmitting}
            fullWidth
          >
            Send Reset Link
          </Button>
        </form>

        {/* Back to Login Redirect */}
        <div className="mt-6 text-center">
          <Link
            to="/auth/login"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
          >
            <HiArrowNarrowLeft className="w-4.5 h-4.5" /> Back to Sign In
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
