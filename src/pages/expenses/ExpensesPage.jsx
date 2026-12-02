import { useEffect, useState } from "react";
import { api } from "@/api";
import { useForm, useList } from "@/hooks";
import { kes, today } from "@/utils/format";
import { EXPENSE_CATS } from "@/constants";
import { Button, Message, StatCard } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { useDialogs } from "@/context/DialogContext";

export default function ExpensesPage() {
  const dlg = useDialogs();
  const { can } = useAuth();
  const manage = can("expenses.manage");
  const [rng, setRng] = useState({});
  const qs = new URLSearchParams(Object.entries(rng).filter(([, v]) => v)).toString();
  const [rows, load] = useList(`expenses/?${qs}`);
  const [sum, setSum] = useState(null);
  const [f, set, setF] = useForm({ category: "OTHER", date: today() }); const [m, setM] = useState();
  useEffect(() => { api(`expenses/summary/?${qs}`).then(setSum).catch(() => {}); }, [qs, rows]);
  const add = async (e) => {
    e.preventDefault();
    try { await api("expenses/", "POST", f); e.target.reset(); setF({ category: "OTHER", date: today() }); setM({ text: "Expense saved" }); load(); }
    catch (er) { setM({ err: 1, text: er.message }); }
  };
  const del = async (id) => {
    if (!(await dlg.confirm({ title: "Delete this expense?", message: "It will be removed from your records and reports.", confirmText: "Delete", danger: true }))) return;
    try { await api(`expenses/${id}/`, "DELETE"); load(); } catch (er) { setM({ err: 1, text: er.message }); }
  };
  return (<>
    {manage && (<>
      <h3>Record expense</h3>
      <form onSubmit={add}>
        <label>Category<select value={f.category} onChange={set("category")}>{EXPENSE_CATS.map(([c, l]) => <option key={c} value={c}>{l}</option>)}</select></label>
        <label>Description<input required onChange={set("description")} /></label>
        <label>Amount (KES)<input required type="number" step="0.01" onChange={set("amount")} /></label>
        <label>Date<input type="date" value={f.date} onChange={set("date")} /></label>
        <label>Paid to<input onChange={set("paid_to")} /></label>
        <label>Reference<input onChange={set("reference")} /></label>
        <Button>Save expense</Button>
      </form>
      <Message m={m} />
    </>)}
    <form>
      <label>From<input type="date" onChange={(e) => setRng({ ...rng, start: e.target.value })} /></label>
      <label>To<input type="date" onChange={(e) => setRng({ ...rng, end: e.target.value })} /></label>
      <label>Category<select onChange={(e) => setRng({ ...rng, category: e.target.value })}><option value="">All</option>{EXPENSE_CATS.map(([c, l]) => <option key={c} value={c}>{l}</option>)}</select></label>
    </form>
    {sum && (
      <div className="stats">
        <StatCard label="Total expenses">{kes(sum.total)}</StatCard>
        {sum.by_category.map((c) => <StatCard key={c.category} label={c.label}>{kes(c.total)}</StatCard>)}
      </div>)}
    <div className="table-wrap"><table>
      <thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Paid to</th><th>Amount</th>{manage && <th />}</tr></thead>
      <tbody>{rows.map((x) => (
        <tr key={x.id}><td>{x.date}</td><td>{x.category_label}</td><td>{x.description}</td><td>{x.paid_to}</td><td>{kes(x.amount)}</td>
          {manage && <td>{!x.payroll && <Button variant="alt" onClick={() => del(x.id)}>Delete</Button>}</td>}</tr>))}</tbody>
    </table></div>
  </>);
}
