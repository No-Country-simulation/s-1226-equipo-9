const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim();
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim();

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

function validateImageFile(file: File): void {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Formato no válido. Usa JPG, PNG o WebP.");
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("La imagen supera el límite máximo de 5 MB.");
  }
}

function hasValidCloudinaryConfig(): boolean {
  return Boolean(
    CLOUD_NAME &&
    UPLOAD_PRESET &&
    CLOUD_NAME !== "tu_cloud_name" &&
    UPLOAD_PRESET !== "tu_upload_preset",
  );
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () =>
      reject(new Error("No se pudo procesar la vista previa de la imagen."));
    reader.readAsDataURL(file);
  });
}

async function postToCloudinary(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET!);
  formData.append("folder", "pet-health-tracker/pets");

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: "POST", body: formData },
  );

  const data: { secure_url?: string; error?: { message?: string } } =
    await response.json();

  if (!response.ok || !data.secure_url) {
    throw new Error(
      data.error?.message || "Error al subir la fotografía a Cloudinary.",
    );
  }

  return data.secure_url;
}

export async function uploadPetImageToCloudinary(file: File): Promise<string> {
  validateImageFile(file);

  if (!hasValidCloudinaryConfig()) {
    return readFileAsDataUrl(file);
  }

  return postToCloudinary(file);
}
