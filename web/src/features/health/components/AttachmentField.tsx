import { useState, type DragEvent } from 'react';
import { CloudUpload, Paperclip, Trash2 } from 'lucide-react';
import { ATTACHMENT_TYPES } from '../constants/healthRecord.constants';

interface AttachmentFieldProps {
  file: File | null;
  /** El registro ya tiene un adjunto guardado y no se pidió quitarlo. */
  hasCurrent: boolean;
  error?: string;
  disabled: boolean;
  onSelect: (file: File) => void;
  onRemove: () => void;
}

export function AttachmentField({
  file,
  hasCurrent,
  error,
  disabled,
  onSelect,
  onRemove,
}: AttachmentFieldProps) {
  const [isDragging, setIsDragging] = useState(false);
  const hasAttachment = Boolean(file) || hasCurrent;

  const handleDrop = (event: DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
    const dropped = event.dataTransfer.files[0];
    if (dropped && !disabled) onSelect(dropped);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium">Adjunto (opcional)</span>

      {hasAttachment && (
        <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/50 px-3 py-2 text-sm">
          <Paperclip
            className="size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span className="min-w-0 flex-1 truncate">
            {file?.name ?? 'Archivo adjunto actual'}
          </span>
          <button
            type="button"
            onClick={onRemove}
            disabled={disabled}
            aria-label="Quitar archivo adjunto"
            className="cursor-pointer rounded-md p-1.5 text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <label
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`relative flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-dashed px-3 py-4 text-center text-sm transition-colors focus-within:ring-2 focus-within:ring-ring hover:border-primary ${
          isDragging ? 'border-primary bg-primary-soft' : 'border-border'
        }`}
      >
        <CloudUpload className="size-5 text-primary" aria-hidden="true" />
        <span className="font-medium">
          {hasAttachment
            ? 'Reemplazar archivo'
            : 'Arrastra un archivo o haz clic'}
        </span>
        <span className="text-xs text-muted-foreground">
          PDF, JPG o PNG (máx. 10 MB)
        </span>
        <input
          type="file"
          accept={ATTACHMENT_TYPES.join(',')}
          disabled={disabled}
          data-testid="health-attachment-input"
          className="sr-only"
          onChange={(event) => {
            const selected = event.target.files?.[0];
            if (selected) onSelect(selected);
            // Permite volver a elegir el mismo archivo después de quitarlo.
            event.target.value = '';
          }}
        />
      </label>

      {error && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
