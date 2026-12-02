import { href } from "@/app/nav";
import { kes } from "@/utils/format";
import { StatCard, StatusTag } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import GettingStarted from "./GettingStarted";

const greeting = () => { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"; };

export default function DashboardPage() {
  const { me, can, isFarmer: k } = useAuth();
  const actions = (k ? [
    { to: "milk", icon: "\u{1F95B}", title: "My milk deliveries", show: can("milk.view") },
    { to: "payments", icon: "\u{1F4B0}", title: "My payments", show: can("payments.view") },
    { to: "store", icon: "\u{1F6D2}", title: "Buy feed on credit", show: can("orders.create") },
    { to: "advances", icon: "\u{1F91D}", title: "Ask for an advance", show: can("advances.request") },
    { to: "herd", icon: "\u{1F404}", title: "My animals", show: can("herd.view") },
    { to: "exports", icon: "\u{1F4C4}", title: "Print my statement", show: true },
  ] : [
    { to: "routes", icon: "\u{1F69A}", title: "Route sheets", show: can("routes.view") },
    { to: "milk", icon: "\u{1F95B}", title: "Record milk", show: can("milk.record") },
    { to: "store", icon: "\u{1F6D2}", title: "Sell feed", show: can("pos.sell") || can("orders.create") },
    { to: "payments", icon: "\u{1F4B0}", title: "Run payments", show: can("payments.manage") },
    { to: "advances", icon: "\u{1F91D}", title: "Advance requests", show: can("advances.manage"), badge: me.pending_advances },
    { to: "reports", icon: "\u{1F4CA}", title: "Reports", show: can("reports.view") },
  ]).filter((a) => a.show);

  return (<>
    <div className="greeting">
      <h2>{greeting()}, {(me.name || "").split(" ")[0]}</h2>
      <p>{k ? `Member ${me.member_no} at ${me.org.name}` : `${me.org.name}, signed in as ${me.role_name}`}</p>
    </div>
    {!k && <GettingStarted />}
    {actions.length > 0 && (
      <nav className="quick" aria-label="Quick actions">
        {actions.map((a) => (
          <a key={a.to} className="quick-card" href={href(a.to)}>
            <span className="qi" aria-hidden="true">{a.icon}</span><span>{a.title}</span>
            {a.badge ? <span className="badge">{a.badge}</span> : null}
          </a>
        ))}
      </nav>
    )}
    <div className="stats">
      <StatCard label="Milk this month (accepted)">{Number(me.litres_month)} L</StatCard>
      <StatCard label="Price per litre">{kes(me.rate)}</StatCard>
      {k ? (<>
        <StatCard label="Feed credit owed">{kes(me.credit_balance)}</StatCard>
        {can("advances.view") && <StatCard label="Advances owed">{kes(me.advance_balance)}</StatCard>}
        <StatCard label="Unread alerts">{me.unread}</StatCard>
      </>) : (<>
        <StatCard label="Milk today">{Number(me.litres_today)} L</StatCard>
        <StatCard label="Farmers">{me.org.farmers_used} / {me.org.farmers_limit}</StatCard>
        <StatCard label="Payments to send">{me.pending_payments}</StatCard>
        {can("advances.manage") && <StatCard label="Advance requests waiting">{me.pending_advances}</StatCard>}
        {can("store.view") && <StatCard label="Products low in stock">{me.low_stock}</StatCard>}
      </>)}
    </div>
    {me.last_payment && (
      <section className="panel">
        <b>Last payment</b>: {kes(me.last_payment.net)} net for the period ending {me.last_payment.period_end}{" "}
        <StatusTag status={me.last_payment.status} />
      </section>
    )}
    {!k && <p className="hint">Farmers join with dairy code <b>{me.org.slug}</b>.</p>}
  </>);
}
