import { api } from '../../lib/api';

// Shrink big phone photos before upload so the site stays fast.
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file).catch(() => { throw new Error('Could not read that image. Try a JPG or PNG.'); });
  const s = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * s);
  canvas.height = Math.round(bmp.height * s);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff'; // JPEG has no transparency; without this, see-through areas turn black
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('Could not read that image'))), 'image/jpeg', 0.8));
}

export const uploadPhoto = async (file: File) =>
  (await api<{ image_url: string }>('/api/admin/uploads', { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: await shrink(file) })).image_url;
