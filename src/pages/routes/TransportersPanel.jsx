import { useState } from "react";
import { api } from "@/api";
import { useForm, useList } from "@/hooks";
import { clean, kes, today } from "@/utils/format";
import { Button, Message } from "@/components/ui";
import { useDialogs } from "@/context/DialogContext";

/** Transporters are paid per litre carried. Paying records a Transport expense. */
export default function TransportersPanel() {
  const dlg = useDialogs();
  const [rng, setRng] = useState({ start: today().slice(0, 8) + "01", end: today() });
  const [due, loadDue] = useList(`transporters/due/?start=${rng.start}&end=${rng.end}`);
  const [payments, loadPay] = useList("transporter-payments/");
  const [f, set, setF] = useForm(); const [m, setM] = useState();
  const add = async (e) => {
    e.preventDefault();
    try { await api("transporters/", "POST", clean(f)); e.target.reset(); setF({}); setM({ text: "Transporter saved" }); loadDue(); }
    catch (er) { setM({ err: 1, text: er.message }); }
  };
  const pay = async (t) => {
    const r = await dlg.ask({ title: `Pay ${t.name} ${kes(t.amount)}`, message: `${t.litres} L carried, ${rng.start} to ${rng.end}. This is recorded as a Transport expense.`, confirmText: "Record payment",
      fields: [{ name: "reference", label: "M-Pesa code or receipt (optional)" }] });
    if (!r) return;
    const reference = r.reference;
    try { await api(`transporters/${t.id}/pay/`, "POST", { ...rng, reference }); setM({ text: `${t.name} paid and recorded in Expenses.` }); loadDue(); loadPay(); }
    catch (er) { setM({ err: 1, text: er.message }); }
  };
  return (<>
    <h3>Add a transporter</h3>
    <form onSubmit={add}>
      <label>Name<input required onChange={set("name")} /></label>
      <label>Phone<input onChange={set("phone")} /></label>
      <label>ID number<input onChange={set("id_number")} /></label>
      <label>Vehicle registration<input onChange={set("vehicle_reg")} /></label>
      <label>Pay per litre (KES)<input type="number" step="0.01" onChange={set("rate_per_litre")} /></label>
      <Button>Save transporter</Button>
    </form>
    <Message m={m} />
    <h3>What transporters are owed</h3>
    <form>
      <label>From<input type="date" value={rng.start} onChange={(e) => setRng({ ...rng, start: e.target.value })} /></label>
      <label>To<input type="date" value={rng.end} onChange={(e) => setRng({ ...rng, end: e.target.value })} /></label>
    </form>
    <div className="table-wrap"><table>
      <thead><tr><th>Transporter</th><th>Vehicle</th><th>Trips</th><th>Litres carried</th><th>Rate / L</th><th>Amount due</th><th /></tr></thead>
      <tbody>{due.map((t) => (
        <tr key={t.id}><td>{t.name}</td><td>{t.vehicle_reg}</td><td>{t.trips}</td><td>{t.litres}</td><td>{t.rate_per_litre}</td><td><b>{kes(t.amount)}</b></td>
          <td>{t.already_paid ? <span className="tag good">paid</span> : Number(t.amount) > 0 && <Button onClick={() => pay(t)}>Record payment</Button>}</td></tr>))}</tbody>
    </table></div>
    {payments.length > 0 && (<>
      <h3>Payments made</h3>
      <div className="table-wrap"><table><thead><tr><th>Transporter</th><th>Period</th><th>Litres</th><th>Amount</th><th>Reference</th></tr></thead>
        <tbody>{payments.map((p) => <tr key={p.id}><td>{p.transporter_name}</td><td>{p.period_start} to {p.period_end}</td><td>{p.litres}</td><td>{kes(p.amount)}</td><td>{p.reference}</td></tr>)}</tbody></table></div>
    </>)}
  </>);
}
