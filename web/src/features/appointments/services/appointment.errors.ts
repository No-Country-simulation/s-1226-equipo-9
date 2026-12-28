import { isAxiosError } from 'axios';

interface BackendErrorPayload {
  error?: {
    message?: unknown;
  };
}

export function mapAppointmentError(
  error: unknown,
  fallbackMessage: string,
): Error {
  if (!isAxiosError<BackendErrorPayload>(error)) {
    return error instanceof Error ? error : new Error(fallbackMessage);
  }

  // Sin respuesta es un problema de red; con respuesta, el fallo es de la API.
  if (!error.response) {
    return new Error(
      'No pudimos conectar con el servidor. Revisa tu conexión e intenta nuevamente.',
    );
  }

  const message = error.response.data?.error?.message;
  return new Error(
    typeof message === 'string' && message.trim() ? message : fallbackMessage,
  );
}
