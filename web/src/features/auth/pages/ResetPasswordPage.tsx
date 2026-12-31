import { Link } from "react-router-dom";
import { Button } from "@/components/ui";
import { ROUTES } from "@/router/paths";
import { AuthLayout } from "../components/AuthLayout";
import { PasswordInput } from "../components/PasswordInput";
import { useResetPasswordForm } from "../hooks/useResetPasswordForm";

export function ResetPasswordPage() {
  const { token, success, serverError, form, onSubmit } =
    useResetPasswordForm();
  const {
    register,
    formState: { errors, isSubmitting, isValid },
  } = form;

  return (
    <AuthLayout
      title="Restablecer contraseña"
      subtitle="Elige una nueva contraseña para tu cuenta."
      showTabs={false}
    >
      {success && (
        <div data-testid="reset-password-success" className="space-y-4 text-center" role="status">
          <p>Tu contraseña se restableció correctamente.</p>
          <Link data-testid="reset-password-login-link" className="font-medium text-primary hover:underline" to={ROUTES.login}>
            Ir a iniciar sesión
          </Link>
        </div>
      )}
      {!success && !token && (
        <div data-testid="reset-password-missing-token" className="space-y-4 text-center" role="alert">
          <p>El enlace no contiene un token. Solicita uno nuevo desde el inicio de sesión.</p>
          <Link data-testid="reset-password-login-link" className="font-medium text-primary hover:underline" to={ROUTES.login}>
            Volver a iniciar sesión
          </Link>
        </div>
      )}
      {!success && token && (
        <form data-testid="reset-password-form" onSubmit={onSubmit} className="space-y-4" noValidate>
          {serverError && (
            <div
              data-testid="reset-password-error"
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
            >
              {serverError}
            </div>
          )}
          <PasswordInput
            data-testid="reset-password-new-input"
            label="Nueva contraseña"
            autoComplete="new-password"
            helperText="8–50 caracteres, una mayúscula, una minúscula y un número"
            error={errors.newPassword?.message}
            {...register("newPassword")}
          />
          <PasswordInput
            data-testid="reset-password-confirm-input"
            label="Confirmar nueva contraseña"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            {...register("confirmPassword")}
          />
          <Button data-testid="reset-password-submit-button" type="submit" className="w-full" size="lg" isLoading={isSubmitting} disabled={!isValid}>
            Restablecer contraseña
          </Button>
          <Link className="block text-center text-sm font-medium text-primary hover:underline" to={ROUTES.login}>
            Volver a iniciar sesión
          </Link>
        </form>
      )}
    </AuthLayout>
  );
}
