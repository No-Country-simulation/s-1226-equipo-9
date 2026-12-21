import { Camera, Loader2, Trash2 } from 'lucide-react';
import { usePetPhotoUpload } from '../hooks/usePetPhotoUpload';

interface PetPhotoUploaderProps {
  photoUrl: string | null;
  disabled?: boolean;
  onChange: (url: string | null) => void;
  onError: (message: string | null) => void;
}

export function PetPhotoUploader({
  photoUrl,
  disabled = false,
  onChange,
  onError,
}: PetPhotoUploaderProps) {
  const { inputRef, isUploading, openPicker, handleFileChange } =
    usePetPhotoUpload(onChange, onError);

  return (
    <div className="flex items-center gap-3.5 rounded-xl border border-border/70 bg-muted/30 p-2.5">
      <button
        type="button"
        onClick={openPicker}
        disabled={disabled || isUploading}
        data-testid="pet-photo-upload-button"
        className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-primary/40 bg-primary-soft/50 text-primary transition-colors hover:border-primary disabled:opacity-60 cursor-pointer"
      >
        {photoUrl ? (
          <img
            src={photoUrl}
            alt="Vista previa de mascota"
            className="size-full object-cover"
          />
        ) : (
          <Camera className="size-5" aria-hidden="true" />
        )}

        {isUploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-card/80">
            <Loader2 className="size-5 animate-spin text-primary" />
          </div>
        )}
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openPicker}
            disabled={disabled || isUploading}
            className="text-sm font-medium text-primary hover:underline disabled:opacity-60 cursor-pointer"
          >
            {isUploading
              ? 'Subiendo foto...'
              : photoUrl
                ? 'Cambiar fotografía'
                : 'Subir fotografía'}
          </button>

          {photoUrl && !isUploading && (
            <button
              type="button"
              onClick={() => onChange(null)}
              aria-label="Quitar fotografía"
              className="rounded-md p-1 text-destructive transition-colors hover:bg-destructive/10 cursor-pointer"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <p className="mt-0.5 text-xs text-muted-foreground">
          Opcional · JPG, PNG o WebP (máx. 5 MB)
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        data-testid="pet-photo-input"
        className="hidden"
      />
    </div>
  );
}
