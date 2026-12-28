import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui";
import { ROUTES } from "@/router/paths";
import { AuthLayout } from "../components/AuthLayout";
import { PasswordInput } from "../components/PasswordInput";
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from "../schemas/auth.schema";
import { authService } from "../services/authService";

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token")?.trim();
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isValid },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onChange",
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  const onSubmit = handleSubmit(async ({ newPassword }) => {
    if (!token) {
      setServerError("El enlace no contiene un token. Solicita uno nuevo.");
      return;
    }
    setServerError(null);
    try {
      await authService.resetPassword(token, newPassword);
      setSuccess(true);
      navigate(ROUTES.resetPassword, { replace: true });
    } catch (error: unknown) {
      setServerError(
        error instanceof Error
          ? error.message
          : "No se pudo restablecer la contraseña. Intenta más tarde.",
      );
    }
  });

  return (
    <AuthLayout
      title="Restablecer contraseña"
      subtitle="Elige una nueva contraseña para tu cuenta."
      showTabs={false}
    >
      {success ? (
        <div className="space-y-4 text-center" role="status">
          <p>Tu contraseña se restableció correctamente.</p>
          <Link className="font-medium text-primary hover:underline" to={ROUTES.login}>
            Ir a iniciar sesión
          </Link>
        </div>
      ) : !token ? (
        <div className="space-y-4 text-center" role="alert">
          <p>El enlace no contiene un token. Solicita uno nuevo desde el inicio de sesión.</p>
          <Link className="font-medium text-primary hover:underline" to={ROUTES.login}>
            Volver a iniciar sesión
          </Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {serverError && (
            <div
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
            >
              {serverError}
            </div>
          )}
          <PasswordInput
            label="Nueva contraseña"
            autoComplete="new-password"
            helperText="8–50 caracteres, una mayúscula, una minúscula y un número"
            error={errors.newPassword?.message}
            {...register("newPassword")}
          />
          <PasswordInput
            label="Confirmar nueva contraseña"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            {...register("confirmPassword")}
          />
          <Button type="submit" className="w-full" size="lg" isLoading={isSubmitting} disabled={!isValid}>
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
