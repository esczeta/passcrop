import { useState, useCallback } from 'react';
import type { Area } from 'react-easy-crop';
import { COUNTRIES } from './config';
import type { CountryConfig } from './config';
import UploadZone from './components/UploadZone';
import CountrySelector from './components/CountrySelector';
import CropperView from './components/CropperView';
import CustomConfigPanel, {
  buildCustomConfig,
  DEFAULT_CUSTOM_FORM,
  type CustomFormState,
} from './components/CustomConfigPanel';
import DownloadPanel from './components/DownloadPanel';

type Step = 'upload' | 'crop';

export default function App() {
  const [step, setStep] = useState<Step>('upload');
  const [imageSrc, setImageSrc] = useState<string | null>(null);

  // Preset country selection
  const [selectedPreset, setSelectedPreset] = useState<CountryConfig>(COUNTRIES[0]);
  const [isCustom, setIsCustom] = useState(false);

  // Custom config form state
  const [customForm, setCustomForm] = useState<CustomFormState>(DEFAULT_CUSTOM_FORM);

  // The active config is either the selected preset or the live custom config
  const activeConfig: CountryConfig = isCustom
    ? buildCustomConfig(customForm)
    : selectedPreset;

  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  function handleImageLoaded(src: string) {
    setImageSrc(src);
    setCroppedAreaPixels(null);
    setStep('crop');
  }

  function handleReset() {
    setImageSrc(null);
    setCroppedAreaPixels(null);
    setStep('upload');
  }

  function handlePresetChange(country: CountryConfig) {
    setSelectedPreset(country);
    setIsCustom(false);
  }

  const handleCropComplete = useCallback((area: Area) => {
    setCroppedAreaPixels(area);
  }, []);


  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* ── Header ── */}
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center shadow-sm">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
            </div>
            <span className="font-bold text-gray-900 tracking-tight text-[17px]">PassCrop</span>
          </div>

          {step === 'crop' && (
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-700 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
              New photo
            </button>
          )}
        </div>
      </header>

      {/* ── Main ── */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-5 py-10">
        {step === 'upload' ? (
          /* ── Upload screen ── */
          <div className="flex flex-col items-center gap-10">
            <div className="text-center space-y-2 max-w-lg">
              <h1 className="text-[2rem] font-bold text-gray-900 tracking-tight leading-tight">
                Passport Photo Cropper
              </h1>
              <p className="text-gray-400 text-base leading-relaxed">
                Upload any photo and crop it to official passport or visa specifications — right in your browser.
              </p>
            </div>

            <div className="w-full max-w-md">
              <UploadZone onImageLoaded={handleImageLoaded} />
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              {COUNTRIES.map((c) => (
                <span
                  key={c.id}
                  className="inline-flex items-center gap-1.5 text-xs text-gray-400 bg-white border border-gray-100 rounded-full px-3 py-1 shadow-sm"
                >
                  <span>{c.flag}</span>
                  <span>{c.name}</span>
                  <span className="text-gray-300">·</span>
                  <span className="font-mono text-[11px]">{c.physicalSize}</span>
                </span>
              ))}
              <span className="inline-flex items-center gap-1.5 text-xs text-gray-400 bg-white border border-gray-100 rounded-full px-3 py-1 shadow-sm">
                <span>✏️</span>
                <span>Custom</span>
              </span>
            </div>
          </div>
        ) : (
          /* ── Crop screen ── */
          <div className="flex flex-col gap-6">
            {/* Row: title + country selector */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Adjust your crop</h2>
                <p className="text-sm text-gray-400 mt-0.5">
                  Pan &amp; zoom so your face aligns with the guide lines.
                </p>
              </div>
              <CountrySelector
                countries={COUNTRIES}
                selected={selectedPreset}
                isCustom={isCustom}
                onChange={handlePresetChange}
                onCustomSelect={() => setIsCustom(true)}
              />
            </div>

            {/* Custom config panel — visible only in custom mode */}
            {isCustom && (
              <CustomConfigPanel
                form={customForm}
                onChange={setCustomForm}
              />
            )}

            {/* Cropper card */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <CropperView
                imageSrc={imageSrc!}
                country={activeConfig}
                onCropComplete={handleCropComplete}
              />
            </div>

            {/* Guide legend */}
            <div className="flex flex-wrap gap-4 text-xs text-gray-400">
              <div className="flex items-center gap-1.5">
                <div className="w-6 h-px border-t border-dashed border-indigo-300" />
                Crown / Chin guide lines
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-6 h-3 rounded-sm bg-indigo-50 border border-indigo-200" />
                Allowed chin range
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-5 h-3 rounded-full border border-dashed border-indigo-300" />
                Head oval
              </div>
            </div>

            {/* Requirements info card */}
            <div className="flex items-start gap-3 bg-indigo-50/70 border border-indigo-100 rounded-xl px-4 py-3.5">
              <svg className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm text-indigo-700 leading-relaxed">
                <span className="font-semibold">{activeConfig.flag} {activeConfig.name}</span>
                {' '}requires a {activeConfig.physicalSize} photo exported at{' '}
                <span className="font-mono font-medium">{activeConfig.exportWidth}×{activeConfig.exportHeight}px</span>.{' '}
                <span className="text-indigo-500">{activeConfig.headGuide.label}.</span>
              </p>
            </div>

            {/* Download panel */}
            <DownloadPanel
              country={activeConfig}
              imageSrc={imageSrc}
              croppedAreaPixels={croppedAreaPixels}
            />
          </div>
        )}
      </main>

      <footer className="py-6 text-center text-xs text-gray-300">
        PassCrop — all image processing runs locally. No data ever leaves your device.
      </footer>
    </div>
  );
}
