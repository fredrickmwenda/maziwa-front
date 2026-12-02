import { useState } from "react";
import ExportButtons from "@/components/common/ExportButtons";
import { api, download } from "@/api";
import { useList } from "@/hooks";
import { kes } from "@/utils/format";
import { Button, Message, StatusTag } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { useDialogs } from "@/context/DialogContext";

export default function PaymentsPage() {
  const dlg = useDialogs();
  const { can, isFarmer: k } = useAuth();
  const manage = can("payments.manage");
  const [rows, load] = useList("payments/");
  const [r, setR] = useState({}); const [m, setM] = useState();
  const run = async (fn) => { try { await fn(); load(); } catch (er) { setM({ err: 1, text: er.message }); } };
  const gen = (e) => { e.preventDefault(); run(async () => { const x = await api("payments/generate/", "POST", r); setM({ text: `${x.created} payment(s) created` }); }); };
  const manual = async (id) => {
    const r = await dlg.ask({ title: "Mark payment as paid", message: "Use this when you paid outside the app (cash, bank or your own M-Pesa).", confirmText: "Mark paid",
      fields: [{ name: "reference", label: "Reference (M-Pesa, bank or cash receipt)" }] });
    if (r) run(() => api(`payments/${id}/mark_paid/`, "POST", r));
  };
  const mpesa = (id) => run(async () => { const x = await api(`payments/${id}/pay_mpesa/`, "POST"); setM({ text: x.message }); });
  const mpesaAll = async () => { if (await dlg.confirm({ title: "Pay all farmers?", message: "This sends every pending payment through M-Pesa now.", confirmText: "Send all" })) run(async () => {
    const x = await api("payments/pay_all_mpesa/", "POST");
    setM({ text: `${x.sent} payment(s) sent to M-Pesa.${x.errors.length ? " Problems: " + x.errors.join("; ") : ""}`, err: x.errors.length && !x.sent });
  }); };
  const slip = (id) => download(`payments/${id}/slip/`, `payment-${id}.pdf`).catch((e) => setM({ err: 1, text: e.message }));
  return (<>
    {manage && (<>
      <h3>Calculate payments for a period</h3>
      <form onSubmit={gen}>
        <label>From<input required type="date" onChange={(e) => setR({ ...r, start: e.target.value })} /></label>
        <label>To<input required type="date" onChange={(e) => setR({ ...r, end: e.target.value })} /></label>
        <Button>Calculate with deductions</Button>
        <Button type="button" variant="alt" onClick={mpesaAll}>Pay all pending via M-Pesa</Button>
      </form>
    </>)}
    <Message m={m} />
    <p>Export: <ExportButtons dataset="payments" /></p>
    <div className="table-wrap"><table>
      <thead><tr><th>Period</th>{!k && <th>Farmer</th>}<th>Accepted L</th><th>Bonus</th><th>Milk value</th><th>Deductions</th><th>Net</th><th>Status</th><th /></tr></thead>
      <tbody>{rows.map((p) => (
        <tr key={p.id}>
          <td>{p.period_start} to {p.period_end}</td>{!k && <td>{p.farmer_name}</td>}
          <td>{p.litres}{Number(p.rejected_litres) > 0 && <div className="hint">{p.rejected_litres} L rejected</div>}</td><td>{kes(p.bonus)}</td><td>{kes(p.gross)}</td>
          <td title={p.items.map((i) => `${i.product}: ${i.amount}`).join(", ")}>{kes(p.deductions)}</td>
          <td><b>{kes(p.net)}</b></td><td><StatusTag status={p.status} labels={{ PROCESSING: "Sending via M-Pesa" }} /></td>
          <td>
            {manage && p.status === "PENDING" && <Button onClick={() => mpesa(p.id)}>Pay via M-Pesa</Button>}{" "}
            {manage && p.status !== "PAID" && <Button variant="alt" onClick={() => manual(p.id)}>Mark paid</Button>}{" "}
            <Button variant="alt" onClick={() => slip(p.id)}>Slip PDF</Button>
          </td>
        </tr>))}</tbody>
    </table></div>
  </>);
}
