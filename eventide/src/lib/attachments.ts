export const ATTACHMENT_MAX_BYTES = 1_500_000;
export const ATTACHMENT_MAX_PER_PARENT = 5;

export const ATTACHMENT_ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
  "text/plain",
]);

export type AttachmentMeta = {
  id: string;
  owner_key: string;
  journal_entry_id: string | null;
  task_id: string | null;
  filename: string;
  mime_type: string;
  byte_size: number;
  created_at: string;
};

export function isAllowedMime(mime: string): boolean {
  return ATTACHMENT_ALLOWED_MIME.has(String(mime || "").toLowerCase());
}

export function isImageMime(mime: string): boolean {
  return String(mime || "").toLowerCase().startsWith("image/");
}

export function sanitizeFilename(name: string): string {
  const base = String(name || "file")
    .replace(/[/\\?%*:|"<>]/g, "_")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
  return base || "file";
}

export function formatByteSize(bytes: number): string {
  const n = Math.max(0, Number(bytes) || 0);
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}
