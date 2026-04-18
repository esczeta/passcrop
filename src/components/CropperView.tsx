import { useState, useCallback, useRef, useEffect } from 'react';
import Cropper from 'react-easy-crop';
import type { Point, Area } from 'react-easy-crop';
import type { CountryConfig } from '../config';

interface Props {
  imageSrc: string;
  country: CountryConfig;
  onCropComplete: (croppedAreaPixels: Area) => void;
}

interface BoxRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Compute the on-screen size & position of the crop box given the container. */
function computeCropBox(containerW: number, containerH: number, aspect: number): BoxRect {
  const containerAspect = containerW / containerH;
  let w: number, h: number;
  if (containerAspect > aspect) {
    h = containerH;
    w = h * aspect;
  } else {
    w = containerW;
    h = w / aspect;
  }
  return { width: w, height: h, left: (containerW - w) / 2, top: (containerH - h) / 2 };
}

// ─── SVG Guide Overlay ────────────────────────────────────────────────────────
//
// The guide uses a viewBox="0 0 100 100" with preserveAspectRatio="none" so
// that all positions are expressed as percentages of the crop box.
// vectorEffect="non-scaling-stroke" keeps stroke widths uniform.
//
// Layout of guide lines given headGuide config:
//
//   crownFromTop%  ──────── crown line (dashed, violet)
//        │
//        │  ← head zone (oval)
//        │
//   chinLine%      ──────── chin line (dashed, violet)
//
// A shaded band from minChinLine% to maxChinLine% shows the allowed chin range.
// ─────────────────────────────────────────────────────────────────────────────
interface GuideOverlayProps {
  box: BoxRect;
  guide: CountryConfig['headGuide'];
}

function GuideOverlay({ box, guide }: GuideOverlayProps) {
  const { minPercent, maxPercent, crownFromTop } = guide;
  const midHeadPct = (minPercent + maxPercent) / 2;

  const crownY = crownFromTop;
  const chinY = crownFromTop + midHeadPct;
  const minChinY = crownFromTop + minPercent;
  const maxChinY = crownFromTop + maxPercent;
  const ovalCenterY = (crownY + chinY) / 2;
  const ovalRy = (chinY - crownY) / 2;

  return (
    <div
      className="absolute pointer-events-none"
      style={{ left: box.left, top: box.top, width: box.width, height: box.height }}
    >
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {/* Allowed chin zone — shaded band */}
        <rect
          x="0"
          y={minChinY}
          width="100"
          height={maxChinY - minChinY}
          fill="rgba(99,102,241,0.07)"
        />

        {/* Crown guide line */}
        <line
          x1="0" y1={crownY} x2="100" y2={crownY}
          stroke="rgba(165,180,252,0.8)"
          strokeWidth="1"
          strokeDasharray="3 2"
          vectorEffect="non-scaling-stroke"
        />

        {/* Chin guide line (midpoint of allowed range) */}
        <line
          x1="0" y1={chinY} x2="100" y2={chinY}
          stroke="rgba(165,180,252,0.8)"
          strokeWidth="1"
          strokeDasharray="3 2"
          vectorEffect="non-scaling-stroke"
        />

        {/* Min chin line (faint) */}
        <line
          x1="5" y1={minChinY} x2="95" y2={minChinY}
          stroke="rgba(165,180,252,0.4)"
          strokeWidth="0.5"
          strokeDasharray="1.5 2"
          vectorEffect="non-scaling-stroke"
        />

        {/* Max chin line (faint) */}
        <line
          x1="5" y1={maxChinY} x2="95" y2={maxChinY}
          stroke="rgba(165,180,252,0.4)"
          strokeWidth="0.5"
          strokeDasharray="1.5 2"
          vectorEffect="non-scaling-stroke"
        />

        {/* Face / head oval */}
        <ellipse
          cx="50"
          cy={ovalCenterY}
          rx="28"
          ry={ovalRy}
          fill="none"
          stroke="rgba(129,140,248,0.55)"
          strokeWidth="1"
          strokeDasharray="3 2.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Labels — positioned via inline style (percentage of the crop box height) */}
      <div
        className="absolute right-2 text-[10px] font-medium text-indigo-300 leading-none"
        style={{ top: `${crownY}%`, transform: 'translateY(calc(-100% - 3px))' }}
      >
        Crown
      </div>
      <div
        className="absolute right-2 text-[10px] font-medium text-indigo-300 leading-none"
        style={{ top: `${chinY}%`, transform: 'translateY(4px)' }}
      >
        Chin
      </div>
    </div>
  );
}

// ─── Main CropperView ─────────────────────────────────────────────────────────

export default function CropperView({ imageSrc, country, onCropComplete }: Props) {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const [cropBox, setCropBox] = useState<BoxRect | null>(null);

  // Reset pan/zoom whenever the country (aspect ratio) changes.
  useEffect(() => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
  }, [country.id]);

  // Track container size with ResizeObserver so the overlay stays accurate.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    function update() {
      if (!el) return;
      setCropBox(computeCropBox(el.offsetWidth, el.offsetHeight, country.aspectRatio));
    }

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [country.aspectRatio]);

  const handleCropComplete = useCallback(
    (_croppedArea: Area, croppedAreaPixels: Area) => onCropComplete(croppedAreaPixels),
    [onCropComplete]
  );

  return (
    <div className="relative w-full" style={{ height: 480 }}>
      {/* react-easy-crop fills this div */}
      <div ref={containerRef} className="absolute inset-0">
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          minZoom={1}
          maxZoom={4}
          aspect={country.aspectRatio}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={handleCropComplete}
          showGrid={false}
          zoomWithScroll
          style={{
            containerStyle: {
              background: '#0f0f0f',
              borderRadius: 'inherit',
            },
            cropAreaStyle: {
              border: '2px solid rgba(99,102,241,0.85)',
              boxShadow: '0 0 0 9999px rgba(0,0,0,0.52)',
            },
          }}
        />
      </div>

      {/* Guide overlay — rendered on top of the crop box */}
      {cropBox && <GuideOverlay box={cropBox} guide={country.headGuide} />}

      {/* Zoom slider */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-3 rounded-full bg-black/55 backdrop-blur-sm px-4 py-2.5 shadow-lg">
        <button
          onClick={() => setZoom((z) => Math.max(1, parseFloat((z - 0.1).toFixed(2))))}
          aria-label="Zoom out"
          className="text-white/70 hover:text-white transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
          </svg>
        </button>

        <input
          type="range"
          min={1}
          max={4}
          step={0.05}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          aria-label="Zoom"
          className="w-28"
        />

        <button
          onClick={() => setZoom((z) => Math.min(4, parseFloat((z + 0.1).toFixed(2))))}
          aria-label="Zoom in"
          className="text-white/70 hover:text-white transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </button>

        <span className="text-white/40 text-xs tabular-nums w-9 text-right">
          {zoom.toFixed(1)}×
        </span>
      </div>
    </div>
  );
}
