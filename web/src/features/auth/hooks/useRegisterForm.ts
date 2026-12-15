import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ROUTES } from '@/router/paths';
import { useAuthStore } from '@/store/authStore';
import { authService } from '../services/authService';
import { registerSchema, type RegisterFormValues } from '../schemas/auth.schema';
import { useToastStore } from '@/store/toastStore';

export function useRegisterForm() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [serverError, setServerError] = useState<string | null>(null);
 const showToast = useToastStore((state) => state.showToast);
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onChange',
  });

  const onSubmit = form.handleSubmit(async ({ name, email, password }) => {
    setServerError(null);
    try {
      const { user, token } = await authService.register({ name, email, password });
      setAuth(user, token);
      showToast('¡Cuenta creada con éxito!', 'success');
      navigate(ROUTES.dashboard, { replace: true });
    } catch (err: unknown) {
      const fallback = 'No se pudo completar el registro. Intenta nuevamente.';
      setServerError(err instanceof Error ? err.message : fallback);
    }
  });

  return { form, serverError, onSubmit };
}
