import { CheckCircle2, X } from 'lucide-react';
import { useToastStore } from '@/store/toastStore';

export function ToastContainer() {
  const { message, type, clearToast } = useToastStore();

  if (!message) return null;

  const isSuccess = type === 'success';

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 md:bottom-8"
    >
      <div
        className={`flex items-center gap-2.5 rounded-xl px-6 py-3 text-sm font-medium text-white shadow-lg ${
          isSuccess ? 'bg-foreground' : 'bg-destructive'
        }`}
      >
        {isSuccess && (
          <CheckCircle2
            className="h-5 w-5 shrink-0 text-brand-green-light"
            aria-hidden="true"
          />
        )}
        <span>{message}</span>
        {!isSuccess && (
          <button
            type="button"
            onClick={clearToast}
            aria-label="Cerrar notificación"
            className="pointer-events-auto ml-1 cursor-pointer opacity-80 hover:opacity-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

