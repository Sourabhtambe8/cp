import React from 'react';

interface LogoProps {
  variant?: 'header' | 'login';
}

export const Logo: React.FC<LogoProps> = ({ variant = 'header' }) => {
  return (
    <div className="inline-flex items-center gap-2 select-none">
      <svg
        width={variant === 'login' ? 36 : 30}
        height={variant === 'login' ? 28 : 24}
        viewBox="0 0 48 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="LazerPay Logo"
      >
        {/* Stylized Navy L */}
        <path
          d="M6 6H13.5L9.5 23.5H20L18.6 30H2L6 6Z"
          fill="#0F3556"
        />
        {/* Stylized Green P / Card */}
        <path
          d="M19 6H35.5C40.2 6 43 8.8 42.1 13.4C41.2 17.8 37.5 20.5 32.5 20.5H23.5L22.2 26.5H15.8L19 6ZM25.2 15.2H31.8C34.1 15.2 35.6 14 35.9 12.4C36.2 10.9 35.1 10 32.9 10H26.3L25.2 15.2Z"
          fill="#16A34A"
        />
        {/* Accent spark */}
        <path
          d="M36 22L44 19L39 25L45 26L38 29L36 22Z"
          fill="#22C55E"
        />
        <rect x="21" y="10.5" width="9" height="5" rx="1" fill="#0F3556" opacity="0.85" />
      </svg>
      {variant === 'login' ? (
        <span className="text-[20px] font-extrabold italic tracking-tight">
          <span className="text-[#0F2B46]">LAZER</span>{' '}
          <span className="text-[#0D9488]">PAY</span>
        </span>
      ) : (
        <span className="text-[16px] font-bold tracking-tight text-[#1D4ED8] dark:text-sky-400">
          Lazer<span className="text-[#0D9488] dark:text-teal-400">Pay</span>
        </span>
      )}
    </div>
  );
};
