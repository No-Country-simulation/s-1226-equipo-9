import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ROUTES } from "@/router/paths";
import {
  getUserFacingErrorMessage,
} from "../services/auth.errors";
import { authService } from "../services/authService";
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from "../schemas/auth.schema";

export function useResetPasswordForm() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token")?.trim() || null;
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onChange",
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  const onSubmit = form.handleSubmit(async ({ newPassword }) => {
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
      setServerError(getUserFacingErrorMessage(
        error,
        "No se pudo restablecer la contraseña. Intenta más tarde.",
      ));
    }
  });

  return { token, success, serverError, form, onSubmit };
}
