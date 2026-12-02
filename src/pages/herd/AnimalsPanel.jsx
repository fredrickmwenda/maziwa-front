import { useState } from "react";
import { api } from "@/api";
import { useForm, useList } from "@/hooks";
import { clean } from "@/utils/format";
import { Button, Message } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";

export default function AnimalsPanel() {
  const { can, isFarmer: k } = useAuth();
  const manage = can("herd.manage");
  const [rows, load] = useList("animals/");
  const [farmers] = useList(manage && !k ? "farmers/" : null);
  const [f, set, setF] = useForm({ sex: "F", is_milking: true });
  const [m, setM] = useState();
  const add = async (e) => {
    e.preventDefault();
    try { await api("animals/", "POST", clean(f)); e.target.reset(); setF({ sex: "F", is_milking: true }); setM({ text: "Animal saved" }); load(); }
    catch (er) { setM({ err: 1, text: er.message }); }
  };
  const setStatus = async (a, status) => { try { await api(`animals/${a.id}/`, "PATCH", { status }); load(); } catch (er) { setM({ err: 1, text: er.message }); } };
  return (<>
    {manage && (<>
      <h3>Add an animal</h3>
      <form onSubmit={add}>
        {!k && <label>Farmer<select required onChange={set("farmer")}><option value="">Choose</option>{farmers.map((x) => <option key={x.id} value={x.id}>{x.member_no} {x.full_name}</option>)}</select></label>}
        <label>Ear tag<input required onChange={set("tag")} /></label>
        <label>Name<input onChange={set("name")} /></label>
        <label>Breed<input placeholder="Friesian, Ayrshire..." onChange={set("breed")} /></label>
        <label>Sex<select value={f.sex} onChange={set("sex")}><option value="F">Female</option><option value="M">Male</option></select></label>
        <label>Date of birth<input type="date" onChange={set("date_of_birth")} /></label>
        <label className="check"><input type="checkbox" checked={f.is_milking} onChange={(e) => setF((x) => ({ ...x, is_milking: e.target.checked }))} /> Milking</label>
        <Button>Save animal</Button>
      </form>
      <Message m={m} />
    </>)}
    <div className="table-wrap"><table>
      <thead><tr>{!k && <th>Farmer</th>}<th>Tag</th><th>Name</th><th>Breed</th><th>Milking</th><th>Last calving</th><th>Expected calving</th><th>Milk withheld until</th><th>Status</th></tr></thead>
      <tbody>{rows.map((a) => (
        <tr key={a.id}>{!k && <td>{a.farmer_name}</td>}<td>{a.tag}</td><td>{a.name}</td><td>{a.breed}</td><td>{a.is_milking ? "Yes" : "No"}</td>
          <td>{a.last_calving || "-"}</td><td>{a.expected_calving || "-"}</td>
          <td>{a.withdrawal_until ? <span className="tag bad">{a.withdrawal_until}</span> : "-"}</td>
          <td>{manage ? <select value={a.status} onChange={(e) => setStatus(a, e.target.value)}><option value="ACTIVE">Active</option><option value="SOLD">Sold</option><option value="DEAD">Dead</option></select> : a.status}</td></tr>))}</tbody>
    </table></div>
  </>);
}
