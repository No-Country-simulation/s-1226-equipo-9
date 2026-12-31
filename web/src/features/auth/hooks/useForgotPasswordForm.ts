import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { authService } from '../services/authService';
import { getUserFacingErrorMessage } from '../services/auth.errors';
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '../schemas/auth.schema';

export function useForgotPasswordForm() {
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: 'onChange',
  });

  const resetAll = () => {
    form.reset();
    setSuccessMessage(null);
    setServerError(null);
  };

  const onSubmit = form.handleSubmit(async ({ email }) => {
    setServerError(null);
    setSuccessMessage(null);
    try {
      const res = await authService.requestPasswordReset(email);
      setSuccessMessage(res.message);
    } catch (error: unknown) {
      setServerError(getUserFacingErrorMessage(
        error,
        'No pudimos procesar la solicitud. Intenta nuevamente.',
      ));
    }
  });

  return { form, successMessage, serverError, onSubmit, resetAll };
}
