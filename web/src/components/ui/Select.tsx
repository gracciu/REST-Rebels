import type { SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';

/** Select bawaan browser dengan gaya input MediCare dan ikon panah. */
export function Select({ className = '', children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className={`select ${className}`.trim()}>
      <select className="input" {...rest}>
        {children}
      </select>
      <ChevronDown size={18} className="select__icon" aria-hidden />
    </div>
  );
}
