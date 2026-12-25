import {useEffect, type ReactNode} from 'react';
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  description?: string;
  title: string;
  children: ReactNode;
  isHeaderHidden?: boolean;
  isFullscreenOnMobile?: boolean;
}
export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  isHeaderHidden = false,
  isFullscreenOnMobile = false,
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

  const panelClassName = isFullscreenOnMobile
    ? 'h-dvh max-h-none rounded-none p-5 sm:h-auto sm:max-h-[calc(100dvh-2rem)] sm:rounded-xl sm:border sm:border-border sm:p-6'
    : 'max-h-[calc(100dvh-2rem)] rounded-xl border border-border p-6';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className={`fixed inset-0 z-50 flex items-center justify-center ${
        isFullscreenOnMobile ? 'p-0 sm:p-4' : 'p-4'
      }`}
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-foreground/40 backdrop-blur-xs transition-opacity"
      />

      <div
        className={`relative z-10 flex w-full max-w-lg flex-col bg-card text-card-foreground shadow-lg ${panelClassName}`}
      >
        {isHeaderHidden ? (
          <h2 id="modal-title" className="sr-only">
            {title}
          </h2>
        ) : (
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
        )}

        <div
          className={`-mx-1.5 min-h-0 overflow-y-auto px-1.5 pt-1.5 pb-1.5 scrollbar-none ${
            isHeaderHidden ? '-mt-1.5' : 'mt-3.5'
          }`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
