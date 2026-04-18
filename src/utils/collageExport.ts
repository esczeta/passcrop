import type { Area } from 'react-easy-crop';
import { computeGrid } from '../printLayouts';
import type { PrintSheet } from '../printLayouts';

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.addEventListener('load', () => resolve(img));
    img.addEventListener('error', reject);
    img.setAttribute('crossOrigin', 'anonymous');
    img.src = url;
  });
}

/** Renders the cropped + resized photo onto an offscreen canvas. */
async function buildPhotoCanvas(
  imageSrc: string,
  crop: Area,
  exportW: number,
  exportH: number,
): Promise<HTMLCanvasElement> {
  const img = await loadImage(imageSrc);
  const canvas = document.createElement('canvas');
  canvas.width = exportW;
  canvas.height = exportH;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, exportW, exportH);
  ctx.drawImage(img, crop.x, crop.y, crop.width, crop.height, 0, 0, exportW, exportH);
  return canvas;
}

/**
 * Builds a print-sheet canvas: tiles the cropped photo in a grid,
 * optionally drawing hairline cut guides between photos.
 */
export async function exportCollage(
  imageSrc: string,
  croppedAreaPixels: Area,
  exportWidth: number,
  exportHeight: number,
  sheet: PrintSheet,
  cutGuides: boolean,
): Promise<string> {
  const { cols, rows, sheetWPx, sheetHPx, marginPx, gapPx } =
    computeGrid(sheet, exportWidth, exportHeight);

  const photoCanvas = await buildPhotoCanvas(
    imageSrc,
    croppedAreaPixels,
    exportWidth,
    exportHeight,
  );

  const canvas = document.createElement('canvas');
  canvas.width = sheetWPx;
  canvas.height = sheetHPx;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, sheetWPx, sheetHPx);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = marginPx + c * (exportWidth + gapPx);
      const y = marginPx + r * (exportHeight + gapPx);
      ctx.drawImage(photoCanvas, x, y, exportWidth, exportHeight);
    }
  }

  if (cutGuides) {
    ctx.save();
    ctx.strokeStyle = 'rgba(180,180,180,0.9)';
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 4]);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = marginPx + c * (exportWidth + gapPx);
        const y = marginPx + r * (exportHeight + gapPx);
        // Draw a dashed rectangle outline around each photo
        ctx.strokeRect(x + 0.5, y + 0.5, exportWidth - 1, exportHeight - 1);
      }
    }
    ctx.restore();
  }

  return new Promise<string>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) { reject(new Error('Collage export failed.')); return; }
        resolve(URL.createObjectURL(blob));
      },
      'image/jpeg',
      0.95,
    );
  });
}
