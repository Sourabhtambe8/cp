import React, { useState } from 'react';
import { BookOpen, Eye, EyeOff, Key, Play, RefreshCw } from 'lucide-react';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { CopyButton } from '../../components/common/CopyButton';
import { usePartner } from '../../services/partnerStore';

const ENDPOINTS = [
  {
    id: 'create-payin',
    method: 'POST',
    path: '/v1/commerce-partner/payin/initiate',
    title: 'Initiate Pay-In Order',
    desc: 'Create an automatic or manual Pay-In checkout session for a specific portal.',
    requestBody: `{
  "portal_id": "portal-1",
  "user_id": "USR-4821",
  "amount": 2500,
  "currency": "INR",
  "payment_mode": "UPI",
  "callback_url": "https://merchant.io/webhooks/payin"
}`,
    responseBody: `{
  "success": true,
  "display_id": "LP-IN-88490",
  "checkout_url": "https://pay.lazerpay.online/p/LNK-9042A",
  "status": "PENDING",
  "expires_in_seconds": 1800
}`,
  },
  {
    id: 'create-payout',
    method: 'POST',
    path: '/v1/commerce-partner/payout/initiate',
    title: 'Initiate Pay-Out Settlement',
    desc: 'Dispatch an INR bank/UPI or USDT TRC20 payout request.',
    requestBody: `{
  "portal_id": "portal-2",
  "user_id": "USR-3319",
  "amount": 240,
  "currency": "INR",
  "payment_mode": "IMPS",
  "beneficiary": {
    "account_number": "50200044192811",
    "ifsc": "HDFC0001204"
  }
}`,
    responseBody: `{
  "success": true,
  "display_id": "LP-OUT-22940",
  "review_status": "PENDING",
  "estimated_settlement": "Instant"
}`,
  },
  {
    id: 'verify-user',
    method: 'POST',
    path: '/v1/commerce-partner/verify-user',
    title: 'Verify User Callback Contract',
    desc: 'Your server endpoint invoked by LazerPay before processing Automatic portal orders.',
    requestBody: `{
  "portal_name": "Flipcart",
  "user_id": "USR-7730",
  "amount": 1500,
  "currency": "INR"
}`,
    responseBody: `{
  "verified": true,
  "user_status": "ACTIVE",
  "allow_transaction": true
}`,
  },
  {
    id: 'resend-webhook',
    method: 'POST',
    path: '/v1/commerce-partner/webhooks/resend',
    title: 'Resend Transaction Webhook',
    desc: 'Re-trigger signed HMAC-SHA256 webhook delivery for a settled or failed callback.',
    requestBody: `{
  "display_id": "LP-IN-88422"
}`,
    responseBody: `{
  "delivered": true,
  "http_status": 200,
  "signature_header": "x-lazerpay-signature"
}`,
  },
];

