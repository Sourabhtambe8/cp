import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';

interface CopyButtonProps {
  value: string;
  label?: string;
  className?: string;
}

export const CopyButton: React.FC<CopyButtonProps> = ({ value, label, className = '' }) => {
  const [copied, setCopied] = useState(false);
  const { pushToast } = usePartner();

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      pushToast({ type: 'success', title: 'Copied to clipboard', description: value.length > 42 ? `${value.slice(0, 42)}…` : value });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      pushToast({ type: 'error', title: 'Copy failed' });
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={`Copy ${label || value}`}
      className={`inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--color-text-muted)] hover:text-[#1d4ed8] transition-colors ${className}`}
    >
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
      {label && <span>{copied ? 'Copied' : label}</span>}
    </button>
  );
};
