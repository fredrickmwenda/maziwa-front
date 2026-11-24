import { api } from "@/api";
import { useList } from "@/hooks";
import { day, kes } from "@/utils/format";
import { Button } from "@/components/ui";

export default function PlatformPage() {
  const [orgs, loadO] = useList("platform/orgs/");
  const [inv, loadI] = useList("platform/invoices/");
  const [roles] = useList("platform/roles/");
  const confirm = async (id) => {
    const reference = prompt("M-Pesa confirmation code");
    if (reference === null) return;
    await api(`platform/invoices/${id}/confirm/`, "POST", { reference }); loadI(); loadO();
  };
  const toggle = async (o) => { await api(`platform/orgs/${o.id}/suspend/`, "POST", { suspend: o.state !== "suspended" }); loadO(); };
  return (<>
    <h3>Dairies on the platform</h3>
    <table><thead><tr><th>Dairy</th><th>Code</th><th>Plan</th><th>Status</th><th>Ends</th><th>Farmers</th><th /></tr></thead>
      <tbody>{orgs.map((o) => <tr key={o.id}><td>{o.name}</td><td>{o.slug}</td><td>{o.plan}</td><td>{o.state}</td><td>{day(o.ends)}</td><td>{o.farmers}</td>
        <td><Button variant="alt" onClick={() => toggle(o)}>{o.state === "suspended" ? "Resume" : "Suspend"}</Button></td></tr>)}</tbody></table>
    <h3>Invoices awaiting payment</h3>
    <table><thead><tr><th>No.</th><th>Dairy</th><th>Plan</th><th>Amount</th><th /></tr></thead>
      <tbody>{inv.map((i) => <tr key={i.id}><td>INV{i.id}</td><td>{i.org}</td><td>{i.plan}</td><td>{kes(i.amount)}</td>
        <td><Button onClick={() => confirm(i.id)}>Confirm payment</Button></td></tr>)}</tbody></table>
    <h3>All roles in all dairies</h3>
    <table><thead><tr><th>Dairy</th><th>Role</th><th>Permissions</th><th>Members</th></tr></thead>
      <tbody>{roles.map((r) => <tr key={r.id}><td>{r.dairy}</td><td>{r.role}{r.kind !== "CUSTOM" && <span className="hint"> (built in)</span>}</td>
        <td className="hint">{r.permissions.join(", ") || "none"}</td><td>{r.members.join(", ") || "-"}</td></tr>)}</tbody></table>
  </>);
}
