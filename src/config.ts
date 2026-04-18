// ─── Country / Region Configuration ────────────────────────────────────────
//
// To add a new country:
//  1. Copy one of the entries below.
//  2. Set the correct aspectRatio (width / height).
//  3. Set exportWidth / exportHeight to the required pixel dimensions at print DPI.
//  4. Set headGuide values (see comments on each field).
//  5. Push to the COUNTRIES array — everything else is automatic.
//
// ─────────────────────────────────────────────────────────────────────────────

export interface HeadGuide {
  /** Minimum allowed head height (chin → crown) as a percentage of the total image height. */
  minPercent: number;
  /** Maximum allowed head height (chin → crown) as a percentage of the total image height. */
  maxPercent: number;
  /**
   * Approximate percentage from the top of the image where the crown of the head
   * should sit. Used to position the guide overlay (not a strict requirement).
   * Typical values: US ≈ 18, Schengen ≈ 8.
   */
  crownFromTop: number;
  /** Human-readable measurement label shown in the requirements badge. */
  label: string;
}

export interface CountryConfig {
  id: string;
  name: string;
  flag: string;
  /** width / height */
  aspectRatio: number;
  exportWidth: number;
  exportHeight: number;
  /** Display string, e.g. "2 × 2 in" or "35 × 45 mm". */
  physicalSize: string;
  headGuide: HeadGuide;
}

export const COUNTRIES: CountryConfig[] = [
  // ── US Passport ───────────────────────────────────────────────────────────
  // Spec: 2×2 in, head 1″–1⅜″ tall (50–69 % of 2 in).
  {
    id: 'us-passport',
    name: 'US Passport',
    flag: '🇺🇸',
    aspectRatio: 1,
    exportWidth: 600,
    exportHeight: 600,
    physicalSize: '2 × 2 in',
    headGuide: {
      minPercent: 50,
      maxPercent: 69,
      crownFromTop: 18,
      label: '1″ – 1⅜″ head height',
    },
  },

  // ── Schengen Visa ─────────────────────────────────────────────────────────
  // Spec: 35×45 mm, head 32–36 mm tall (71–80 % of 45 mm).
  // Export: 413×531 px @ 300 DPI.
  {
    id: 'schengen-visa',
    name: 'Schengen Visa',
    flag: '🇪🇺',
    aspectRatio: 35 / 45,
    exportWidth: 413,
    exportHeight: 531,
    physicalSize: '35 × 45 mm',
    headGuide: {
      minPercent: 71,
      maxPercent: 80,
      crownFromTop: 8,
      label: '32 – 36 mm head height',
    },
  },

  // ── Template for new entries ───────────────────────────────────────────────
  // {
  //   id: 'uk-passport',
  //   name: 'UK Passport',
  //   flag: '🇬🇧',
  //   aspectRatio: 35 / 45,
  //   exportWidth: 413,
  //   exportHeight: 531,
  //   physicalSize: '35 × 45 mm',
  //   headGuide: {
  //     minPercent: 64,  // 29 mm / 45 mm
  //     maxPercent: 76,  // 34 mm / 45 mm
  //     crownFromTop: 8,
  //     label: '29 – 34 mm head height',
  //   },
  // },
];
