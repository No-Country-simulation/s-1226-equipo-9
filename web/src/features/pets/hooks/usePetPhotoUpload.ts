import { useRef, useState } from 'react';
import { uploadPetImageToCloudinary } from '@/lib/cloudinary';

export function usePetPhotoUpload(
  onChange: (url: string | null) => void,
  onError: (message: string | null) => void,
) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const openPicker = () => inputRef.current?.click();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      onError(null);
      const url = await uploadPetImageToCloudinary(file);
      onChange(url);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'No se pudo subir la imagen.');
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return { inputRef, isUploading, openPicker, handleFileChange };
}
