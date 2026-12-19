import { Button, Input } from '@/components/ui';
import { AuthLayout } from '../components/AuthLayout';
import { PasswordInput } from '../components/PasswordInput';
import { useRegisterForm } from '../hooks/useRegisterForm';

export function RegisterPage() {

  const{
    form: { register, formState: { errors, isSubmitting, isValid } },
    serverError,
    onSubmit,
  } = useRegisterForm();
 
  return (
    <AuthLayout
      title="Crea tu cuenta"
      subtitle="Lleva el historial médico y nutrición de tus mascotas en un solo lugar"
    >
      <form
        data-testid="register-form"
        onSubmit={onSubmit}
        className="space-y-4"
        noValidate
      >
        {serverError && (
          <div
            data-testid="register-error-message"
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
          >
            {serverError}
          </div>
        )}

        <Input
          data-testid="register-name-input"
          label="Nombre completo"
          type="text"
          autoComplete="name"
          placeholder="María García"
          error={errors.name?.message}
          {...register("name")}
        />

        <Input
          data-testid="register-email-input"
          label="Correo electrónico"
          type="email"
          autoComplete="email"
          placeholder="maria@example.com"
          error={errors.email?.message}
          {...register("email")}
        />

        <PasswordInput
          data-testid="register-password-input"
          label="Contraseña"
          autoComplete="new-password"
          placeholder="Mínimo 8 caracteres"
          error={errors.password?.message}
          {...register("password")}
          helperText="8–50 caracteres, una mayúscula, una minúscula y un número"
        />

        <PasswordInput
          data-testid="register-confirm-password-input"
          label="Confirmar contraseña"
          autoComplete="new-password"
          placeholder="Repite tu contraseña"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
        <Button
          data-testid="register-submit-button"
          type="submit"
          className="w-full"
          size="lg"
          isLoading={isSubmitting}
          disabled={!isValid}
        >
          Crear cuenta
        </Button>
      </form>
    </AuthLayout>
  );
}
