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
      className={`fixed bottom-4 right-4 z-50 flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg transition-all ${
        isSuccess ? 'bg-emerald-600' : 'bg-destructive'
      }`}
    >
      {isSuccess && <CheckCircle2 className="h-4 w-4 shrink-0" />}
      <span>{message}</span>
      <button
        type="button"
        onClick={clearToast}
        aria-label="Cerrar notificación"
        className="ml-1 opacity-80 hover:opacity-100 cursor-pointer"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

