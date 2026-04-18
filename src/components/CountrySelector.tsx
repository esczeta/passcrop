import type { CountryConfig } from '../config';

interface Props {
  countries: CountryConfig[];
  selected: CountryConfig;
  isCustom: boolean;
  onChange: (country: CountryConfig) => void;
  onCustomSelect: () => void;
}

export default function CountrySelector({ countries, selected, isCustom, onChange, onCustomSelect }: Props) {
  return (
    <div className="flex items-center gap-1 rounded-xl border border-gray-200 bg-white p-1 shadow-sm flex-wrap">
      {countries.map((country) => {
        const active = !isCustom && selected.id === country.id;
        return (
          <button
            key={country.id}
            onClick={() => onChange(country)}
            className={[
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150',
              active
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50',
            ].join(' ')}
          >
            <span className="text-base leading-none">{country.flag}</span>
            <span>{country.name}</span>
          </button>
        );
      })}

      {/* Custom tab */}
      <button
        onClick={onCustomSelect}
        className={[
          'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150',
          isCustom
            ? 'bg-indigo-600 text-white shadow-sm'
            : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50',
        ].join(' ')}
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        Custom
      </button>
    </div>
  );
}
