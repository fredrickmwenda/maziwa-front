import { useState } from "react";
import { api } from "@/api";
import { useForm, useList } from "@/hooks";
import { clean, kes, today } from "@/utils/format";
import { Button, Message, StatCard, StatusTag } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { useDialogs } from "@/context/DialogContext";

const STATUS = { PAID: "Paid", PART: "Part paid", UNPAID: "Unpaid" };

export default function SalesPage() {
  const dlg = useDialogs();
  const { can } = useAuth();
  const manage = can("sales.manage");
  const [sales, load] = useList("sales/");
  const [buyers, loadB] = useList("buyers/");
  const [f, set, setF] = useForm({ date: today() });
  const [b, setBuyer, setB] = useForm();
  const [m, setM] = useState();
  const run = async (fn) => { try { await fn(); } catch (er) { setM({ err: 1, text: er.message }); } };
  const addBuyer = (e) => { e.preventDefault(); run(async () => { await api("buyers/", "POST", b); e.target.reset(); setB({}); loadB(); }); };
  const addSale = (e) => { e.preventDefault(); run(async () => { await api("sales/", "POST", clean(f)); e.target.reset(); setF({ date: today() }); setM({ text: "Sale recorded" }); load(); }); };
  const receive = async (s) => {
    const r = await dlg.ask({ title: "Record payment from buyer", message: `${s.buyer_name}: balance ${kes(s.balance)}`, confirmText: "Save payment",
      fields: [{ name: "amount", label: "Amount received (KES)", type: "number", step: "0.01", defaultValue: s.balance, required: true },
        { name: "reference", label: "Reference (optional)" }] });
    if (r) run(async () => { await api(`sales/${s.id}/receive/`, "POST", r); load(); });
  };
  const total = sales.reduce((t, s) => t + Number(s.total), 0), owed = sales.reduce((t, s) => t + Number(s.balance), 0);
  return (<>
    <div className="stats">
      <StatCard label="Sales listed">{kes(total)}</StatCard>
      <StatCard label="Still owed by buyers">{kes(owed)}</StatCard>
    </div>
    {manage && (<>
      <h3>Buyers (Brookside, New KCC, hotels...)</h3>
      <form onSubmit={addBuyer}>
        <label>Name<input required onChange={setBuyer("name")} /></label>
        <label>Phone<input onChange={setBuyer("phone")} /></label>
        <Button>Add buyer</Button>
      </form>
      <h3>Record a milk sale</h3>
      <form onSubmit={addSale}>
        <label>Buyer<select required onChange={set("buyer")}><option value="">Choose</option>{buyers.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
        <label>Date<input type="date" value={f.date} onChange={set("date")} /></label>
        <label>Litres<input required type="number" step="0.01" onChange={set("litres")} /></label>
        <label>Price per litre (KES)<input required type="number" step="0.01" onChange={set("price_per_litre")} /></label>
        <label>Delivery note / invoice<input onChange={set("reference")} /></label>
        <Button>Save sale</Button>
      </form>
    </>)}
    <Message m={m} />
    <div className="table-wrap"><table>
      <thead><tr><th>Date</th><th>Buyer</th><th>Litres</th><th>Price/L</th><th>Total</th><th>Received</th><th>Balance</th><th>Status</th><th /></tr></thead>
      <tbody>{sales.map((s) => (
        <tr key={s.id}><td>{s.date}</td><td>{s.buyer_name}<div className="hint">{s.reference}</div></td><td>{s.litres}</td><td>{s.price_per_litre}</td>
          <td>{kes(s.total)}</td><td>{kes(s.amount_received)}</td><td>{kes(s.balance)}</td><td><StatusTag status={s.status} labels={STATUS} /></td>
          <td>{manage && s.status !== "PAID" && <Button variant="alt" onClick={() => receive(s)}>Record payment</Button>}</td></tr>))}</tbody>
    </table></div>
  </>);
}
