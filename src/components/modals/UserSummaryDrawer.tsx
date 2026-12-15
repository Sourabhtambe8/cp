import React, { useMemo } from 'react';
import { ShieldCheck, User } from 'lucide-react';
import { Drawer } from '../common/Drawer';
import { Badge, statusTone } from '../common/Badge';
import { usePartner } from '../../services/partnerStore';
import { formatCompactCurrency, formatDateTime } from '../../utils/formatters';

interface UserSummaryDrawerProps {
  userId: string | null;
  onClose: () => void;
}

export const UserSummaryDrawer: React.FC<UserSummaryDrawerProps> = ({ userId, onClose }) => {
  const { transactions, users } = usePartner();

  const userProfile = useMemo(
    () => (userId ? users.find((u) => u.userId === userId) ?? null : null),
    [userId, users]
  );

  const userTxs = useMemo(
    () => (userId ? transactions.filter((t) => t.userId === userId) : []),
    [transactions, userId]
  );

  const totalPayin =
    userProfile?.totalPayins ??
    userTxs.filter((t) => t.type === 'PAYIN').reduce((acc, t) => acc + t.convertedAmount, 0);
  const totalPayout =
    userProfile?.totalPayouts ??
    userTxs.filter((t) => t.type === 'PAYOUT').reduce((acc, t) => acc + t.convertedAmount, 0);

  return (
    <Drawer
      open={!!userId}
      onClose={onClose}
      title={userProfile ? `${userProfile.fullName} (${userId})` : userId ? `User ${userId}` : 'User Details'}
      subtitle="Partner customer activity & verification summary"
    >
      {userId && (
        <div className="p-4 flex flex-col gap-4">
          <div className="p-4 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-indigo-100 text-[#1d4ed8] flex items-center justify-center shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[14px] font-bold">{userProfile?.fullName || userId}</span>
                <Badge tone={statusTone(userProfile?.kycStatus || 'Verified')}>
                  <ShieldCheck className="w-3 h-3" /> {userProfile?.kycStatus || 'Verified'}
                </Badge>
              </div>
              <div className="text-[11.5px] text-[var(--color-text-muted)] mt-0.5">
                {userProfile?.userType ?? 'Existing User'} · {userProfile?.portalName ?? userTxs[0]?.portalName ?? 'Alpha Payments'}
              </div>
              {userProfile && (
                <div className="text-[11px] text-[var(--color-text-muted)] mt-1">
                  {userProfile.email} · {userProfile.city} · Risk: <strong>{userProfile.riskScore}</strong>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl border border-[var(--color-border)]">
              <div className="text-[11px] text-[var(--color-text-muted)]">Total Pay-Ins</div>
              <div className="text-[16px] font-extrabold text-emerald-600 tabular-nums mt-0.5">
                ₹{totalPayin.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="p-3 rounded-xl border border-[var(--color-border)]">
              <div className="text-[11px] text-[var(--color-text-muted)]">Total Pay-Outs</div>
              <div className="text-[16px] font-extrabold text-rose-600 tabular-nums mt-0.5">
                ₹{totalPayout.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-[12px] font-bold uppercase tracking-wider text-[var(--color-text-muted)] mb-2">
              Transaction History ({userTxs.length})
            </h3>
            <div className="flex flex-col gap-2">
              {userTxs.map((tx) => (
                <div
                  key={tx.id}
                  className="p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-card)] flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[12.5px] font-bold">{tx.displayId}</span>
                    <Badge tone={statusTone(tx.reviewStatus)}>{tx.reviewStatus}</Badge>
                  </div>
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-[var(--color-text-muted)]">
                      {tx.portalName} · {tx.paymentMode}
                    </span>
                    <span className="font-bold tabular-nums">
                      {formatCompactCurrency(tx.amount, tx.currency)}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--color-text-muted)]">
                    UTR: {tx.utr} · {formatDateTime(tx.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </Drawer>
  );
};
