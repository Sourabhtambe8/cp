import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = usePartner();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-[80px] right-4 z-[70] flex flex-col gap-2 w-80 max-w-[calc(100vw-2rem)] pointer-events-none">
      {toasts.map((t) => {
        const icon =
          t.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
          ) : t.type === 'error' ? (
            <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
          ) : t.type === 'warning' ? (
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          ) : (
            <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
          );

        return (
          <div
            key={t.id}
            className="pointer-events-auto flex items-start gap-2.5 p-3.5 rounded-xl bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-modal animate-in fade-in"
            role="status"
          >
            {icon}
            <div className="flex-1 min-w-0">
              <div className="text-[13px] font-semibold text-[var(--color-text-main)]">{t.title}</div>
              {t.description && (
                <div className="text-[12px] text-[var(--color-text-muted)] mt-0.5">{t.description}</div>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] p-0.5 rounded"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
