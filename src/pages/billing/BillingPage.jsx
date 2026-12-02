import { useEffect, useState } from "react";
import { api, waitTx } from "@/api";
import { day, kes } from "@/utils/format";
import { Button, Message, StatusTag } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { useDialogs } from "@/context/DialogContext";

export default function BillingPage() {
  const dlg = useDialogs();
  const { me, reload: reloadMe } = useAuth();
  const [d, setD] = useState({ plans: [], invoices: [] });
  const [m, setM] = useState();
  const load = () => api("billing/").then(setD).catch(() => {});
  useEffect(() => { load(); }, []);
  const choose = async (code) => {
    try {
      const i = await api("billing/subscribe/", "POST", { plan: code });
      setM({ text: `Invoice INV${i.id} created. Press "Pay with M-Pesa" on it below.` });
      load();
    } catch (er) { setM({ err: 1, text: er.message }); }
  };
  const pay = async (inv) => {
    const r0 = await dlg.ask({ title: `Pay ${inv.plan} plan`, message: `KES ${inv.amount} will be requested on this phone. Enter your M-Pesa PIN when it appears.`, confirmText: "Send request",
      fields: [{ name: "phone", label: "M-Pesa phone number", type: "tel", placeholder: "0712345678", required: true }] });
    if (!r0) return;
    const phone = r0.phone;
    try {
      const r = await api("billing/pay/", "POST", { invoice: inv.id, phone });
      setM({ text: r.message });
      const s = await waitTx(r.transaction);
      setM(s.status === "SUCCESS" ? { text: `Payment received (${s.receipt}). Your plan is active.` } : s.status === "FAILED" ? { err: 1, text: s.message || "Payment was not completed." } : { text: s.message });
      load(); reloadMe();
    } catch (er) { setM({ err: 1, text: er.message }); }
  };
  return (<>
    <p>Current plan: <b>{me.org.plan}</b> ({me.org.state}, until {day(me.org.ends)}). Farmers: {me.org.farmers_used} of {me.org.farmers_limit}. SMS this month: {me.org.sms_used} of {me.org.sms_quota}.</p>
    <div className="plans">{d.plans.map((p) => (
      <div className="panel" key={p.code}>
        <b>{p.name}</b>{kes(p.price)} per month
        <div className="hint">Up to {p.max_farmers} farmers. {p.sms ? `${p.sms_quota} SMS a month.` : "In-app alerts only."}</div>
        <Button style={{ marginTop: 8 }} onClick={() => choose(p.code)}>Choose {p.name}</Button>
      </div>))}</div>
    <Message m={m} />
    <h3>Invoices</h3>
    <div className="table-wrap"><table><thead><tr><th>No.</th><th>Plan</th><th>Amount</th><th>Status</th><th>Date</th><th /></tr></thead>
      <tbody>{d.invoices.map((i) => (
        <tr key={i.id}><td>INV{i.id}</td><td>{i.plan}</td><td>{kes(i.amount)}</td><td><StatusTag status={i.status} labels={{ PENDING: "Awaiting payment" }} /></td><td>{day(i.created)}</td>
          <td>{i.status !== "PAID" && <Button onClick={() => pay(i)}>Pay with M-Pesa</Button>}
            {i.status !== "PAID" && <div className="hint">or Paybill {i.paybill}, account {i.account}</div>}</td></tr>))}</tbody></table></div>
  </>);
}
