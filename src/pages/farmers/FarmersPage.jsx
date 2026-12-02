import { useState } from "react";
import { api } from "@/api";
import { useForm, useList } from "@/hooks";
import { clean, kes } from "@/utils/format";
import { Button, Message } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";

export default function FarmersPage() {
  const { can } = useAuth();
  const manage = can("farmers.manage");
  const [rows, load] = useList("farmers/");
  const [routes] = useList(can("routes.view") ? "routes/" : null);
  const [q, setQ] = useState("");
  const shown = rows.filter((r) => `${r.member_no} ${r.full_name} ${r.phone} ${r.route_name}`.toLowerCase().includes(q.toLowerCase()));
  const [f, set, setF] = useForm(); const [m, setM] = useState();
  const add = async (e) => {
    e.preventDefault();
    try { const r = await api("farmers/", "POST", clean(f)); setM({ text: "Farmer registered." + (r.temp_password ? ` Temporary password: ${r.temp_password} (sent by SMS too if your plan includes it). They must change it at first login.` : "") }); e.target.reset(); setF({}); load(); }
    catch (er) { setM({ err: 1, text: er.message }); }
  };
  const move = async (farmer, route) => {
    try { await api(`farmers/${farmer.id}/`, "PATCH", { route: route || null }); load(); }
    catch (er) { setM({ err: 1, text: er.message }); }
  };
  return (<>
    {manage && (<>
      <h3>Register farmer</h3>
      <form onSubmit={add}>
        <label>Full name<input required onChange={set("full_name")} /></label>
        <label>Phone<input required onChange={set("phone")} /></label>
        <label>National ID<input onChange={set("national_id")} /></label>
        <label>Village<input onChange={set("village")} /></label>
        <label>Collection route<select onChange={set("route")}><option value="">None yet</option>{routes.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
        <Button>Save farmer</Button>
      </form>
      <Message m={m} />
    </>)}
    <input className="search" type="search" aria-label="Search farmers" placeholder="Search by name, phone, number or route" value={q} onChange={(e) => setQ(e.target.value)} />
    <div className="table-wrap"><table>
      <thead><tr><th>No.</th><th>Name</th><th>Phone</th><th>Route</th><th>Credit owed</th></tr></thead>
      <tbody>{shown.map((r) => (
        <tr key={r.id}><td>{r.member_no}</td><td>{r.full_name}</td><td>{r.phone}</td>
          <td>{manage && routes.length > 0
            ? <select value={r.route || ""} onChange={(e) => move(r, e.target.value)}><option value="">None</option>{routes.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
            : r.route_name || "-"}</td>
          <td>{kes(r.credit_balance)}</td></tr>))}</tbody>
    </table></div>
  </>);
}
