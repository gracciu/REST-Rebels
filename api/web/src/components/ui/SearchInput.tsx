import { Search, X } from 'lucide-react';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
  className?: string;
}

/** Kolom pencarian dengan ikon kaca pembesar dan tombol hapus. */
export function SearchInput({ value, onChange, placeholder, label, className = '' }: SearchInputProps) {
  return (
    <div className={`search-input ${className}`.trim()}>
      <Search size={18} aria-hidden className="search-input__icon" />
      <input
        type="search"
        value={value}
        placeholder={placeholder}
        aria-label={label}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button type="button" className="search-input__clear" aria-label="Hapus pencarian" onClick={() => onChange('')}>
          <X size={16} aria-hidden />
        </button>
      )}
    </div>
  );
}
