import React from 'react';
import { Clock, Globe, LogOut, RotateCcw } from 'lucide-react';
import { usePartner } from '../../services/partnerStore';
import { formatDurationHms } from '../../utils/formatters';

interface TimezoneCardDef {
  id: string;
  label: string;
  offsetLabel: string;
  iana: string;
}

const TIMEZONES: TimezoneCardDef[] = [
  { id: 'System', label: 'System', offsetLabel: 'UTC+5:30', iana: 'Asia/Kolkata' },
  { id: 'India (IST)', label: 'India (IST)', offsetLabel: 'UTC+5:30', iana: 'Asia/Kolkata' },
  { id: 'Bangladesh', label: 'Bangladesh', offsetLabel: 'UTC+6', iana: 'Asia/Dhaka' },
  { id: 'Dubai (UAE)', label: 'Dubai (UAE)', offsetLabel: 'UTC+4', iana: 'Asia/Dubai' },
  { id: 'Pakistan', label: 'Pakistan', offsetLabel: 'UTC+5', iana: 'Asia/Karachi' },
  { id: 'UTC', label: 'UTC', offsetLabel: 'UTC+0', iana: 'UTC' },
  { id: 'London (UK)', label: 'London (UK)', offsetLabel: 'UTC+0', iana: 'Europe/London' },
  { id: 'New York (USA)', label: 'New York (USA)', offsetLabel: 'UTC-5', iana: 'America/New_York' },
  { id: 'Singapore', label: 'Singapore', offsetLabel: 'UTC+8', iana: 'Asia/Singapore' },
];

interface TimezoneHubPopoverProps {
  onClose: () => void;
  onRequestLogout: () => void;
}

export const TimezoneHubPopover: React.FC<TimezoneHubPopoverProps> = ({ onClose, onRequestLogout }) => {
  const {
    activeRole,
    headPayinOnline,
    activeTimezone,
    setActiveTimezone,
    timeFormat,
    setTimeFormat,
    workSeconds,
    pushToast,
  } = usePartner();
  const blocked = activeRole === 'head' && headPayinOnline;

  const formatZoneTime = (iana: string) => {
    try {
      const now = new Date();
      const time = now.toLocaleTimeString('en-US', {
        timeZone: iana,
        hour: '2-digit',
        minute: '2-digit',
        hour12: timeFormat === '12H',
      });
      const hour24 = Number(
        now.toLocaleTimeString('en-US', { timeZone: iana, hour: '2-digit', hour12: false })
      );
      const isNight = hour24 >= 18 || hour24 < 6;
      return { time, period: isNight ? 'Night' : 'Day' };
    } catch {
      return { time: '12:00', period: 'Day' };
    }
  };

  return (
    <div className="w-[380px] max-w-[calc(100vw-2rem)] rounded-2xl bg-[var(--color-bg-card)] border border-[var(--color-border)] shadow-modal p-4 z-50">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--color-border)]">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#1d4ed8]" />
          <span className="text-[13.5px] font-bold text-[var(--color-text-main)]">Work Time Tracker</span>
        </div>
        <div className="inline-flex rounded-lg border border-[var(--color-border)] p-0.5 bg-[var(--color-bg-surface)]">
          {(['12H', '24H'] as const).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => setTimeFormat(fmt)}
              className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition-colors ${
                timeFormat === fmt
                  ? 'bg-[#1d4ed8] text-white'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
              }`}
            >
              {fmt}
            </button>
          ))}
        </div>
      </div>

      {/* Live session box */}
      <div className="mt-3 p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-emerald-700 dark:text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Live Session
          </span>
          <span className="text-[11px] text-[var(--color-text-muted)]">Active Time</span>
        </div>
        <div className="text-[22px] font-extrabold text-[var(--color-text-main)] tabular-nums mt-1">
          {formatDurationHms(workSeconds)}
        </div>
        <div className="text-[11px] text-[var(--color-text-muted)] mt-0.5">
          Clock In Timestamp: 7 Dec 2026, 17:21:14
        </div>
        <button
          type="button"
          disabled={blocked}
          onClick={() => {
            onClose();
            onRequestLogout();
          }}
          className={`mt-2.5 w-full h-8 rounded-lg text-white text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
            blocked ? 'bg-rose-400 cursor-not-allowed opacity-75' : 'bg-rose-600 hover:bg-rose-700'
          }`}
        >
          <LogOut className="w-3.5 h-3.5" />
          Clock Out &amp; Logout
        </button>
        {blocked && (
          <div className="text-[11px] font-semibold text-rose-700 mt-1.5 text-center">
            A payin is pending. Logout is not allowed right now.
          </div>
        )}
      </div>

      {/* Global Timezone Cards */}
      <div className="mt-3">
        <div className="flex items-center justify-between mb-2">
          <span className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[var(--color-text-main)]">
            <Globe className="w-3.5 h-3.5 text-[#1d4ed8]" />
            Global Timezone Hub
          </span>
          <button
            type="button"
            onClick={() => {
              setActiveTimezone('System');
              pushToast({ type: 'info', title: 'Timezone Reset', description: 'Switched back to System Default.' });
            }}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1d4ed8] hover:underline"
          >
            <RotateCcw className="w-3 h-3" />
            Reset System Default
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {TIMEZONES.map((tz) => {
            const { time, period } = formatZoneTime(tz.iana);
            const active = activeTimezone === tz.id;
            return (
              <button
                key={tz.id}
                type="button"
                onClick={() => {
                  setActiveTimezone(tz.id);
                  pushToast({ type: 'info', title: 'Timezone Switched', description: `${tz.label} (${tz.offsetLabel})` });
                }}
                className={`p-2 rounded-lg border text-left transition-colors ${
                  active
                    ? 'bg-indigo-50 dark:bg-indigo-950/50 border-[#1d4ed8] text-[#1d4ed8] dark:text-indigo-300'
                    : 'bg-[var(--color-bg-surface)] border-[var(--color-border)] hover:bg-[var(--color-hover)]'
                }`}
              >
                <div className="text-[10.5px] font-bold truncate text-[var(--color-text-main)]">{tz.label}</div>
                <div className="text-[10px] text-[var(--color-text-muted)]">{tz.offsetLabel}</div>
                <div className="text-[11px] font-bold tabular-nums mt-0.5 text-[var(--color-text-main)]">
                  {time} <span className="font-normal text-[10px] text-[var(--color-text-muted)]">{period}</span>
                </div>
              </button>
            );
          })}
        </div>
        <p className="text-[10.5px] text-[var(--color-text-muted)] mt-2 text-center">
          Click any card to switch active timezone display
        </p>
      </div>
    </div>
  );
};
