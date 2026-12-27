import { CheckCircle2 } from "lucide-react";

interface ProfessionalsToastProps {
  message: string | null;
}

export function ProfessionalsToast({ message }: ProfessionalsToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 md:bottom-8"
    >
      <div
        data-testid="professionals-toast"
        className="flex items-center gap-2.5 rounded-xl bg-foreground px-6 py-3 text-sm font-medium text-white shadow-lg"
      >
        <CheckCircle2
          className="h-5 w-5 shrink-0 text-brand-green-light"
          aria-hidden="true"
        />
        {message}
      </div>
    </div>
  );
}
