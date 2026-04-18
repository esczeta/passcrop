import { useState, useEffect } from 'react';
import type { CountryConfig } from '../config';

// ── Form state (all strings so inputs stay controlled) ────────────────────────
export interface CustomFormState {
  name: string;
  physW: string;
  physH: string;
  unit: 'mm' | 'in';
  exportW: string;
  exportH: string;
  minHead: string;
  maxHead: string;
  crownTop: string;
}

export const DEFAULT_CUSTOM_FORM: CustomFormState = {
  name: 'Custom',
  physW: '35',
  physH: '45',
  unit: 'mm',
  exportW: '413',
  exportH: '531',
  minHead: '60',
  maxHead: '75',
  crownTop: '10',
};

/** Derive a full CountryConfig from the form state. Falls back gracefully on empty/invalid fields. */
export function buildCustomConfig(s: CustomFormState): CountryConfig {
  const w = Math.max(1, parseFloat(s.physW) || 35);
  const h = Math.max(1, parseFloat(s.physH) || 45);
  const eW = Math.max(1, parseInt(s.exportW) || 413);
  const eH = Math.max(1, parseInt(s.exportH) || 531);
  const minH = clamp(parseFloat(s.minHead) || 50, 1, 99);
  const maxH = clamp(parseFloat(s.maxHead) || 70, minH, 99);
  const crown = clamp(parseFloat(s.crownTop) || 10, 1, 50);

  return {
    id: 'custom',
    name: s.name.trim() || 'Custom',
    flag: '✏️',
    aspectRatio: w / h,
    exportWidth: eW,
    exportHeight: eH,
    physicalSize: `${s.physW} × ${s.physH} ${s.unit}`,
    headGuide: {
      minPercent: minH,
      maxPercent: maxH,
      crownFromTop: crown,
      label: `${s.minHead}%–${s.maxHead}% head height`,
    },
  };
}

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}

// ── Sub-components ────────────────────────────────────────────────────────────

interface FieldProps {
  label: string;
  hint?: string;
  children: React.ReactNode;
}

function Field({ label, hint, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</label>
      {children}
      {hint && <p className="text-[11px] text-gray-400">{hint}</p>}
    </div>
  );
}

interface NumInputProps {
  value: string;
  onChange: (v: string) => void;
  min?: number;
  max?: number;
  placeholder?: string;
  suffix?: string;
}

function NumInput({ value, onChange, min, max, placeholder, suffix }: NumInputProps) {
  return (
    <div className="relative flex items-center">
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 placeholder-gray-300
                   focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition pr-8"
      />
      {suffix && (
        <span className="absolute right-3 text-xs text-gray-400 pointer-events-none">{suffix}</span>
      )}
    </div>
  );
}

// ── Main panel ────────────────────────────────────────────────────────────────

interface Props {
  form: CustomFormState;
  onChange: (form: CustomFormState) => void;
}

type Section = 'format' | 'export' | 'guide';

