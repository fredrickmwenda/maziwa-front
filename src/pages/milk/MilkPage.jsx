import { useEffect, useState } from "react";
import { api } from "@/api";
import { useForm, useList } from "@/hooks";
import { clean, today } from "@/utils/format";
import { REJECT_REASONS } from "@/constants";
import { Button, Message } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";

export default function MilkPage() {
  const { can, isFarmer: k } = useAuth();
  const [rows, load] = useList("collections/");
  const [farmers] = useList(can("milk.record") ? "farmers/" : null);
  const [f, set, setF] = useForm({ date: today(), session: "AM" });
  const [m, setM] = useState();
  const [held, setHeld] = useState([]);
  const failed = f.alcohol_passed === false;

  useEffect(() => {   // animals still under a medicine withdrawal period: their milk must not be accepted
    if (!f.farmer || !can("herd.view")) { setHeld([]); return; }
    api(`herd/withdrawals/?farmer=${f.farmer}&date=${f.date}`).then(setHeld).catch(() => setHeld([]));
  }, [f.farmer, f.date]);

  const add = async (e) => {
    e.preventDefault();
    try { await api("collections/", "POST", clean(f)); setM({ text: "Milk recorded and farmer notified" }); load(); }
    catch (er) { setM({ err: 1, text: er.message }); }
  };
  return (<>
    {can("milk.record") && (<>
      <h3>Record milk delivery</h3>
      <form onSubmit={add}>
        <label>Farmer<select required onChange={set("farmer")}><option value="">Choose</option>
          {farmers.map((x) => <option key={x.id} value={x.id}>{x.member_no} {x.full_name}</option>)}</select></label>
        <label>Date<input type="date" value={f.date} onChange={set("date")} /></label>
        <label>Session<select value={f.session} onChange={set("session")}><option value="AM">Morning</option><option value="PM">Evening</option></select></label>
        <label>Litres delivered<input required type="number" step="0.01" onChange={set("litres")} /></label>
        <label>Fat %<input type="number" step="0.01" onChange={set("fat_percent")} /></label>
        <label>Protein %<input type="number" step="0.01" onChange={set("protein_percent")} /></label>
        <label className="check"><input type="checkbox" checked={failed} onChange={(e) => setF((x) => ({ ...x, alcohol_passed: !e.target.checked }))} /> Failed alcohol test (reject all)</label>
        {!failed && <label>Rejected litres<input type="number" step="0.01" onChange={set("rejected_litres")} /></label>}
        {!failed && f.rejected_litres > 0 && <label>Reason<select onChange={set("reject_reason")}><option value="">Choose</option>
          {REJECT_REASONS.map(([c, l]) => <option key={c} value={c}>{l}</option>)}</select></label>}
        <Button>Save</Button>
      </form>
      {held.length > 0 && <p className="warn">Do not accept milk from: {held.map((h) => `${h.tag} (${h.kind}, until ${h.withdrawal_ends})`).join("; ")}</p>}
      <Message m={m} />
    </>)}
    <div className="table-wrap"><table>
      <thead><tr><th>Date</th><th>Session</th>{!k && <th>Farmer</th>}{!k && <th>Route</th>}<th>Delivered</th><th>Rejected</th><th>Accepted</th><th>Fat</th><th>Protein</th><th>Bonus/L</th></tr></thead>
      <tbody>{rows.map((r) => (
        <tr key={r.id}><td>{r.date}</td><td>{r.session === "AM" ? "Morning" : "Evening"}</td>{!k && <td>{r.farmer_name}</td>}{!k && <td>{r.route_name || "-"}</td>}
          <td>{r.litres}</td>
          <td>{Number(r.rejected_litres) > 0 ? <span className="tag bad">{r.rejected_litres} {r.reject_label}</span> : "-"}</td>
          <td><b>{r.accepted_litres}</b></td><td>{r.fat_percent ?? "-"}</td><td>{r.protein_percent ?? "-"}</td>
          <td>{r.bonus_rate ?? "-"}</td></tr>))}</tbody>
    </table></div>
  </>);
}
