import { useState } from "react";
import { api } from "@/api";
import { Button, Message } from "@/components/ui";
import { useDialogs } from "@/context/DialogContext";

export default function RoleCard({ role, perms, onSaved }) {
  const dlg = useDialogs();
  const [name, setName] = useState(role?.name || "");
  const [sel, setSel] = useState(role?.permissions || []);
  const [m, setM] = useState();
  const locked = role && role.kind !== "CUSTOM";
  const toggle = (c) => setSel((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c]));
  const save = async () => {
    try {
      if (role) await api(`roles/${role.id}/`, "PATCH", { name, permissions: sel });
      else { await api("roles/", "POST", { name, permissions: sel }); setName(""); setSel([]); }
      setM({ text: "Saved" }); onSaved();
    } catch (er) { setM({ err: 1, text: er.message }); }
  };
  const del = async () => {
    if (!(await dlg.confirm({ title: `Delete the ${role.name} role?`, message: "Members must be moved to another role first.", confirmText: "Delete role", danger: true }))) return;
    try { await api(`roles/${role.id}/`, "DELETE"); onSaved(); } catch (er) { setM({ err: 1, text: er.message }); }
  };
  return (
    <div className="rolebox">
      <label>Role name<input value={name} disabled={locked} onChange={(e) => setName(e.target.value)} /></label>
      {role && <p className="hint">{locked ? "Built-in role (cannot be changed). " : ""}{role.members} member(s)</p>}
      <div className="perms">{perms.map((p) => (
        <label key={p.code}><input type="checkbox" disabled={locked} checked={sel.includes(p.code)} onChange={() => toggle(p.code)} />{p.label}</label>))}</div>
      {!locked && <Button onClick={save}>{role ? "Save role" : "Create role"}</Button>}{" "}
      {role && !locked && <Button variant="alt danger" onClick={del}>Delete</Button>}
      <Message m={m} />
    </div>
  );
}
