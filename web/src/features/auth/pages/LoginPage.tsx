import { useState } from 'react';
import { Button, Input } from '@/components/ui';
import { PasswordInput } from '../components/PasswordInput';
import { useLoginForm } from '../hooks/useLoginForm';
import { AuthLayout } from '../components/AuthLayout';
import { ForgotPasswordModal } from '../components/ForgotPasswordModal'

export function LoginPage() {
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const {
    form: {
      register,
      formState: { errors, isSubmitting,isValid },
    },
    serverError,
    onSubmit,
  } = useLoginForm()

  

  return (
    <AuthLayout
      title="Bienvenido de nuevo"
      subtitle="Ingresa a tu cuenta para cuidar la salud de tus mascotas"
    >
      <form
        data-testid="login-form"
        onSubmit={onSubmit}
        className="space-y-4"
        noValidate
      >
        {serverError && (
          <div
            role="alert"
            data-testid="login-error-message"
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
          >
            {serverError}
          </div>
        )}

        <Input
          data-testid="login-email-input"
          label="Correo electrónico"
          type="email"
          autoComplete="email"
          placeholder="aracely@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <PasswordInput
          data-testid="login-password-input"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <button
          data-testid="login-forgot-password-button"
          type="button"
          onClick={() => setIsForgotOpen(true)}
          className="self-end text-sm font-medium text-primary hover:underline cursor-pointer"
        >
          ¿Olvidaste tu contraseña?
        </button>

        <Button
          data-testid="login-submit-button"
          type="submit"
          className="w-full"
          size="lg"
          isLoading={isSubmitting}
          disabled={!isValid}
        >
          Iniciar sesión
        </Button>
      </form>
      <ForgotPasswordModal
        isOpen={isForgotOpen}
        onClose={() => setIsForgotOpen(false)}
      />
    </AuthLayout>
  );
}
