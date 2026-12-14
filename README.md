# LazerPay Commerce Partner Portal (Local Recreation)

A full React + TypeScript + Vite + Tailwind CSS recreation of the LazerPay Commerce Partner web application (`https://lazerpay.online/commerce-partner/commerce-dashboard`), built with reusable design tokens, responsive layouts, and realistic local state/mock workflows.

## Tech Stack

- **React 18** + **TypeScript**
- **Vite 6**
- **Tailwind CSS 3** + CSS custom property design tokens (`src/styles/tokens.css`)
- **React Router DOM 6**
- **Lucide React** icons

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Application Routes

### Public / Auth
- `/login` — Partner Sign-In card, Tutorial walkthrough preview, and Exclusive Offers carousel
- `/forgot-password` — Partner password recovery flow

### Authenticated Commerce Partner Portal
- `/commerce-partner/commerce-dashboard` — **Live Status** (Grid view & List views for Pending Pay-Ins, Pending Payouts, Action Required; inline `Link Transaction` configuration panel; `Self Kiosk` Pay-In & Pay-Out creation workflows; Auto-Refresh & Sort/Filter controls)
- `/commerce-partner/thread` — **Thread Management** (KPI cards, Type/Status/Portal filters, search, CSV export, thread resolution)
- `/commerce-partner/resend-webhook` — **Transactions / Resend-webhook** (Payin/Payout ledger, KPI cards, advanced filters, live webhook resend)
- `/commerce-partner/portal/add` — **Add New Portal** (Manual vs. Automatic mode, IP whitelist, callback URLs, HSM security)
- `/commerce-partner/portal/manage` — **Portal Management** (Search, status filtering, portal configuration & pause/activate)
- `/commerce-partner/chat` — **Chat System** (3-pane thread list, live messaging with `@mentions`, attachments, Branch/Head toggle, Info drawer)
- `/commerce-partner/reports/fund` — **Manual Fund Management** (`Payin Funds` / `Payout Funds` tabs, multi-status & category filters, Approve/Hold/Reject)
- `/commerce-partner/reports/portal-report` — **Balance Report** (Custom/Month/Year date presets, sortable ledger, CSV/JSON export, `Show Inventory Report` modal)
- `/commerce-partner/view-profile-compart` — **Profile Overview** (Partner details, settlement accounts, 2FA, theme & demo reset)
- `/commerce-partner/currency-allotment` — **Currency Management** (INR, USDT, AED, BDT allotments, payment modes, fee & limit editor)
- `/commerce-partner/link-generator` — **Link Generator** (Transaction link builder, generated links table, copy & QR modal, revoke)
- `/commerce-partner/api-documentation` — **API Documentation** (Credentials, cURL/Node/Python snippets, interactive mock tester)
- `/commerce-partner/limit-logs` — **Balance Request** (Top-up, exposure increase & settlement requests, CSV export)

## Notes on Reference Coverage

- The Login page, Application Shell (Top Header, 5 balance pills, Notifications drawer, Work Time & Global Timezone Hub, Profile menu, Collapsible Sidebar, Pending Threads widget), Live Status Dashboard, Thread Management, Resend-webhook, Add/Manage Portal, Chat System, Funds Report, and Balance Report were modeled directly from the live reference portal inspection.
- After a server restart expired the reference session, the 5 Settings subpages (`Profile Overview`, `Currency Management`, `Link Generator`, `API Documentation`, `Balance Request`) and `Self Kiosk` sub-steps were implemented using the exact LazerPay design system and Commerce Partner domain structure.
- All financial transactions and actions run strictly against local mock state in `src/services/partnerStore.tsx`.
