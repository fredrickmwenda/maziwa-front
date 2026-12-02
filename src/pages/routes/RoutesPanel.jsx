import { useState } from "react";
import { api } from "@/api";
import { useForm, useList } from "@/hooks";
import { clean } from "@/utils/format";
import { Button, Message } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";

export default function RoutesPanel() {
  const { can } = useAuth();
  const manage = can("routes.manage");
  const [rows, load] = useList("routes/");
  const [centres] = useList("centres/");
  const [transporters] = useList(manage ? "transporters/" : null);
  const [f, set, setF] = useForm(); const [m, setM] = useState();
  const add = async (e) => {
    e.preventDefault();
    try { await api("routes/", "POST", clean(f)); e.target.reset(); setF({}); setM({ text: "Route saved" }); load(); }
    catch (er) { setM({ err: 1, text: er.message }); }
  };
  const patch = async (r, body) => { try { await api(`routes/${r.id}/`, "PATCH", body); load(); } catch (er) { setM({ err: 1, text: er.message }); } };
  const pick = (value) => (value ? Number(value) : null);
  return (<>
    {manage && (<>
      <h3>Add a route</h3>
      <form onSubmit={add}>
        <label>Name<input required placeholder="e.g. Nkubu - Kiirua" onChange={set("name")} /></label>
        <label>Delivers to centre<select onChange={set("centre")}><option value="">None</option>{centres.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label>Usual transporter<select onChange={set("transporter")}><option value="">None</option>{transporters.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
        <label>Notes<input onChange={set("description")} /></label>
        <Button>Save route</Button>
      </form>
      <Message m={m} />
    </>)}
    <div className="table-wrap"><table>
      <thead><tr><th>Route</th><th>Farmers</th><th>Centre</th><th>Transporter</th><th>Active</th></tr></thead>
      <tbody>{rows.map((r) => (
        <tr key={r.id}><td>{r.name}<div className="hint">{r.description}</div></td><td>{r.farmers}</td>
          <td>{manage ? <select value={r.centre || ""} onChange={(e) => patch(r, { centre: pick(e.target.value) })}><option value="">None</option>{centres.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select> : r.centre_name || "-"}</td>
          <td>{manage ? <select value={r.transporter || ""} onChange={(e) => patch(r, { transporter: pick(e.target.value) })}><option value="">None</option>{transporters.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select> : r.transporter_name || "-"}</td>
          <td>{manage ? <input type="checkbox" checked={r.is_active} onChange={(e) => patch(r, { is_active: e.target.checked })} /> : r.is_active ? "Yes" : "No"}</td></tr>))}</tbody>
    </table></div>
    <p className="hint">Put farmers on a route from the Farmers screen.</p>
  </>);
}
