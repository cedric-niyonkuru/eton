import type { IncomingMessage, ServerResponse } from 'http';
import { createR2PresignedUpload, hasR2Config, isAllowedImageType } from './_lib/r2';
import { getSql, hasDatabaseUrl } from './_lib/neon';

type ApiReq = IncomingMessage & { body?: Record<string, unknown> };
type ApiRes = ServerResponse & {
  status: (code: number) => ApiRes;
  json: (body: unknown) => void;
};

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export default async function handler(req: ApiReq, res: ApiRes) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!hasR2Config()) {
    return res.status(503).json({
      error: 'Cloudflare R2 environment variables are not configured yet.',
    });
  }

  const body = req.body || {};
  const fileName = typeof body.fileName === 'string' ? body.fileName : '';
  const contentType = typeof body.contentType === 'string' ? body.contentType : '';
  const folder = typeof body.folder === 'string' ? body.folder : 'cms';
  const byteSize = typeof body.byteSize === 'number' ? body.byteSize : 0;

  if (!fileName || !contentType) {
    return res.status(400).json({ error: 'fileName and contentType are required.' });
  }

  if (!isAllowedImageType(contentType)) {
    return res.status(400).json({ error: 'Only JPEG, PNG, WebP, and AVIF images are allowed.' });
  }

  if (byteSize > MAX_UPLOAD_BYTES) {
    return res.status(400).json({ error: 'Image must be 10 MB or smaller.' });
  }

  try {
    const result = await createR2PresignedUpload({ fileName, contentType, folder });

    if (hasDatabaseUrl()) {
      const sql = getSql();
      await sql`
        INSERT INTO media_assets (object_key, public_url, content_type, byte_size, purpose)
        VALUES (${result.objectKey}, ${result.publicUrl}, ${contentType}, ${byteSize || null}, ${folder})
        ON CONFLICT (object_key) DO NOTHING
      `;
    }

    return res.status(200).json(result);
  } catch (err) {
    console.error('R2 presign error:', err);
    return res.status(500).json({ error: 'Failed to prepare Cloudflare R2 upload URL.' });
  }
}
