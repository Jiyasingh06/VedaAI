const ACCEPTED_TYPES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
]);

const ACCEPTED_EXTENSIONS = [".pdf", ".png", ".jpg", ".jpeg", ".webp"];

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export function getFileExtension(filename: string): string {
  const dot = filename.lastIndexOf(".");
  return dot >= 0 ? filename.slice(dot).toLowerCase() : "";
}

export function isAcceptedFile(file: File): boolean {
  if (ACCEPTED_TYPES.has(file.type)) return true;
  return ACCEPTED_EXTENSIONS.includes(getFileExtension(file.name));
}

export function validateUploadFile(file: File): string | null {
  if (!isAcceptedFile(file)) {
    return "Unsupported file type. Please upload PDF, PNG, JPG, or WebP.";
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return "File exceeds the 10MB limit.";
  }
  if (file.size === 0) {
    return "File is empty.";
  }
  return null;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
