import type { SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';

// Select dengan style MediCare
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
