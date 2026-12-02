import { useState } from "react";
import { api } from "@/api";
import { useForm, useList } from "@/hooks";
import { kes } from "@/utils/format";
import { Button, Message } from "@/components/ui";
import { useDialogs } from "@/context/DialogContext";
import RoleCard from "./RoleCard";

export default function TeamPage() {
  const dlg = useDialogs();
  const [members, loadM] = useList("members/");
  const [roles, loadR] = useList("roles/");
  const [perms] = useList("permissions/");
  const [f, set, setF] = useForm(); const [m, setM] = useState();
  const custom = roles.filter((r) => r.kind === "CUSTOM");
  const add = async (e) => {
    e.preventDefault();
    try { await api("members/", "POST", f); e.target.reset(); setF({}); setM({ text: "Member added" }); loadM(); loadR(); }
    catch (er) { setM({ err: 1, text: er.message }); }
  };
  const patch = async (id, body) => { try { await api(`members/${id}/`, "PATCH", body); loadM(); loadR(); } catch (er) { setM({ err: 1, text: er.message }); } };
  return (<>
    <h3>Add a member</h3>
    <form onSubmit={add}>
      <label>Username<input required onChange={set("username")} /></label>
      <label>Full name<input onChange={set("full_name")} /></label>
      <label>Password (new accounts only)<input type="password" onChange={set("password")} /></label>
      <label>Role<select required onChange={set("role")}><option value="">Choose</option>{custom.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
      <label>Job title<input onChange={set("job_title")} /></label>
      <label>Phone (salary)<input onChange={set("phone")} /></label>
      <label>Monthly salary<input type="number" step="0.01" onChange={set("monthly_salary")} /></label>
      <Button>Add member</Button>
    </form>
    <p className="hint">If the username already exists (for example the person works for another dairy too), they are added to this dairy with their existing login.</p>
    <Message m={m} />
    <div className="table-wrap"><table>
      <thead><tr><th>Name</th><th>Username</th><th>Role</th><th>Title</th><th>Salary</th><th>Status</th></tr></thead>
      <tbody>{members.map((x) => (
        <tr key={x.id}><td>{x.full_name}</td><td>{x.username}</td>
          <td>{x.kind === "OWNER" ? "Owner" : <select value={x.role} onChange={(e) => patch(x.id, { role: Number(e.target.value) })}>{custom.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>}</td>
          <td>{x.job_title}</td>
          <td>{kes(x.monthly_salary)} <Button variant="alt" onClick={async () => { const r = await dlg.ask({ title: "Monthly salary", message: x.full_name, fields: [{ name: "monthly_salary", label: "Monthly salary (KES)", type: "number", step: "0.01", defaultValue: x.monthly_salary, required: true }] }); if (r) patch(x.id, r); }}>Edit</Button></td>
          <td>{x.kind === "OWNER" ? "Active" : <Button variant="alt" onClick={() => patch(x.id, { is_active: !x.is_active })}>{x.is_active ? "Deactivate" : "Activate"}</Button>}</td></tr>))}</tbody>
    </table></div>

    <h3>Roles and permissions</h3>
    <p className="hint">Create roles and tick what each role may do. Assign them to members above.</p>
    {roles.map((r) => <RoleCard key={`${r.id}-${r.permissions.length}-${r.name}`} role={r} perms={perms} onSaved={loadR} />)}
    <h4>New role</h4>
    <RoleCard role={null} perms={perms} onSaved={loadR} />
  </>);
}
