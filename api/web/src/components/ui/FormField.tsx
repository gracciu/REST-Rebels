import type { ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  /** Teks kecil di samping label, mis. "Opsional". */
  labelHint?: string;
  hint?: string;
  error?: string;
  className?: string;
  children: ReactNode;
}

/** Pembungkus input: label (+ tanda * wajib), input, pesan galat, dan petunjuk. */
export function FormField({ id, label, required, labelHint, hint, error, className = '', children }: FormFieldProps) {
  return (
    <div className={`field${error ? ' field--error' : ''} ${className}`.trim()}>
      <label className="field__label" htmlFor={id}>
        {label}
        {required && <span className="field__required" aria-hidden> *</span>}
        {labelHint && <span className="field__label-hint">{labelHint}</span>}
      </label>
      {children}
      {error ? (
        <p className="field__error" id={`${id}-error`} role="alert">
          <CircleAlert size={14} aria-hidden />
          {error}
        </p>
      ) : (
        hint && (
          <p className="field__hint" id={`${id}-hint`}>
            {hint}
          </p>
        )
      )}
    </div>
  );
}
