import { useState } from "react";
import { api } from "@/api";
import { useForm, useList } from "@/hooks";
import { today } from "@/utils/format";
import { BarList, Button, Message } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";

export default function YieldsPanel() {
  const { can } = useAuth();
  const [animals] = useList("animals/");
  const [f, set] = useForm({ date: today(), session: "AM" });
  const [rng, setRng] = useState({});
  const qs = new URLSearchParams(Object.entries(rng).filter(([, v]) => v)).toString();
  const [ranking, reload] = useList(`yields/ranking/?${qs}`);
  const [m, setM] = useState();
  const add = async (e) => {
    e.preventDefault();
    try { await api("yields/", "POST", f); e.target.reset(); setM({ text: "Saved" }); reload(); }
    catch (er) { setM({ err: 1, text: er.message }); }
  };
  const milking = animals.filter((a) => a.is_milking && a.status === "ACTIVE");
  return (<>
    {can("herd.manage") && (<>
      <h3>Record milk from a cow</h3>
      <form onSubmit={add}>
        <label>Cow<select required onChange={set("animal")}><option value="">Choose</option>{milking.map((a) => <option key={a.id} value={a.id}>{a.tag} {a.name}</option>)}</select></label>
        <label>Date<input type="date" value={f.date} onChange={set("date")} /></label>
        <label>Session<select value={f.session} onChange={set("session")}><option value="AM">Morning</option><option value="PM">Evening</option></select></label>
        <label>Litres<input required type="number" step="0.01" onChange={set("litres")} /></label>
        <Button>Save</Button>
      </form>
      <Message m={m} />
    </>)}
    <h3>Best and worst cows</h3>
    <form>
      <label>From<input type="date" onChange={(e) => setRng({ ...rng, start: e.target.value })} /></label>
      <label>To<input type="date" onChange={(e) => setRng({ ...rng, end: e.target.value })} /></label>
    </form>
    <p className="hint">Default is the last 30 days.</p>
    <BarList items={ranking.map((r) => ({ label: `${r.tag} ${r.name || ""}`.trim(), value: r.total }))} unit=" L" />
    <div className="table-wrap"><table>
      <thead><tr><th>Rank</th><th>Cow</th><th>Farmer</th><th>Total litres</th><th>Days milked</th><th>Average per day</th><th /></tr></thead>
      <tbody>{ranking.map((r, i) => (
        <tr key={r.animal}><td>{r.rank}</td><td>{r.tag} {r.name}</td><td>{r.farmer}</td><td>{r.total}</td><td>{r.days}</td><td>{r.average_per_day}</td>
          <td>{i < 3 && <span className="tag good">best</span>}{ranking.length > 3 && i >= ranking.length - 3 && <span className="tag bad">review</span>}</td></tr>))}</tbody>
    </table></div>
  </>);
}
