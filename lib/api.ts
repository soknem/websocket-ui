export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:9999";

/** Resolves a backend-relative URL (e.g. "/files/xyz.png") to an absolute one. */
export function resolveUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_URL}${path}`;
}

export function formatFileSize(bytes?: number): string {
  if (bytes === undefined) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Uploads a single file to the backend and returns its stored metadata. */
export async function uploadFile(file: File): Promise<{
  url: string;
  fileName: string;
  fileType: string;
  fileSize: number;
}> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${API_URL}/api/upload`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) {
    throw new Error(`Upload failed (${res.status})`);
  }
  return res.json();
}
