export type R2Folder = 'hero' | 'courses' | 'team' | 'publications' | 'passport' | 'general';

export interface UploadResult {
  ok: boolean;
  publicUrl?: string;
  objectKey?: string;
  error?: string;
}

/**
 * Requests a short-lived presigned URL from /api/upload-url (Vercel serverless route)
 * and uploads the selected image directly from the browser to Cloudflare R2.
 */
export async function uploadImageToR2(file: File, folder: R2Folder): Promise<UploadResult> {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
  if (!allowed.includes(file.type)) {
    return { ok: false, error: 'Choose a JPEG, PNG, WebP, or AVIF image.' };
  }
  if (file.size > 10 * 1024 * 1024) {
    return { ok: false, error: 'Image size must be 10 MB or smaller.' };
  }

  try {
    const presignRes = await fetch('/api/upload-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fileName: file.name,
        contentType: file.type,
        byteSize: file.size,
        folder,
      }),
    });

    if (!presignRes.ok) {
      const payload = await presignRes.json().catch(() => ({}));
      return {
        ok: false,
        error:
          payload.error ||
          'Cloudflare R2 is not connected yet. Configure R2_* env vars on Vercel to enable direct uploads.',
      };
    }

    const { uploadUrl, publicUrl, objectKey } = (await presignRes.json()) as {
      uploadUrl: string;
      publicUrl: string;
      objectKey: string;
    };

    const putRes = await fetch(uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': file.type },
      body: file,
    });

    if (!putRes.ok) {
      return { ok: false, error: 'Upload to Cloudflare R2 failed. Check bucket CORS settings.' };
    }

    return { ok: true, publicUrl, objectKey };
  } catch {
    return {
      ok: false,
      error: 'Direct R2 uploads become active once deployed on Vercel with your R2_* credentials.',
    };
  }
}
