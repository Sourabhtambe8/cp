import React from 'react';
import lazerPayLogo from '../../assets/lazerpay-logo.png';

interface LogoProps {
  variant?: 'header' | 'login';
}

export const Logo: React.FC<LogoProps> = ({ variant = 'header' }) => {
  return (
    <div className="inline-flex items-center select-none shrink-0">
      <img
        src={lazerPayLogo}
        alt="LazerPay"
        className={`w-auto object-contain block dark:brightness-110 ${
          variant === 'login' ? 'h-[34px]' : 'h-[26px] sm:h-[28px]'
        }`}
      />
    </div>
  );
};
