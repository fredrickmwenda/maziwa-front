import AdvancesPage from "@/pages/advances/AdvancesPage";
import AlertsPage from "@/pages/alerts/AlertsPage";
import AuditPage from "@/pages/audit/AuditPage";
import BillingPage from "@/pages/billing/BillingPage";
import ExpensesPage from "@/pages/expenses/ExpensesPage";
import ExportsPage from "@/pages/exports/ExportsPage";
import FarmersPage from "@/pages/farmers/FarmersPage";
import HerdPage from "@/pages/herd/HerdPage";
import HomePage from "@/pages/home/HomePage";
import MilkPage from "@/pages/milk/MilkPage";
import RatesPage from "@/pages/milk/RatesPage";
import MpesaPage from "@/pages/mpesa/MpesaPage";
import PaymentsPage from "@/pages/payments/PaymentsPage";
import PayrollPage from "@/pages/payroll/PayrollPage";
import ReportsPage from "@/pages/reports/ReportsPage";
import RoutesPage from "@/pages/routes/RoutesPage";
import SalesPage from "@/pages/sales/SalesPage";
import StorePage from "@/pages/store/StorePage";
import TeamPage from "@/pages/team/TeamPage";

/**
 * Navigation registry. To add a screen: create a page under src/pages and add one entry here.
 * `visible` receives the auth context ({ me, can, isFarmer, isPlatform }); `label` may depend on it too.
 */
export const ROUTES = [
  { key: "home", label: ({ isPlatform }) => (isPlatform ? "Platform" : "Home"), visible: () => true, Page: HomePage },
  { key: "farmers", label: () => "Farmers", visible: ({ can, isFarmer }) => can("farmers.view") && !isFarmer, Page: FarmersPage },
  { key: "milk", label: ({ isFarmer }) => (isFarmer ? "My milk" : "Milk collection"), visible: ({ can }) => can("milk.view"), Page: MilkPage },
  { key: "routes", label: () => "Routes and centres", visible: ({ can }) => can("routes.view"), Page: RoutesPage },
  { key: "store", label: () => "Feed store", visible: ({ can }) => can("store.view"), Page: StorePage },
  { key: "payments", label: ({ isFarmer }) => (isFarmer ? "My payments" : "Payments"), visible: ({ can }) => can("payments.view"), Page: PaymentsPage },
  { key: "advances", label: ({ isFarmer }) => (isFarmer ? "My advances" : "Advances"), visible: ({ can }) => can("advances.view"), Page: AdvancesPage },
  { key: "herd", label: ({ isFarmer }) => (isFarmer ? "My animals" : "Herd health"), visible: ({ can }) => can("herd.view"), Page: HerdPage },
  { key: "alerts", label: ({ me }) => `Alerts${me.unread ? ` (${me.unread})` : ""}`, visible: ({ isFarmer }) => isFarmer, Page: AlertsPage },
  { key: "rates", label: () => "Milk price", visible: ({ can }) => can("rates.manage"), Page: RatesPage },
  { key: "sales", label: () => "Milk sales", visible: ({ can }) => can("sales.view"), Page: SalesPage },
  { key: "reports", label: () => "Reports", visible: ({ can }) => can("reports.view"), Page: ReportsPage },
  { key: "expenses", label: () => "Expenses", visible: ({ can }) => can("expenses.view"), Page: ExpensesPage },
  { key: "payroll", label: ({ can }) => (can("payroll.view") ? "Payroll" : "My payslips"), visible: ({ isPlatform, isFarmer }) => !isPlatform && !isFarmer, Page: PayrollPage },
  { key: "team", label: () => "Team and roles", visible: ({ can }) => can("team.manage"), Page: TeamPage },
  { key: "mpesa", label: () => "M-Pesa", visible: ({ can }) => can("mpesa.manage"), Page: MpesaPage },
  { key: "audit", label: () => "Audit log", visible: ({ can }) => can("audit.view"), Page: AuditPage },
  { key: "billing", label: () => "Billing", visible: ({ can }) => can("billing.manage"), Page: BillingPage },
  { key: "exports", label: () => "Exports", visible: ({ isPlatform }) => !isPlatform, Page: ExportsPage },
];
