import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useLocation } from 'react-router'
import { z } from 'zod'
import AuthCard from '../components/AuthCard'
import Button from '../components/ui/Button'
import FormField, { inputClass } from '../components/ui/FormField'
import PasswordInput from '../components/ui/PasswordInput'
import { useRegister } from '../hooks/useAuthMutations'
import { ApiError } from '../lib/api'
import { applyServerErrors, errorMessage } from '../lib/formErrors'

// Same rules as the server (server/src/validation.ts).
const registerSchema = z.object({
  guildName: z.string().trim().min(1, 'Guild name is required').max(80, 'Guild name must be 80 characters or fewer'),
  displayName: z
    .string()
    .trim()
    .min(1, 'Display name is required')
    .max(80, 'Display name must be 80 characters or fewer'),
  email: z.string().trim().min(1, 'Email is required').pipe(z.email('Enter a valid email address')),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .refine((value) => new TextEncoder().encode(value).length <= 72, 'Password must be 72 characters or fewer'),
})
type RegisterValues = z.infer<typeof registerSchema>
const FIELDS = ['guildName', 'displayName', 'email', 'password'] as const

const fields: {
  name: keyof RegisterValues
  label: string
  type: string
  autoComplete: string
  hint?: string
}[] = [
  { name: 'guildName', label: 'Guild name', type: 'text', autoComplete: 'organization' },
  { name: 'displayName', label: 'Your name', type: 'text', autoComplete: 'name', hint: 'Shown in the navigation bar.' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password', hint: 'At least 8 characters.' },
]

export default function RegisterPage() {
  const registerGuild = useRegister()
  const location = useLocation()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { guildName: '', displayName: '', email: '', password: '' },
  })

  // On success, GuestRoute sees the new session and moves on to the (empty) Dashboard.
  const onSubmit = handleSubmit(async (values) => {
    try {
      await registerGuild.mutateAsync(values)
    } catch (error) {
      // Entered values stay in the form. Field problems (e.g. email already
      // registered) show next to the field; anything else shows above the form.
      applyServerErrors(error, setError, FIELDS)
      if (!(error instanceof ApiError && error.fieldErrors)) {
        setError('root.server', { message: errorMessage(error) })
      }
    }
  })

  return (
    <AuthCard
      documentTitle="Register Your Guild"
      title="Register Your Guild"
      subtitle="Found a new guild and take your seat as its master."
      error={errors.root?.server?.message}
      footer={
        <>
          Already a guild master?{' '}
          <Link to="/login" state={location.state} className="font-medium text-leather underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {fields.map((field) => {
          const id = `register-${field.name}`
          const error = errors[field.name]?.message
          return (
            <FormField key={field.name} label={field.label} htmlFor={id} error={error} hint={field.hint}>
              {field.type === 'password' ? (
                <PasswordInput
                  id={id}
                  autoComplete={field.autoComplete}
                  aria-invalid={!!error}
                  aria-describedby={error ? `${id}-error` : undefined}
                  {...register(field.name)}
                />
              ) : (
                <input
                  id={id}
                  type={field.type}
                  autoComplete={field.autoComplete}
                  className={inputClass}
                  aria-invalid={!!error}
                  aria-describedby={error ? `${id}-error` : undefined}
                  {...register(field.name)}
                />
              )}
            </FormField>
          )
        })}

        <Button type="submit" className="w-full" pending={registerGuild.isPending} pendingText="Founding your guild…">
          Found the Guild
        </Button>
      </form>
    </AuthCard>
  )
}
