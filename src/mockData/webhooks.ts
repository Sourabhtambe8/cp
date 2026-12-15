import { WebhookLog } from '../types';
import { MOCK_TRANSACTIONS } from './transactions';

const TARGET_IDS = [
  'tx-401',
  'tx-402',
  'tx-403',
  'tx-404',
  'tx-405',
  'tx-406',
  'tx-407',
  'tx-410',
  'tx-411',
  'tx-304',
  'tx-413',
  'tx-415',
  'tx-418',
  'tx-420',
];

export const MOCK_WEBHOOKS: WebhookLog[] = TARGET_IDS.map((txId, idx) => {
  const tx = MOCK_TRANSACTIONS.find((t) => t.id === txId) ?? MOCK_TRANSACTIONS[idx];
  const isFailed = tx.webhookStatus === 'Failed';
  const isRetrying = tx.webhookStatus === 'Retrying';
  const isPending = tx.webhookStatus === 'Pending';

  return {
    id: `wh-${idx + 1}`,
    webhookId: `WH-${String(9001 + idx)}`,
    transactionId: tx.id,
    displayId: tx.displayId,
    type: tx.type,
    portalName: tx.portalName,
    portalDomain: tx.portalDomain,
    userId: tx.userId,
    utr: tx.utr,
    amount: tx.amount,
    currency: tx.currency,
    paymentMode: tx.paymentMode,
    category: tx.category,
    callbackUrl: `https://hooks.${tx.portalDomain}/v1/${tx.type.toLowerCase()}`,
    httpStatus: isFailed ? 504 : isRetrying ? 502 : isPending ? 0 : 200,
    attempts: isFailed ? 3 : isRetrying ? 2 : isPending ? 0 : 1,
    webhookStatus: tx.webhookStatus,
    reviewStatus: tx.reviewStatus,
    lastAttemptAt: tx.updatedAt,
    responseSnippet: isFailed
      ? '{"error":"Upstream gateway timeout (504)","retried":3}'
      : isRetrying
      ? '{"error":"502 Bad Gateway — retry scheduled"}'
      : isPending
      ? '{"status":"Queued awaiting review completion"}'
      : '{"received":true,"ok":200}',
  };
});
