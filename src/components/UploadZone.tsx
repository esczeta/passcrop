import { useCallback, useRef, useState } from 'react';

interface Props {
  onImageLoaded: (dataUrl: string) => void;
}

export default function UploadZone({ onImageLoaded }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function readFile(file: File) {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      if (typeof e.target?.result === 'string') onImageLoaded(e.target.result);
    };
    reader.readAsDataURL(file);
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) readFile(file);
  }, []);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback(() => setIsDragging(false), []);

  const onFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) readFile(file);
    // Reset so the same file can be re-selected if the user clicks "New photo" and comes back.
    e.target.value = '';
  }, []);

  return (
    <div
      onDrop={onDrop}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onClick={() => inputRef.current?.click()}
      role="button"
      aria-label="Upload a photo"
      className={[
        'group relative flex flex-col items-center justify-center gap-5 rounded-2xl border-2 border-dashed cursor-pointer',
        'transition-all duration-200 select-none p-14',
        isDragging
          ? 'border-indigo-400 bg-indigo-50 scale-[1.015]'
          : 'border-gray-200 bg-white hover:border-indigo-300 hover:bg-gray-50/70',
      ].join(' ')}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onFileChange}
      />

      {/* Icon */}
      <div
        className={[
          'w-16 h-16 rounded-2xl flex items-center justify-center transition-colors',
          isDragging ? 'bg-indigo-100' : 'bg-gray-100 group-hover:bg-indigo-50',
        ].join(' ')}
      >
        <svg
          className={['w-8 h-8 transition-colors', isDragging ? 'text-indigo-500' : 'text-gray-400 group-hover:text-indigo-400'].join(' ')}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
        </svg>
      </div>

      {/* Text */}
      <div className="text-center space-y-1">
        <p className={['font-semibold text-base transition-colors', isDragging ? 'text-indigo-600' : 'text-gray-700'].join(' ')}>
          {isDragging ? 'Drop to upload' : 'Drag & drop your photo'}
        </p>
        <p className="text-sm text-gray-400">or click to browse — JPG, PNG, WEBP</p>
      </div>

      {/* Privacy badge */}
      <div className="flex items-center gap-1.5 text-xs text-gray-300 mt-1">
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
        Processed entirely in your browser — never uploaded
      </div>
    </div>
  );
}
