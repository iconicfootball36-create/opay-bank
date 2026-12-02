import React from 'react';
import { Landmark } from 'lucide-react';
import { BANKS } from '../data/banks';

export const OPayWordmark: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const dim = size === 'lg' ? 'w-9 h-9' : size === 'sm' ? 'w-5 h-5' : 'w-7 h-7';
  const textSize = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-1.5 select-none">
      <svg className={dim} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="34" cy="32" r="20" stroke="#00B876" strokeWidth="9" />
        <rect x="6" y="27" width="22" height="10" rx="3" fill="#1D1B54" />
      </svg>
      <span className={`${textSize} font-display font-extrabold tracking-tight text-[#1D1B54]`}>
        Pay
      </span>
    </div>
  );
};

export const OPayCircleMark: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <circle cx="34" cy="32" r="20" stroke="#00B876" strokeWidth="9" />
    <rect x="6" y="27" width="22" height="10" rx="3" fill="#1D1B54" />
  </svg>
);

export const BankAvatar: React.FC<{ bankId?: string; bankName?: string; size?: 'sm' | 'md' | 'lg' }> = ({
  bankId,
  bankName,
  size = 'md',
}) => {
  const bank = BANKS.find(
    (b) => b.id === bankId || (bankName && b.name.toLowerCase() === bankName.toLowerCase())
  );

  const boxSize = size === 'lg' ? 'w-11 h-11 text-xs' : size === 'sm' ? 'w-7 h-7 text-[10px]' : 'w-9 h-9 text-[11px]';

  if (bank?.id === 'opay') {
    return (
      <div className={`${boxSize} rounded-full bg-white border border-gray-100 flex items-center justify-center shrink-0 shadow-2xs`}>
        <OPayCircleMark className={size === 'lg' ? 'w-7 h-7' : size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'} />
      </div>
    );
  }

  if (bank?.id === 'palmpay') {
    return (
      <div className={`${boxSize} rounded-full bg-[#F3EFFF] flex items-center justify-center shrink-0`}>
        <svg className={size === 'lg' ? 'w-6 h-6' : 'w-5 h-5'} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M16 4L26 10V22L16 28L6 22V10L16 4Z" fill="#6E3AFF" />
          <path d="M11 16L16 11L21 16L16 21L11 16Z" fill="#FFFFFF" />
        </svg>
      </div>
    );
  }

  if (bank?.category === 'mfb') {
    return (
      <div
        className={`${boxSize} rounded-full flex items-center justify-center shrink-0`}
        style={{ backgroundColor: bank.color, color: bank.textColor }}
      >
        <Landmark className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
      </div>
    );
  }

  if (bank) {
    const label = bank.shortName.slice(0, 4).toUpperCase();
    return (
      <div
        className={`${boxSize} rounded-full flex items-center justify-center font-bold tracking-tight shrink-0 shadow-2xs`}
        style={{ backgroundColor: bank.color, color: bank.textColor }}
      >
        {label}
      </div>
    );
  }

  const fallback = (bankName || 'BK').slice(0, 2).toUpperCase();
  return (
    <div className={`${boxSize} rounded-full bg-[#E7F8F1] text-[#008C5A] flex items-center justify-center font-bold shrink-0`}>
      {fallback}
    </div>
  );
};
