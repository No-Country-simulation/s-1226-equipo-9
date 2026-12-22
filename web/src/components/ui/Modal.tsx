import {useEffect, type ReactNode} from 'react';
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  description?: string;
  title: string;
  children: ReactNode;
}
export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
}: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-foreground/40 backdrop-blur-xs transition-opacity"
      />

      <div className="relative z-10 flex w-full max-w-lg flex-col rounded-xl border border-border bg-card p-6 text-card-foreground shadow-lg max-h-[calc(100dvh-2rem)]">
        <div className="flex shrink-0 items-start justify-between gap-4">
          <div>
            <h2 id="modal-title" className="text-lg font-semibold leading-none">
              {title}
            </h2>
            {description && (
              <p className="mt-1.5 text-sm text-muted-foreground">
                {description}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="mt-5 min-h-0 overflow-y-auto scrollbar-none">{children}</div>
      </div>
    </div>
  );
}