export const ApiDocumentationPage: React.FC = () => {
  const { pushToast } = usePartner();
  const [showSecret, setShowSecret] = useState(false);
  const [apiKey, setApiKey] = useState('lp_live_cp_94f82a10e8b34c7a91d2');
  const [selectedId, setSelectedId] = useState(ENDPOINTS[0].id);
  const [langTab, setLangTab] = useState<'curl' | 'node' | 'python'>('curl');
  const [testOutput, setTestOutput] = useState<string | null>(null);

  const active = ENDPOINTS.find((e) => e.id === selectedId) ?? ENDPOINTS[0];

  const snippet =
    langTab === 'curl'
      ? `curl -X ${active.method} "https://api.lazerpay.online${active.path}" \\\n  -H "Authorization: Bearer ${apiKey}" \\\n  -H "Content-Type: application/json" \\\n  -d '${active.requestBody}'`
      : langTab === 'node'
      ? `const res = await fetch("https://api.lazerpay.online${active.path}", {\n  method: "${active.method}",\n  headers: {\n    "Authorization": "Bearer ${apiKey}",\n    "Content-Type": "application/json"\n  },\n  body: JSON.stringify(${active.requestBody})\n});\nconst data = await res.json();`
      : `import requests\n\nresp = requests.post(\n    "https://api.lazerpay.online${active.path}",\n    headers={"Authorization": "Bearer ${apiKey}"},\n    json=${active.requestBody.replace(/true/g, 'True')}\n)\nprint(resp.json())`;

  const handleRotate = () => {
    const next = `lp_live_cp_${Math.random().toString(36).slice(2, 14)}`;
    setApiKey(next);
    pushToast({ type: 'warning', title: 'API Key Rotated (Demo)', description: 'Update your server environment variables.' });
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#1d4ed8] text-white flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-[20px] font-bold">API Documentation</h1>
            <p className="text-[12.5px] text-[var(--color-text-muted)]">
              REST API reference, HMAC webhook verification, and interactive sandbox tester.
            </p>
          </div>
        </div>
        <Badge tone="teal">Base URL: https://api.lazerpay.online</Badge>
      </div>

      {/* Credentials Card */}
      <div className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 font-bold text-[14px]">
            <Key className="w-4 h-4 text-[#1d4ed8]" />
            <h2>Partner API Credentials</h2>
          </div>
          <Button size="xs" variant="secondary" icon={<RefreshCw className="w-3.5 h-3.5" />} onClick={handleRotate}>
            Rotate Key
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[12.5px]">
          <div className="p-3 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[11px] text-[var(--color-text-muted)]">Partner Bearer Key</div>
              <div className="font-mono font-semibold truncate mt-0.5">{apiKey}</div>
            </div>
            <CopyButton value={apiKey} label="Copy" />
          </div>

          <div className="p-3 rounded-xl bg-[var(--color-bg-surface)] border border-[var(--color-border)] flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[11px] text-[var(--color-text-muted)]">Webhook Signing Secret</div>
              <div className="font-mono font-semibold truncate mt-0.5">
                {showSecret ? 'whsec_lazerpay_demo_78c10499220e' : 'whsec_••••••••••••••••••••••••'}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowSecret((s) => !s)}
                aria-label="Toggle webhook secret visibility"
                className="p-1.5 rounded-lg hover:bg-[var(--color-hover)]"
              >
                {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
              <CopyButton value="whsec_lazerpay_demo_78c10499220e" label="Copy" />
            </div>
          </div>
        </div>
      </div>

      {/* Endpoint Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-3 flex flex-col gap-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)] px-2 py-1">
            Endpoints
          </div>
          {ENDPOINTS.map((ep) => (
            <button
              key={ep.id}
              type="button"
              onClick={() => {
                setSelectedId(ep.id);
                setTestOutput(null);
              }}
              className={`p-3 rounded-xl border text-left transition-colors ${
                ep.id === selectedId
                  ? 'bg-indigo-50/70 dark:bg-indigo-950/30 border-[#1d4ed8]/40'
                  : 'border-transparent hover:bg-[var(--color-hover)]'
              }`}
            >
              <div className="flex items-center gap-2">
                <Badge tone="info">{ep.method}</Badge>
                <span className="text-[13px] font-bold">{ep.title}</span>
              </div>
              <div className="text-[11px] font-mono text-[var(--color-text-muted)] mt-1 truncate">{ep.path}</div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8 bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-card p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--color-border)]">
            <div>
              <div className="flex items-center gap-2">
                <Badge tone="info">{active.method}</Badge>
                <code className="text-[13px] font-bold">{active.path}</code>
              </div>
              <p className="text-[12.5px] text-[var(--color-text-muted)] mt-1">{active.desc}</p>
            </div>
            <Button
              size="sm"
              variant="primary"
              icon={<Play className="w-3.5 h-3.5" />}
              onClick={() => {
                setTestOutput(active.responseBody);
                pushToast({ type: 'success', title: 'Mock Request Executed (200 OK)' });
              }}
            >
              Try Test Request
            </Button>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="inline-flex rounded-lg border border-[var(--color-border)] p-0.5 bg-[var(--color-bg-surface)] text-[11.5px] font-bold">
                {(['curl', 'node', 'python'] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setLangTab(l)}
                    className={`px-3 py-1 rounded-md uppercase ${
                      langTab === l ? 'bg-[#1d4ed8] text-white' : 'text-[var(--color-text-muted)]'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <CopyButton value={snippet} label="Copy Code" />
            </div>
            <pre className="p-4 rounded-xl bg-slate-900 text-slate-100 text-[12px] overflow-x-auto font-mono leading-relaxed">
              {snippet}
            </pre>
          </div>

          <div>
            <div className="text-[12px] font-bold mb-1.5">
              {testOutput ? 'Live Mock Response (200 OK)' : 'Example Response (200 OK)'}
            </div>
            <pre className="p-4 rounded-xl bg-emerald-950 text-emerald-200 text-[12px] overflow-x-auto font-mono leading-relaxed">
              {testOutput || active.responseBody}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
