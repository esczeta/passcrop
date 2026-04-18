// ── Print Sheet Layouts ───────────────────────────────────────────────────────
//
// All sizes are at 300 DPI. Export photo dimensions are assumed to also be
// at 300 DPI (e.g. US Passport 600×600 px = 2×2 in at 300 DPI), so tiling
// them onto these sheets produces physically correct output.
//
// To add a sheet size: push a new entry to PRINT_SHEETS.
// ─────────────────────────────────────────────────────────────────────────────

export interface PrintSheet {
  id: string;
  name: string;
  widthIn: number;
  heightIn: number;
  /** Outer bleed/margin in inches. Use 0 for edge-to-edge. */
  marginIn: number;
  /** Gap between photos in inches. */
  gapIn: number;
}

export const PRINT_SHEETS: PrintSheet[] = [
  {
    id: '4x6',
    name: '4 × 6 in',
    widthIn: 4,
    heightIn: 6,
    marginIn: 0,
    gapIn: 0,
  },
  {
    id: '5x7',
    name: '5 × 7 in',
    widthIn: 5,
    heightIn: 7,
    marginIn: 0,
    gapIn: 0,
  },
  {
    id: 'letter',
    name: 'Letter (8.5 × 11 in)',
    widthIn: 8.5,
    heightIn: 11,
    marginIn: 0.1,
    gapIn: 0.02,
  },
  {
    id: 'a4',
    name: 'A4 (210 × 297 mm)',
    widthIn: 8.268,
    heightIn: 11.693,
    marginIn: 0.1,
    gapIn: 0.02,
  },
  // ── Add more sizes here ──────────────────────────────────────────────────
  // {
  //   id: '4x4',
  //   name: '4 × 4 in',
  //   widthIn: 4,
  //   heightIn: 4,
  //   marginIn: 0,
  //   gapIn: 0,
  // },
];

const DPI = 300;

export interface GridInfo {
  cols: number;
  rows: number;
  total: number;
  sheetWPx: number;
  sheetHPx: number;
  marginPx: number;
  gapPx: number;
}

export function computeGrid(
  sheet: PrintSheet,
  photoWPx: number,
  photoHPx: number,
): GridInfo {
  const sheetWPx = Math.round(sheet.widthIn * DPI);
  const sheetHPx = Math.round(sheet.heightIn * DPI);
  const marginPx = Math.round(sheet.marginIn * DPI);
  const gapPx = Math.round(sheet.gapIn * DPI);

  const usableW = sheetWPx - 2 * marginPx;
  const usableH = sheetHPx - 2 * marginPx;

  const cols = Math.max(1, Math.floor((usableW + gapPx) / (photoWPx + gapPx)));
  const rows = Math.max(1, Math.floor((usableH + gapPx) / (photoHPx + gapPx)));

  return { cols, rows, total: cols * rows, sheetWPx, sheetHPx, marginPx, gapPx };
}
