import { useRef, type InputHTMLAttributes } from 'react';
import { Calendar } from 'lucide-react';
import { displayToIso, formatDate, isValidIsoDate, maskDateInput } from '../../utils/format';

type NativeProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type' | 'min' | 'max'>;

interface DateInputProps extends NativeProps {
  /** YYYY-MM-DD bila tanggal lengkap dan valid; selain itu teks yang sedang diketik. */
  value: string;
  onChange: (value: string) => void;
  /** Tanggal pertama yang dapat dipilih di kalender (YYYY-MM-DD). */
  min?: string;
  /** Tanggal terakhir yang dapat dipilih di kalender (YYYY-MM-DD). */
  max?: string;
}

/**
 * Input tanggal dengan format tampilan DD/MM/YYYY di semua browser.
 * Kalender memakai date picker bawaan browser lewat input tersembunyi.
 */
export function DateInput({ value, onChange, min, max, disabled, className = '', ...rest }: DateInputProps) {
  const pickerRef = useRef<HTMLInputElement>(null);
  const isComplete = isValidIsoDate(value);

  function openPicker() {
    const picker = pickerRef.current;
    if (!picker) return;
    try {
      picker.showPicker();
    } catch {
      picker.focus();
    }
  }

  return (
    <div className="date-input">
      <input
        {...rest}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        maxLength={10}
        placeholder="dd/mm/yyyy"
        disabled={disabled}
        className={`input ${className}`.trim()}
        value={isComplete ? formatDate(value) : value}
        onChange={(e) => {
          const masked = maskDateInput(e.target.value);
          onChange(displayToIso(masked) ?? masked);
        }}
      />
      <button type="button" className="date-input__button" aria-label="Buka kalender" disabled={disabled} onClick={openPicker}>
        <Calendar size={18} aria-hidden />
      </button>
      <input
        ref={pickerRef}
        type="date"
        className="date-input__native"
        tabIndex={-1}
        aria-hidden
        disabled={disabled}
        min={min}
        max={max}
        value={isComplete ? value : ''}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
