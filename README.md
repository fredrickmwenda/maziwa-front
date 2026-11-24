# Maziwa Cloud: frontend (React + Vite)

```bash
npm install
npm run dev        # http://localhost:5173, proxies /api to Django on :8000
npm run build
```

## Structure
```
src/
  main.jsx, App.jsx       entry point; App decides login / change password / choose dairy / app
  api/                    client.js (api, download, waitTx) and session.js (token + chosen dairy)
  context/                AuthContext: signed-in user, active dairy, can(permission), logout, reload
  hooks/                  useList (load a list endpoint), useForm (form state)
  utils/ constants/       format helpers (kes, day, today); feed types, expense categories
  components/
    ui/                   design-system pieces with no business logic: Button, Card, StatCard, Banner, Message
    layout/               AppLayout, Header, TabNav, SubscriptionBanner
    common/               reusable business widgets used by several pages (ExportButtons)
  app/routes.jsx          the navigation registry: one entry per screen, with its visibility rule
  pages/<feature>/        one folder per feature; a page owns its own sub-components
    auth, home, dashboard, farmers, milk (quality tiers), store (products, purchase orders, stock take,
    cash sales, stock history), routes (route sheets, routes, centres, transporters), payments, advances, herd, sales, reports, alerts, expenses, payroll,
    team, billing, mpesa, audit, exports, platform
  styles/                 base.css (elements), layout.css (frame), ui.css (primitives)
```
Imports use the `@/` alias for `src/` (see `vite.config.js` and `jsconfig.json`).

## Rules that keep it decoupled
- **Pages never import other pages' internals.** Shared pieces move up to `components/common` or `components/ui`.
- **Pages get identity and permissions from `useAuth()`**, never through props passed down from a parent.
- **Only `api/` talks to the network.** Pages call `api("farmers/")`, `download(...)`, `waitTx(...)`.
- **`components/ui` knows nothing about the domain** (no API calls, no permissions).
- **Visibility is decided in one place** (`app/routes.jsx`). The server still checks every permission.

## Add a screen
1. Create `src/pages/reports/ReportsPage.jsx` (default export a component; use `useAuth`, `useList`, `api`).
2. Add one entry to `ROUTES` in `src/app/routes.jsx`:
   `{ key: "reports", label: () => "Reports", visible: ({ can }) => can("reports.view"), Page: ReportsPage }`
