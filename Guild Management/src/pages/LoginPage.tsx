import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useLocation } from 'react-router'
import { z } from 'zod'
import AuthCard from '../components/AuthCard'
import Button from '../components/ui/Button'
import FormField, { inputClass } from '../components/ui/FormField'
import PasswordInput from '../components/ui/PasswordInput'
import { useLogin } from '../hooks/useAuthMutations'
import { applyServerErrors, errorMessage } from '../lib/formErrors'

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').pipe(z.email('Enter a valid email address')),
  password: z.string().min(1, 'Password is required'),
})
type LoginValues = z.infer<typeof loginSchema>
const FIELDS = ['email', 'password'] as const

export default function LoginPage() {
  const login = useLogin()
  const location = useLocation()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  // On success, GuestRoute sees the new session and moves on to the Dashboard
  // (or the page the user was originally trying to open).
  const onSubmit = handleSubmit(async (values) => {
    try {
      await login.mutateAsync(values)
    } catch (error) {
      // Entered values stay in the form.
      applyServerErrors(error, setError, FIELDS)
      setError('root.server', { message: errorMessage(error) })
    }
  })

  return (
    <AuthCard
      documentTitle="Log In"
      title="Guild Hall Entrance"
      subtitle="State your name at the door, guild master."
      error={errors.root?.server?.message}
      footer={
        <>
          New here?{' '}
          <Link to="/register" state={location.state} className="font-medium text-leather underline">
            Register Your Guild
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormField label="Email" htmlFor="login-email" error={errors.email?.message}>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            className={inputClass}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'login-email-error' : undefined}
            {...register('email')}
          />
        </FormField>

        <FormField label="Password" htmlFor="login-password" error={errors.password?.message}>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? 'login-password-error' : undefined}
            {...register('password')}
          />
        </FormField>

        <Button type="submit" className="w-full" pending={login.isPending} pendingText="Opening the doors…">
          Enter the Guild Hall
        </Button>
      </form>
    </AuthCard>
  )
}
