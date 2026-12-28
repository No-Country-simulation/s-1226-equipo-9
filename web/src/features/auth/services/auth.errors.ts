import { isAxiosError } from 'axios';

interface BackendErrorPayload {
  message?: unknown;
  error?: {
    code?: string;
    message?: unknown;
  };
}

function extractErrorMessage(data?: BackendErrorPayload): string | null {
  const nestedMessage = data?.error?.message;
  if (typeof nestedMessage === "string" && nestedMessage.trim()) {
    return nestedMessage;
  }

  if (typeof data?.message === "string" && data.message.trim()) {
    return data.message;
  }

  return null;
}

export function mapLoginError(error: unknown): Error {
  if (!isAxiosError<BackendErrorPayload>(error)) {
    return new Error("Error de conexión con el servidor. Intenta más tarde.");
  }

  const status = error.response?.status;
  if (status === 401 || status === 400) {
    return new Error("Correo o contraseña incorrectos");
  }

  return new Error("Error de conexión con el servidor. Intenta más tarde.");
}

export function mapRegisterError(error: unknown): Error {
  if (!isAxiosError<BackendErrorPayload>(error)) {
    return new Error("No se pudo completar el registro. Intenta más tarde.");
  }

  const serverMessage = extractErrorMessage(error.response?.data);
  if (serverMessage) {
    return new Error(serverMessage);
  }

  if (error.response?.status === 409) {
    return new Error("El correo ya está registrado");
  }

  return new Error("No se pudo completar el registro. Intenta más tarde.");
}

export function mapForgotPasswordError(error: unknown): Error {
  if (isAxiosError<BackendErrorPayload>(error) && error.response?.status === 429) {
    return new Error("Demasiadas solicitudes. Intenta más tarde.");
  }

  return new Error("No se pudo procesar la solicitud. Intenta más tarde.");
}

export function mapResetPasswordError(error: unknown): Error {
  if (isAxiosError<BackendErrorPayload>(error)) {
    if (error.response?.data?.error?.code === "INVALID_OR_EXPIRED_RESET_TOKEN") {
      return new Error("El enlace es inválido o expiró. Solicita uno nuevo.");
    }
    if (error.response?.status === 429) {
      return new Error("Demasiadas solicitudes. Intenta más tarde.");
    }
    if (error.response?.status === 400) {
      return new Error(
        extractErrorMessage(error.response.data) ??
          "No se pudo restablecer la contraseña. Revisa los datos.",
      );
    }
  }

  return new Error("No se pudo restablecer la contraseña. Intenta más tarde.");
}