export default function CustomConfigPanel({ form, onChange }: Props) {
  const [open, setOpen] = useState<Section | null>('format');

  // Auto-sync export dimensions from physical size when unit changes.
  useEffect(() => {
    const w = parseFloat(form.physW) || 0;
    const h = parseFloat(form.physH) || 0;
    if (!w || !h) return;

    let eW: number, eH: number;
    if (form.unit === 'mm') {
      // 300 DPI: pixels = mm / 25.4 * 300
      eW = Math.round((w / 25.4) * 300);
      eH = Math.round((h / 25.4) * 300);
    } else {
      // inches at 300 DPI
      eW = Math.round(w * 300);
      eH = Math.round(h * 300);
    }
    onChange({ ...form, exportW: String(eW), exportH: String(eH) });
    // Only re-run when physical size or unit changes, not on every keystroke
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.physW, form.physH, form.unit]);

  function set(key: keyof CustomFormState, value: string) {
    onChange({ ...form, [key]: value });
  }

  function toggle(s: Section) {
    setOpen((prev) => (prev === s ? null : s));
  }

  return (
    <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 overflow-hidden">
      {/* Name row */}
      <div className="px-4 pt-4 pb-3 border-b border-indigo-100/70">
        <input
          type="text"
          value={form.name}
          onChange={(e) => set('name', e.target.value)}
          placeholder="Format name…"
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-800
                     placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
        />
      </div>

      {/* ── Section: Photo Format ── */}
      <SectionHeader label="Photo format" open={open === 'format'} onClick={() => toggle('format')} />
      {open === 'format' && (
        <div className="px-4 pb-4 grid grid-cols-2 gap-3">
          <Field label="Width">
            <NumInput value={form.physW} min={1} onChange={(v) => set('physW', v)} suffix={form.unit} />
          </Field>
          <Field label="Height">
            <NumInput value={form.physH} min={1} onChange={(v) => set('physH', v)} suffix={form.unit} />
          </Field>
          {/* Unit toggle */}
          <div className="col-span-2 flex rounded-lg border border-gray-200 bg-white overflow-hidden text-sm">
            {(['mm', 'in'] as const).map((u) => (
              <button
                key={u}
                onClick={() => set('unit', u)}
                className={[
                  'flex-1 py-2 font-medium transition-colors',
                  form.unit === u
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-500 hover:bg-gray-50',
                ].join(' ')}
              >
                {u === 'mm' ? 'Millimetres (mm)' : 'Inches (in)'}
              </button>
            ))}
          </div>
          <div className="col-span-2 text-[11px] text-gray-400">
            Aspect ratio: {(parseFloat(form.physW) / parseFloat(form.physH) || 0).toFixed(4)}
          </div>
        </div>
      )}

      {/* ── Section: Export Size ── */}
      <SectionHeader label="Export dimensions" open={open === 'export'} onClick={() => toggle('export')} />
      {open === 'export' && (
        <div className="px-4 pb-4 grid grid-cols-2 gap-3">
          <Field label="Width" hint="pixels">
            <NumInput value={form.exportW} min={1} onChange={(v) => set('exportW', v)} suffix="px" />
          </Field>
          <Field label="Height" hint="pixels">
            <NumInput value={form.exportH} min={1} onChange={(v) => set('exportH', v)} suffix="px" />
          </Field>
          <p className="col-span-2 text-[11px] text-gray-400">
            Auto-calculated at 300 DPI from your format size. Override freely.
          </p>
        </div>
      )}

      {/* ── Section: Head Guide ── */}
      <SectionHeader label="Head guide" open={open === 'guide'} onClick={() => toggle('guide')} />
      {open === 'guide' && (
        <div className="px-4 pb-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Min head height" hint="% of photo height">
              <NumInput value={form.minHead} min={1} max={99} onChange={(v) => set('minHead', v)} suffix="%" />
            </Field>
            <Field label="Max head height" hint="% of photo height">
              <NumInput value={form.maxHead} min={1} max={99} onChange={(v) => set('maxHead', v)} suffix="%" />
            </Field>
          </div>
          <Field
            label="Crown from top"
            hint="How far down from the top edge the crown of the head should sit — affects guide line position."
          >
            <NumInput value={form.crownTop} min={1} max={50} onChange={(v) => set('crownTop', v)} suffix="%" />
          </Field>

          {/* Visual mini-preview of head zone */}
          <HeadZonePreview
            crownTop={parseFloat(form.crownTop) || 10}
            minHead={parseFloat(form.minHead) || 50}
            maxHead={parseFloat(form.maxHead) || 70}
            aspect={(parseFloat(form.physW) || 35) / (parseFloat(form.physH) || 45)}
          />
        </div>
      )}
    </div>
  );
}

// ── Collapsible section header ────────────────────────────────────────────────

function SectionHeader({ label, open, onClick }: { label: string; open: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide hover:bg-indigo-50 transition-colors border-b border-indigo-100/70"
    >
      <span>{label}</span>
      <svg
        className={['w-3.5 h-3.5 text-gray-400 transition-transform', open ? 'rotate-180' : ''].join(' ')}
        fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
      </svg>
    </button>
  );
}

// ── Mini head-zone diagram ────────────────────────────────────────────────────

function HeadZonePreview({ crownTop, minHead, maxHead, aspect }: {
  crownTop: number; minHead: number; maxHead: number; aspect: number;
}) {
  const mid = (minHead + maxHead) / 2;
  const chinY = crownTop + mid;
  const ovalCY = (crownTop + chinY) / 2;
  const ovalRy = (chinY - crownTop) / 2;

  // Box height derived from aspect: keep a fixed width of 48px
  const previewW = 48;
  const previewH = aspect > 0 ? previewW / aspect : 62;

  return (
    <div className="flex items-center gap-3 pt-1">
      <svg
        width={previewW}
        height={previewH}
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="rounded border border-indigo-200 bg-white flex-shrink-0"
      >
        {/* Allowed chin band */}
        <rect x="0" y={crownTop + minHead} width="100" height={maxHead - minHead} fill="rgba(99,102,241,0.1)" />
        {/* Crown line */}
        <line x1="0" y1={crownTop} x2="100" y2={crownTop} stroke="rgba(129,140,248,0.7)" strokeWidth="1.5" strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
        {/* Chin line */}
        <line x1="0" y1={chinY} x2="100" y2={chinY} stroke="rgba(129,140,248,0.7)" strokeWidth="1.5" strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
        {/* Oval */}
        <ellipse cx="50" cy={ovalCY} rx="30" ry={ovalRy} fill="none" stroke="rgba(99,102,241,0.5)" strokeWidth="1.5" strokeDasharray="3 2.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <p className="text-[11px] text-gray-400 leading-relaxed">
        Crown at <span className="text-indigo-500 font-medium">{crownTop}%</span> from top.
        Head spans <span className="text-indigo-500 font-medium">{minHead}–{maxHead}%</span> of height.
      </p>
    </div>
  );
}
