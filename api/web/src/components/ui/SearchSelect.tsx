import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronDown } from 'lucide-react';

export interface SearchSelectOption {
  value: number;
  label: string;
  description?: string;
  /** Teks tambahan yang ikut dicari (mis. NIK, No. RM). */
  keywords?: string;
}

interface SearchSelectProps {
  id: string;
  options: SearchSelectOption[];
  value: number | null;
  onChange: (value: number | null) => void;
  placeholder: string;
  disabled?: boolean;
  invalid?: boolean;
  describedById?: string;
  emptyText?: string;
}

/** Combobox: pilih satu opsi sambil mengetik untuk mencari (dipakai untuk memilih pasien). */
export function SearchSelect({
  id,
  options,
  value,
  onChange,
  placeholder,
  disabled,
  invalid,
  describedById,
  emptyText = 'Tidak ada hasil',
}: SearchSelectProps) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = options.find((o) => o.value === value) ?? null;
  const q = query.trim().toLowerCase();
  const filtered = q
    ? options.filter((o) => `${o.label} ${o.description ?? ''} ${o.keywords ?? ''}`.toLowerCase().includes(q))
    : options;

  function choose(option: SearchSelectOption) {
    onChange(option.value);
    setQuery('');
    setOpen(false);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && open) {
      e.preventDefault();
      const option = filtered[active];
      if (option) choose(option);
    } else if (e.key === 'Escape') {
      setOpen(false);
      setQuery('');
    }
  }

  return (
    <div className={`combobox${open ? ' combobox--open' : ''}`}>
      <div className={`combobox__control input${invalid ? ' input--invalid' : ''}${disabled ? ' is-disabled' : ''}`}>
        <input
          ref={inputRef}
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-invalid={invalid || undefined}
          aria-describedby={describedById}
          disabled={disabled}
          autoComplete="off"
          placeholder={selected ? '' : placeholder}
          value={open ? query : selected ? `${selected.label}${selected.description ? ` — ${selected.description}` : ''}` : ''}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKeyDown}
        />
        <ChevronDown size={18} className="combobox__chevron" aria-hidden />
      </div>
      {open && !disabled && (
        <ul className="combobox__list" id={listId} role="listbox">
          {filtered.length === 0 ? (
            <li className="combobox__empty">{emptyText}</li>
          ) : (
            filtered.map((o, i) => (
              <li
                key={o.value}
                role="option"
                aria-selected={o.value === value}
                className={`combobox__option${i === active ? ' is-active' : ''}${o.value === value ? ' is-selected' : ''}`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  choose(o);
                }}
                onMouseEnter={() => setActive(i)}
              >
                <span className="combobox__option-label">{o.label}</span>
                {o.description && <span className="combobox__option-desc">{o.description}</span>}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
