import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ROUTES } from '@/router/paths';
import { useAuthStore } from '@/store/authStore';
import { authService } from '../services/authService';
import { loginSchema, type LoginFormValues } from '../schemas/auth.schema';

export function useLoginForm() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      const { user, token } = await authService.login(values);
      setAuth(user, token);
      navigate(ROUTES.dashboard, { replace: true });
    } catch (err: unknown) {
      const fallback = 'No se pudo iniciar sesión. Intenta nuevamente.';
      setServerError(err instanceof Error ? err.message : fallback);
    }
  });

  return { form, serverError, onSubmit };
}
