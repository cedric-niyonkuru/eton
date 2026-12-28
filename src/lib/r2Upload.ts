export type R2Folder = 'hero' | 'courses' | 'team' | 'publications' | 'updates' | 'passport' | 'general';

export interface UploadResult {
  ok: boolean;
  publicUrl?: string;
  objectKey?: string;
  error?: string;
}

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];
const AUDIO_TYPES = ['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a', 'audio/ogg', 'audio/wav', 'audio/webm'];

/**
 * Uploads an image, video, or audio file directly to Cloudflare R2 via /api/upload-url.
 */
export async function uploadMediaToR2(
  file: File,
  folder: R2Folder,
  kind: 'image' | 'video' | 'audio' | 'any' = 'any'
): Promise<UploadResult> {
  const allowed =
    kind === 'image'
      ? IMAGE_TYPES
      : kind === 'video'
        ? VIDEO_TYPES
        : kind === 'audio'
          ? AUDIO_TYPES
          : [...IMAGE_TYPES, ...VIDEO_TYPES, ...AUDIO_TYPES];

  if (!allowed.includes(file.type)) {
    return {
      ok: false,
      error:
        kind === 'video'
          ? 'Choose an MP4, WebM, or MOV video file.'
          : kind === 'audio'
            ? 'Choose an MP3, M4A, OGG, or WAV audio file.'
            : 'Choose a JPEG, PNG, WebP, or AVIF image.',
    };
  }

  const maxBytes = file.type.startsWith('video/')
    ? 100 * 1024 * 1024
    : file.type.startsWith('audio/')
      ? 30 * 1024 * 1024
      : 10 * 1024 * 1024;

  if (file.size > maxBytes) {
    return {
      ok: false,
      error: `File size must be ${Math.round(maxBytes / (1024 * 1024))} MB or smaller.`,
    };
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

/**
 * Backward-compatible helper for image-only uploads.
 */
export async function uploadImageToR2(file: File, folder: R2Folder): Promise<UploadResult> {
  return uploadMediaToR2(file, folder, 'image');
}
