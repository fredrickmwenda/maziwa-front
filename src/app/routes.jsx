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

export const GROUPS = ["Overview", "Dairy", "Money", "Admin"];

/**
 * Navigation registry. To add a screen: create a page under src/pages and add one entry here.
 *   group    which sidebar section it sits in        icon    emoji shown in the sidebar and phone bar
 *   pin      eligible for the phone bottom bar        badge   optional count shown on the link
 *   visible  receives the auth context ({ me, can, isFarmer, isPlatform });  label may depend on it too
 */
export const ROUTES = [
  { key: "home", group: "Overview", icon: "\u{1F3E0}", pin: true, label: ({ isPlatform }) => (isPlatform ? "Platform" : "Home"), visible: () => true, Page: HomePage },
  { key: "milk", group: "Dairy", icon: "\u{1F95B}", pin: true, label: ({ isFarmer }) => (isFarmer ? "My milk" : "Milk collection"), visible: ({ can }) => can("milk.view"), Page: MilkPage },
  { key: "routes", group: "Dairy", icon: "\u{1F69A}", pin: true, label: () => "Routes and centres", visible: ({ can }) => can("routes.view"), Page: RoutesPage },
  { key: "farmers", group: "Dairy", icon: "\u{1F465}", label: () => "Farmers", visible: ({ can, isFarmer }) => can("farmers.view") && !isFarmer, Page: FarmersPage },
  { key: "herd", group: "Dairy", icon: "\u{1F404}", label: ({ isFarmer }) => (isFarmer ? "My animals" : "Herd health"), visible: ({ can }) => can("herd.view"), Page: HerdPage },
  { key: "store", group: "Dairy", icon: "\u{1F6D2}", label: () => "Feed store", visible: ({ can }) => can("store.view"), Page: StorePage },
  { key: "alerts", group: "Dairy", icon: "\u{1F514}", pin: true, label: () => "Alerts", badge: ({ me }) => me.unread || null, visible: ({ isFarmer }) => isFarmer, Page: AlertsPage },
  { key: "rates", group: "Dairy", icon: "\u{1F4B2}", label: () => "Milk price and quality", visible: ({ can }) => can("rates.manage"), Page: RatesPage },
  { key: "payments", group: "Money", icon: "\u{1F4B0}", pin: true, label: ({ isFarmer }) => (isFarmer ? "My payments" : "Payments"), visible: ({ can }) => can("payments.view"), Page: PaymentsPage },
  { key: "advances", group: "Money", icon: "\u{1F91D}", pin: true, label: ({ isFarmer }) => (isFarmer ? "My advances" : "Advances"), badge: ({ me }) => me.pending_advances || null, visible: ({ can }) => can("advances.view"), Page: AdvancesPage },
  { key: "sales", group: "Money", icon: "\u{1F9FE}", label: () => "Milk sales", visible: ({ can }) => can("sales.view"), Page: SalesPage },
  { key: "reports", group: "Money", icon: "\u{1F4CA}", label: () => "Reports", visible: ({ can }) => can("reports.view"), Page: ReportsPage },
  { key: "expenses", group: "Money", icon: "\u{1F9EE}", label: () => "Expenses", visible: ({ can }) => can("expenses.view"), Page: ExpensesPage },
  { key: "payroll", group: "Money", icon: "\u{1F477}", label: ({ can }) => (can("payroll.view") ? "Payroll" : "My payslips"), visible: ({ isPlatform, isFarmer }) => !isPlatform && !isFarmer, Page: PayrollPage },
  { key: "team", group: "Admin", icon: "\u{1F511}", label: () => "Team and roles", visible: ({ can }) => can("team.manage"), Page: TeamPage },
  { key: "mpesa", group: "Admin", icon: "\u{1F4F1}", label: () => "M-Pesa", visible: ({ can }) => can("mpesa.manage"), Page: MpesaPage },
  { key: "audit", group: "Admin", icon: "\u{1F50D}", label: () => "Audit log", visible: ({ can }) => can("audit.view"), Page: AuditPage },
  { key: "billing", group: "Admin", icon: "\u{1F4B3}", label: () => "Billing", visible: ({ can }) => can("billing.manage"), Page: BillingPage },
  { key: "exports", group: "Admin", icon: "\u{1F4E4}", label: () => "Exports and statements", visible: ({ isPlatform }) => !isPlatform, Page: ExportsPage },
];
