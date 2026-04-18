import type { Area } from 'react-easy-crop';

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.addEventListener('load', () => resolve(img));
    img.addEventListener('error', (e) => reject(e));
    // Required for data-URLs and same-origin blobs; harmless otherwise.
    img.setAttribute('crossOrigin', 'anonymous');
    img.src = url;
  });
}

/**
 * Crops the source image to `croppedAreaPixels`, then scales the result
 * to `exportWidth × exportHeight`, and returns a blob URL for download.
 */
export async function exportCroppedImage(
  imageSrc: string,
  croppedAreaPixels: Area,
  exportWidth: number,
  exportHeight: number
): Promise<string> {
  const image = await loadImage(imageSrc);

  const canvas = document.createElement('canvas');
  canvas.width = exportWidth;
  canvas.height = exportHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get 2D canvas context.');

  // White background (JPEG has no alpha, so transparent areas become black otherwise).
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, exportWidth, exportHeight);

  ctx.drawImage(
    image,
    croppedAreaPixels.x,
    croppedAreaPixels.y,
    croppedAreaPixels.width,
    croppedAreaPixels.height,
    0,
    0,
    exportWidth,
    exportHeight
  );

  return new Promise<string>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Canvas toBlob returned null.'));
          return;
        }
        resolve(URL.createObjectURL(blob));
      },
      'image/jpeg',
      0.95
    );
  });
}
