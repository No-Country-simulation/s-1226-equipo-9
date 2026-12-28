import { isAxiosError } from 'axios';

interface BackendErrorPayload {
  message?: unknown;
  error?: {
    message?: unknown;
  };
}

const getNonEmptyString = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value.trim() : undefined;

export function mapHealthRecordError(error: unknown, fallbackMessage: string): Error {
  if (!isAxiosError<BackendErrorPayload>(error)) {
    return error instanceof Error ? error : new Error(fallbackMessage);
  }

  const data = error.response?.data;
  const message =
    getNonEmptyString(data?.error?.message) ??
    getNonEmptyString(data?.message) ??
    fallbackMessage;

  return new Error(message);
}
