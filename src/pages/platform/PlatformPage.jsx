import { api } from "@/api";
import { useList } from "@/hooks";
import { day, kes } from "@/utils/format";
import { Button, StatusTag } from "@/components/ui";
import { useDialogs } from "@/context/DialogContext";

export default function PlatformPage() {
  const dlg = useDialogs();
  const [orgs, loadO] = useList("platform/orgs/");
  const [inv, loadI] = useList("platform/invoices/");
  const [roles] = useList("platform/roles/");
  const confirmPayment = async (id) => {
    const r = await dlg.ask({ title: "Confirm payment", message: "Enter the M-Pesa confirmation code you received.", confirmText: "Confirm payment",
      fields: [{ name: "reference", label: "M-Pesa code" }] });
    if (!r) return;
    await api(`platform/invoices/${id}/confirm/`, "POST", r); loadI(); loadO();
  };
  const toggle = async (o) => {
    const suspend = o.state !== "suspended";
    if (suspend && !(await dlg.confirm({ title: `Suspend ${o.name}?`, message: "They will not be able to add or change anything until you resume them.", confirmText: "Suspend", danger: true }))) return;
    await api(`platform/orgs/${o.id}/suspend/`, "POST", { suspend }); loadO();
  };
  return (<>
    <h3>Dairies on the platform</h3>
    <div className="table-wrap"><table><thead><tr><th>Dairy</th><th>Code</th><th>Plan</th><th>Status</th><th>Ends</th><th>Farmers</th><th /></tr></thead>
      <tbody>{orgs.map((o) => <tr key={o.id}><td>{o.name}</td><td>{o.slug}</td><td>{o.plan}</td><td><StatusTag status={o.state} /></td><td>{day(o.ends)}</td><td>{o.farmers}</td>
        <td><Button variant="alt" onClick={() => toggle(o)}>{o.state === "suspended" ? "Resume" : "Suspend"}</Button></td></tr>)}</tbody></table></div>
    <h3>Invoices awaiting payment</h3>
    <div className="table-wrap"><table><thead><tr><th>No.</th><th>Dairy</th><th>Plan</th><th>Amount</th><th /></tr></thead>
      <tbody>{inv.map((i) => <tr key={i.id}><td>INV{i.id}</td><td>{i.org}</td><td>{i.plan}</td><td>{kes(i.amount)}</td>
        <td><Button onClick={() => confirmPayment(i.id)}>Confirm payment</Button></td></tr>)}</tbody></table></div>
    <h3>All roles in all dairies</h3>
    <div className="table-wrap"><table><thead><tr><th>Dairy</th><th>Role</th><th>Permissions</th><th>Members</th></tr></thead>
      <tbody>{roles.map((r) => <tr key={r.id}><td>{r.dairy}</td><td>{r.role}{r.kind !== "CUSTOM" && <span className="hint"> (built in)</span>}</td>
        <td className="hint">{r.permissions.join(", ") || "none"}</td><td>{r.members.join(", ") || "-"}</td></tr>)}</tbody></table></div>
  </>);
}
