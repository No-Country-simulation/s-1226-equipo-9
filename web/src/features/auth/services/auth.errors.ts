import { isAxiosError } from 'axios';

interface ApiErrorBody {
  message?: unknown;
}

export function mapLoginError(error: unknown): Error {
  if (!isAxiosError(error)) {
    return new Error('Error de conexión con el servidor. Intenta más tarde.');
  }

  const status = error.response?.status;
  if (status === 401 || status === 400) {
    return new Error('Correo o contraseña incorrectos');
  }

  return new Error('Error de conexión con el servidor. Intenta más tarde.');
}

export function mapRegisterError(error: unknown): Error {
  if (!isAxiosError<ApiErrorBody>(error)) {
    return new Error('No se pudo completar el registro. Intenta más tarde.');
  }

  const serverMessage = error.response?.data?.message;
  if (typeof serverMessage === 'string' && serverMessage.trim()) {
    return new Error(serverMessage);
  }

  if (error.response?.status === 409) {
    return new Error('Este correo ya está registrado');
  }

  return new Error('No se pudo completar el registro. Intenta más tarde.');
}
