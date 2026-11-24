import { kes } from "@/utils/format";
import { StatCard } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";

export default function DashboardPage() {
  const { me, can } = useAuth();
  const k = me.kind === "FARMER";
  return (<>
    <p className="hint">Your role here: <b>{me.role_name}</b></p>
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
    {!k && <p className="hint">Farmers join with dairy code <b>{me.org.slug}</b>.</p>}
    {me.last_payment && <p>Last payment: {kes(me.last_payment.net)} net ({me.last_payment.status.toLowerCase()}), period ending {me.last_payment.period_end}.</p>}
  </>);
}
