import { useState } from "react";
import { api } from "@/api";
import { useForm, useList } from "@/hooks";
import { clean, kes, today } from "@/utils/format";
import { HEALTH_KINDS } from "@/constants";
import { Button, Message } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";

export default function HealthPanel() {
  const { can, isFarmer: k } = useAuth();
  const manage = can("herd.manage");
  const [events, load] = useList("health-events/");
  const [animals] = useList("animals/");
  const [due] = useList("herd/due/");
  const [held] = useList("herd/withdrawals/");
  const [f, set, setF] = useForm({ kind: "VACCINATION", date: today() });
  const [m, setM] = useState();
  const add = async (e) => {
    e.preventDefault();
    try { await api("health-events/", "POST", clean(f)); e.target.reset(); setF({ kind: "VACCINATION", date: today() }); setM({ text: "Record saved" }); load(); }
    catch (er) { setM({ err: 1, text: er.message }); }
  };
  return (<>
    {held.length > 0 && <p className="warn"><b>Milk must not be sold from:</b> {held.map((h) => `${h.tag}${k ? "" : ` (${h.farmer_name})`} until ${h.withdrawal_ends}`).join("; ")}</p>}
    {due.length > 0 && (<>
      <h3>Due soon</h3>
      <div className="table-wrap"><table><thead><tr><th>Due</th>{!k && <th>Farmer</th>}<th>Animal</th><th>What</th></tr></thead>
        <tbody>{due.map((d) => <tr key={d.event}><td>{d.next_due} {d.overdue && <span className="tag bad">overdue</span>}</td>{!k && <td>{d.farmer_name}</td>}<td>{d.tag}</td><td>{d.kind} {d.description}</td></tr>)}</tbody></table></div>
    </>)}
    {manage && (<>
      <h3>Record vaccination, treatment, breeding or calving</h3>
      <form onSubmit={add}>
        <label>Animal<select required onChange={set("animal")}><option value="">Choose</option>{animals.map((a) => <option key={a.id} value={a.id}>{a.tag} {a.name}{k ? "" : ` (${a.farmer_name})`}</option>)}</select></label>
        <label>Type<select value={f.kind} onChange={set("kind")}>{HEALTH_KINDS.map(([c, l]) => <option key={c} value={c}>{l}</option>)}</select></label>
        <label>Date<input type="date" value={f.date} onChange={set("date")} /></label>
        <label>Details<input placeholder="drug, disease, bull / semen, result" onChange={set("description")} /></label>
        <label>Vet / technician<input onChange={set("vet_name")} /></label>
        <label>Cost (KES)<input type="number" step="0.01" onChange={set("cost")} /></label>
        <label>Milk withdrawal (days)<input type="number" min="0" onChange={set("withdrawal_days")} /></label>
        <label>Next due<input type="date" onChange={set("next_due")} /></label>
        {f.kind === "CALVING" && <><label>Calf tag<input onChange={set("calf_tag")} /></label>
          <label>Calf sex<select onChange={set("calf_sex")}><option value="">-</option><option value="F">Female</option><option value="M">Male</option></select></label></>}
        {!k && can("expenses.manage") && <label className="check"><input type="checkbox" onChange={(e) => setF((x) => ({ ...x, post_expense: e.target.checked }))} /> The dairy paid the vet: add to Expenses</label>}
        <Button>Save record</Button>
      </form>
      <Message m={m} />
    </>)}
    <h3>History</h3>
    <div className="table-wrap"><table>
      <thead><tr><th>Date</th>{!k && <th>Farmer</th>}<th>Animal</th><th>Type</th><th>Details</th><th>Cost</th><th>Withdrawal ends</th><th>Next due</th></tr></thead>
      <tbody>{events.map((e) => (
        <tr key={e.id}><td>{e.date}</td>{!k && <td>{e.farmer_name}</td>}<td>{e.animal_tag}</td><td>{e.kind_label}{e.calf_tag && ` (calf ${e.calf_tag})`}</td><td>{e.description} {e.vet_name && <span className="hint">{e.vet_name}</span>}</td>
          <td>{Number(e.cost) > 0 ? kes(e.cost) : "-"}{e.expense && <span className="hint"> in expenses</span>}</td><td>{e.withdrawal_ends || "-"}</td><td>{e.next_due || "-"}</td></tr>))}</tbody>
    </table></div>
  </>);
}
