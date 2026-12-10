'use client';

import { forwardRef, ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  variant?: 'primary' | 'outline';
}

export const Chip = forwardRef<HTMLButtonElement, ChipProps>(
  ({ className, selected = false, variant = 'outline', children, ...props }, ref) => {
    const variants = {
      outline: {
        base: 'border-2 rounded-xl font-medium transition-all duration-200',
        selected: 'bg-primary-800 border-primary-800 text-white',
        unselected: 'bg-white border-gray-200 text-gray-700 hover:border-primary-300 hover:bg-primary-50',
      },
      primary: {
        base: 'rounded-xl font-medium transition-all duration-200',
        selected: 'bg-primary-800 text-white',
        unselected: 'bg-primary-100 text-primary-800 hover:bg-primary-200',
      },
    };

    const v = variants[variant];

    return (
      <button
        ref={ref}
        type="button"
        role={props.role || 'radio'}
        aria-checked={selected}
        className={cn(
          'px-4 py-3 text-body min-h-[52px] w-full text-left',
          v.base,
          selected ? v.selected : v.unselected,
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Chip.displayName = 'Chip';

interface ChipGroupProps {
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  variant?: 'primary' | 'outline';
  className?: string;
  required?: boolean;
  error?: string;
  label?: string;
  orientation?: 'vertical' | 'horizontal';
}

export function ChipGroup({
  name,
  value,
  onChange,
  options,
  variant = 'outline',
  className,
  required,
  error,
  label,
  orientation = 'vertical',
}: ChipGroupProps) {
  const groupId = `chip-group-${name}`;

  return (
    <fieldset className={cn('w-full', className)} role="radiogroup" aria-labelledby={`${groupId}-label`} aria-required={required} aria-invalid={!!error}>
      {label && (
        <legend id={`${groupId}-label`} className="block text-body-sm font-medium text-gray-700 mb-2">
          {label}
          {required && <span className="text-red-500 ml-1" aria-hidden="true">*</span>}
        </legend>
      )}
      <div
        className={cn(
          'grid gap-2',
          orientation === 'vertical' ? 'grid-cols-1' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
        )}
        role="group"
        aria-labelledby={`${groupId}-label`}
      >
        {options.map((option) => (
          <Chip
            key={option.value}
            role="radio"
            variant={variant}
            selected={value === option.value}
            onClick={() => onChange(option.value)}
            aria-label={option.label}
          >
            {option.label}
          </Chip>
        ))}
      </div>
      {error && <p className="mt-1.5 text-body-sm text-red-600" role="alert">{error}</p>}
      <input type="hidden" name={name} value={value} />
    </fieldset>
  );
}