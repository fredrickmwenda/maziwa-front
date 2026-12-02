import { useState } from "react";
import { api } from "@/api";
import { useForm, useList } from "@/hooks";
import { clean } from "@/utils/format";
import { Button, Message } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";

export default function CentresPanel() {
  const { can } = useAuth();
  const manage = can("routes.manage");
  const [rows, load] = useList("centres/");
  const [f, set, setF] = useForm({ has_cooling: true }); const [m, setM] = useState();
  const add = async (e) => {
    e.preventDefault();
    try { await api("centres/", "POST", clean(f)); e.target.reset(); setF({ has_cooling: true }); setM({ text: "Centre saved" }); load(); }
    catch (er) { setM({ err: 1, text: er.message }); }
  };
  const toggle = async (c) => { try { await api(`centres/${c.id}/`, "PATCH", { is_active: !c.is_active }); load(); } catch (er) { setM({ err: 1, text: er.message }); } };
  return (<>
    {manage && (<>
      <h3>Add a collection centre</h3>
      <form onSubmit={add}>
        <label>Name<input required onChange={set("name")} /></label>
        <label>Location<input onChange={set("location")} /></label>
        <label>Phone<input onChange={set("phone")} /></label>
        <label>Capacity (litres)<input type="number" onChange={set("capacity_litres")} /></label>
        <label className="check"><input type="checkbox" checked={f.has_cooling} onChange={(e) => setF((x) => ({ ...x, has_cooling: e.target.checked }))} /> Has cooling tank</label>
        <Button>Save centre</Button>
      </form>
      <Message m={m} />
    </>)}
    <div className="table-wrap"><table>
      <thead><tr><th>Centre</th><th>Location</th><th>Phone</th><th>Capacity</th><th>Cooling</th><th>Routes</th><th /></tr></thead>
      <tbody>{rows.map((c) => (
        <tr key={c.id}><td>{c.name}{!c.is_active && <span className="tag bad"> closed</span>}</td><td>{c.location}</td><td>{c.phone}</td>
          <td>{c.capacity_litres ?? "-"}</td><td>{c.has_cooling ? "Yes" : "No"}</td><td>{c.routes ?? ""}</td>
          <td>{manage && <Button variant="alt" onClick={() => toggle(c)}>{c.is_active ? "Close" : "Reopen"}</Button>}</td></tr>))}</tbody>
    </table></div>
  </>);
}
