import React from 'react';

type ButtonVariant = 'primary' | 'teal' | 'secondary' | 'success' | 'danger' | 'ghost';
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#1d4ed8] hover:bg-[#1e40af] text-white border border-transparent shadow-sm',
  teal:
    'bg-[#0d9488] hover:bg-[#0f766e] text-white border border-transparent shadow-sm',
  secondary:
    'bg-[var(--color-bg-card)] hover:bg-[var(--color-hover)] text-[var(--color-text-main)] border border-[var(--color-border)]',
  success:
    'bg-emerald-600 hover:bg-emerald-700 text-white border border-transparent shadow-sm',
  danger:
    'bg-rose-600 hover:bg-rose-700 text-white border border-transparent shadow-sm',
  ghost:
    'bg-transparent hover:bg-[var(--color-hover)] text-[var(--color-text-body)] border border-transparent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: 'h-7 px-2.5 text-[11.5px] rounded-md gap-1',
  sm: 'h-8 px-3 text-[12px] rounded-lg gap-1.5',
  md: 'h-9 px-4 text-[13px] rounded-lg gap-2',
  lg: 'h-11 px-5 text-[14px] rounded-lg gap-2',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon,
  children,
  className = '',
  ...rest
}) => {
  return (
    <button
      {...rest}
      className={`inline-flex items-center justify-center font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
    >
      {icon}
      {children}
    </button>
  );
};
