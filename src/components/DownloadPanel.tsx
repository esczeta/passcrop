import { useState } from 'react';
import type { Area } from 'react-easy-crop';
import type { CountryConfig } from '../config';
import { PRINT_SHEETS, computeGrid } from '../printLayouts';
import type { PrintSheet } from '../printLayouts';
import { exportCroppedImage } from '../utils/export';
import { exportCollage } from '../utils/collageExport';

type Mode = 'single' | 'sheet';

interface Props {
  country: CountryConfig;
  imageSrc: string | null;
  croppedAreaPixels: Area | null;
}

export default function DownloadPanel({ country, imageSrc, croppedAreaPixels }: Props) {
  const [mode, setMode] = useState<Mode>('single');
  const [selectedSheet, setSelectedSheet] = useState<PrintSheet>(PRINT_SHEETS[0]);
  const [cutGuides, setCutGuides] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const disabled = !croppedAreaPixels || !imageSrc || isExporting;

  async function handleDownload() {
    if (!imageSrc || !croppedAreaPixels) return;
    setIsExporting(true);
    setError(null);
    try {
      let url: string;
      let filename: string;

      if (mode === 'single') {
        url = await exportCroppedImage(
          imageSrc,
          croppedAreaPixels,
          country.exportWidth,
          country.exportHeight,
        );
        filename = `passport-photo-${country.id}.jpg`;
      } else {
        url = await exportCollage(
          imageSrc,
          croppedAreaPixels,
          country.exportWidth,
          country.exportHeight,
          selectedSheet,
          cutGuides,
        );
        filename = `passport-photo-${country.id}-${selectedSheet.id}-sheet.jpg`;
      }

      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError('Export failed. Please try again.');
      console.error(err);
    } finally {
      setIsExporting(false);
    }
  }

  const grid = computeGrid(selectedSheet, country.exportWidth, country.exportHeight);

  return (
    <div className="flex flex-col gap-4">
      {/* ── Mode toggle ── */}
      <div className="flex rounded-xl border border-gray-200 bg-white overflow-hidden p-1 gap-1 shadow-sm">
        {([
          { id: 'single', label: 'Single photo', icon: SingleIcon },
          { id: 'sheet', label: 'Print sheet', icon: SheetIcon },
        ] as const).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setMode(id)}
            className={[
              'flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all',
              mode === id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50',
            ].join(' ')}
          >
            <Icon active={mode === id} />
            {label}
          </button>
        ))}
      </div>

      {/* ── Single mode info ── */}
      {mode === 'single' && (
        <div className="flex items-center gap-2 text-sm text-gray-400 px-1">
          <svg className="w-4 h-4 text-indigo-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
          </svg>
          One {country.exportWidth}×{country.exportHeight} px JPG at 300 DPI.
        </div>
      )}

      {/* ── Sheet mode ── */}
      {mode === 'sheet' && (
        <div className="flex flex-col gap-3">
          {/* Sheet size cards */}
          <div className="grid grid-cols-2 gap-2.5">
            {PRINT_SHEETS.map((sheet) => {
              const g = computeGrid(sheet, country.exportWidth, country.exportHeight);
              const active = selectedSheet.id === sheet.id;
              return (
                <button
                  key={sheet.id}
                  onClick={() => setSelectedSheet(sheet)}
                  className={[
                    'flex items-center gap-3 rounded-xl border p-3 text-left transition-all',
                    active
                      ? 'border-indigo-400 bg-indigo-50 ring-1 ring-indigo-300'
                      : 'border-gray-200 bg-white hover:border-indigo-200 hover:bg-gray-50',
                  ].join(' ')}
                >
                  {/* Mini grid preview */}
                  <GridPreview cols={g.cols} rows={g.rows} active={active} />

                  <div className="min-w-0">
                    <p className={['text-sm font-semibold leading-tight', active ? 'text-indigo-700' : 'text-gray-700'].join(' ')}>
                      {sheet.name}
                    </p>
                    <p className={['text-xs mt-0.5', active ? 'text-indigo-500' : 'text-gray-400'].join(' ')}>
                      {g.total} photos · {g.cols}×{g.rows} grid
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Cut guide toggle + selected sheet pixel size */}
          <div className="flex items-center justify-between px-1">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <div
                onClick={() => setCutGuides((v) => !v)}
                className={[
                  'relative w-9 h-5 rounded-full transition-colors',
                  cutGuides ? 'bg-indigo-500' : 'bg-gray-200',
                ].join(' ')}
              >
                <div
                  className={[
                    'absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform',
                    cutGuides ? 'translate-x-4' : 'translate-x-0.5',
                  ].join(' ')}
                />
              </div>
              <span className="text-sm text-gray-600">Cut guides</span>
            </label>

            <span className="text-xs text-gray-400 font-mono">
              {grid.sheetWPx}×{grid.sheetHPx} px
            </span>
          </div>
        </div>
      )}

      {error && <p className="text-sm text-red-500">{error}</p>}

      {/* ── Download button ── */}
      <button
        onClick={handleDownload}
        disabled={disabled}
        className={[
          'flex items-center justify-center gap-2 w-full rounded-xl py-3 text-sm font-semibold transition-all',
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600',
          disabled
            ? 'bg-indigo-300 cursor-not-allowed text-white'
            : 'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white shadow-sm hover:shadow-md',
        ].join(' ')}
      >
        {isExporting ? (
          <>
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Exporting…
          </>
        ) : (
          <>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            {mode === 'single'
              ? `Download ${country.exportWidth}×${country.exportHeight} JPG`
              : `Download ${selectedSheet.name} sheet (${grid.total} photos)`}
          </>
        )}
      </button>
    </div>
  );
}

// ── Grid preview SVG ──────────────────────────────────────────────────────────

function GridPreview({ cols, rows, active }: { cols: number; rows: number; active: boolean }) {
  const W = 40;
  const H = 40;
  const pad = 2;
  const gap = 1.5;
  const cellW = (W - 2 * pad - (cols - 1) * gap) / cols;
  const cellH = (H - 2 * pad - (rows - 1) * gap) / rows;

  const rects: { x: number; y: number }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      rects.push({
        x: pad + c * (cellW + gap),
        y: pad + r * (cellH + gap),
      });
    }
  }

  return (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      className={['rounded-md flex-shrink-0 border', active ? 'border-indigo-200' : 'border-gray-200'].join(' ')}
    >
      <rect width={W} height={H} fill={active ? '#eef2ff' : '#f9fafb'} />
      {rects.map((r, i) => (
        <rect
          key={i}
          x={r.x} y={r.y}
          width={cellW} height={cellH}
          rx="0.8"
          fill={active ? 'rgba(99,102,241,0.35)' : 'rgba(156,163,175,0.4)'}
        />
      ))}
    </svg>
  );
}

// ── Small inline icons ────────────────────────────────────────────────────────

function SingleIcon({ active }: { active: boolean }) {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <rect x="4" y="4" width="16" height="16" rx="2" stroke={active ? 'white' : 'currentColor'} strokeWidth="2" fill="none" />
      <circle cx="9" cy="9" r="1.5" fill={active ? 'white' : 'currentColor'} />
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4-4 4 4 3-3 3 3" stroke={active ? 'white' : 'currentColor'} />
    </svg>
  );
}

function SheetIcon({ active }: { active: boolean }) {
  const c = active ? 'white' : 'currentColor';
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke={c} strokeWidth={2}>
      <rect x="3" y="3" width="8" height="8" rx="1" fill="none" />
      <rect x="13" y="3" width="8" height="8" rx="1" fill="none" />
      <rect x="3" y="13" width="8" height="8" rx="1" fill="none" />
      <rect x="13" y="13" width="8" height="8" rx="1" fill="none" />
    </svg>
  );
}
