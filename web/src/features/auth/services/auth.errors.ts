import { isAxiosError } from 'axios';

interface BackendErrorPayload {
  message?: unknown;
  error?: {
    code?: string;
    message?: unknown;
  };
}

const ERROR_MESSAGES: Readonly<Record<string, string>> = {
  INVALID_CREDENTIALS: "Correo o contraseña incorrectos",
  EMAIL_ALREADY_REGISTERED: "El correo ya está registrado",
  TOO_MANY_REQUESTS: "Demasiadas solicitudes. Intenta más tarde.",
  INVALID_OR_EXPIRED_RESET_TOKEN:
    "El enlace es inválido o expiró. Solicita uno nuevo.",
};

interface ErrorMappingOptions {
  fallback: string;
  errorCodes?: readonly string[];
  statusMessages?: Readonly<Record<number, string>>;
  fallbackMessages?: Readonly<Record<number, string>>;
  includeServerMessage?: boolean;
  serverMessageStatus?: number;
  serverMessageFirst?: boolean;
}

function extractErrorMessage(data?: BackendErrorPayload): string | undefined {
  return [data?.error?.message, data?.message].find(
    (message): message is string =>
      typeof message === "string" && message.trim().length > 0,
  );
}

function resolveCodeMessage(
  data: BackendErrorPayload | undefined,
  allowedCodes?: readonly string[],
): string | undefined {
  const code = data?.error?.code;
  return code && allowedCodes?.includes(code)
    ? ERROR_MESSAGES[code]
    : undefined;
}

function resolveStatusMessage(
  status: number | undefined,
  messages?: Readonly<Record<number, string>>,
): string | undefined {
  return status !== undefined ? messages?.[status] : undefined;
}

function resolveServerMessage(
  status: number | undefined,
  data: BackendErrorPayload | undefined,
  options: ErrorMappingOptions,
): string | undefined {
  if (!options.includeServerMessage) return undefined;
  if (
    options.serverMessageStatus !== undefined &&
    options.serverMessageStatus !== status
  ) {
    return undefined;
  }
  return extractErrorMessage(data);
}

function mapApiError(error: unknown, options: ErrorMappingOptions): Error {
  if (!isAxiosError<BackendErrorPayload>(error)) {
    return new Error(options.fallback);
  }

  const status = error.response?.status;
  const data = error.response?.data;

  const codeMsg = resolveCodeMessage(data, options.errorCodes);
  const statusMsg = resolveStatusMessage(status, options.statusMessages);
  const fallbackMsg = resolveStatusMessage(status, options.fallbackMessages);
  const serverMsg = resolveServerMessage(status, data, options);

  const candidates = options.serverMessageFirst
    ? [serverMsg, codeMsg, statusMsg, fallbackMsg, options.fallback]
    : [codeMsg, statusMsg, serverMsg, fallbackMsg, options.fallback];

  return new Error(
    candidates.find((msg): msg is string => Boolean(msg)) ?? options.fallback,
  );
}

export function getUserFacingErrorMessage(
  error: unknown,
  fallback: string,
): string {
  return error instanceof Error ? error.message : fallback;
}

export function mapLoginError(error: unknown): Error {
  return mapApiError(error, {
    fallback: "Error de conexión con el servidor. Intenta más tarde.",
    errorCodes: ["INVALID_CREDENTIALS"],
    statusMessages: {
      400: ERROR_MESSAGES.INVALID_CREDENTIALS,
      401: ERROR_MESSAGES.INVALID_CREDENTIALS,
    },
  });
}

export function mapRegisterError(error: unknown): Error {
  return mapApiError(error, {
    fallback: "No se pudo completar el registro. Intenta más tarde.",
    errorCodes: ["EMAIL_ALREADY_REGISTERED"],
    statusMessages: { 409: ERROR_MESSAGES.EMAIL_ALREADY_REGISTERED },
    includeServerMessage: true,
    serverMessageFirst: true,
  });
}

export function mapForgotPasswordError(error: unknown): Error {
  return mapApiError(error, {
    fallback: "No se pudo procesar la solicitud. Intenta más tarde.",
    errorCodes: ["TOO_MANY_REQUESTS"],
    statusMessages: { 429: ERROR_MESSAGES.TOO_MANY_REQUESTS },
  });
}

export function mapResetPasswordError(error: unknown): Error {
  return mapApiError(error, {
    fallback: "No se pudo restablecer la contraseña. Intenta más tarde.",
    errorCodes: ["INVALID_OR_EXPIRED_RESET_TOKEN", "TOO_MANY_REQUESTS"],
    statusMessages: { 429: ERROR_MESSAGES.TOO_MANY_REQUESTS },
    fallbackMessages: {
      400: "No se pudo restablecer la contraseña. Revisa los datos.",
    },
    includeServerMessage: true,
    serverMessageStatus: 400,
  });
}
