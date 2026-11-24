import { useState } from "react";
import ExportButtons from "@/components/common/ExportButtons";
import { api, download } from "@/api";
import { useList } from "@/hooks";
import { day, kes, today } from "@/utils/format";
import { Button, Message } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";

export default function PayrollPage() {
  const { can } = useAuth();
  const manage = can("payroll.manage");
  const [rows, load] = useList("payroll/");
  const [month, setMonth] = useState(today().slice(0, 7)); const [m, setM] = useState();
  const run = async (fn) => { try { await fn(); load(); } catch (er) { setM({ err: 1, text: er.message }); } };
  const gen = (e) => { e.preventDefault(); run(async () => { const r = await api("payroll/generate/", "POST", { month }); setM({ text: `${r.created} payslip(s) created` }); }); };
  const adjust = (x) => {
    const allowances = prompt(`Allowances for ${x.member_name} (now ${x.allowances})`, x.allowances);
    if (allowances === null) return;
    const deductions = prompt("Deductions, e.g. advance, NSSF, tax (now " + x.deductions + ")", x.deductions);
    if (deductions === null) return;
    run(() => api(`payroll/${x.id}/`, "PATCH", { allowances, deductions }));
  };
  const manual = (x) => { const reference = prompt(`Reference for ${x.member_name}`); if (reference !== null) run(() => api(`payroll/${x.id}/mark_paid/`, "POST", { reference })); };
  const mpesa = (x) => run(async () => { const r = await api(`payroll/${x.id}/pay_mpesa/`, "POST"); setM({ text: r.message }); });
  const mpesaAll = () => { if (confirm("Send ALL pending salaries through M-Pesa now?")) run(async () => {
    const r = await api("payroll/pay_all_mpesa/", "POST");
    setM({ text: `${r.sent} salary payment(s) sent to M-Pesa.${r.errors.length ? " Problems: " + r.errors.join("; ") : ""}`, err: r.errors.length && !r.sent });
  }); };
  const label = { PAID: "Paid", PROCESSING: "Sending via M-Pesa...", PENDING: "Pending" };
  return (<>
    {manage ? (<>
      <h3>Run payroll</h3>
      <form onSubmit={gen}>
        <label>Month<input type="month" required value={month} onChange={(e) => setMonth(e.target.value)} /></label>
        <Button>Create payslips for staff with a salary</Button>
        <Button type="button" variant="alt" onClick={mpesaAll}>Pay all pending via M-Pesa</Button>
      </form>
      <p className="hint">Set each person's monthly salary and phone under Team. Paying a payslip records a Salaries expense.</p>
    </>) : <h3>My payslips</h3>}
    <Message m={m} />
    <p>Export: <ExportButtons dataset="payroll" /></p>
    <table>
      <thead><tr><th>Month</th>{can("payroll.view") && <th>Staff</th>}<th>Basic</th><th>Allowances</th><th>Deductions</th><th>Net pay</th><th>Status</th><th /></tr></thead>
      <tbody>{rows.map((x) => (
        <tr key={x.id}><td>{String(x.month).slice(0, 7)}</td>{can("payroll.view") && <td>{x.member_name} <span className="hint">({x.role_name})</span></td>}
          <td>{kes(x.basic)}</td><td>{kes(x.allowances)}</td><td>{kes(x.deductions)}</td><td><b>{kes(x.net)}</b></td>
          <td>{x.status === "PAID" ? `Paid ${day(x.paid_at)}` : label[x.status] || x.status}</td>
          <td>
            {manage && x.status === "PENDING" && <><Button variant="alt" onClick={() => adjust(x)}>Adjust</Button>{" "}<Button onClick={() => mpesa(x)}>Pay via M-Pesa</Button>{" "}</>}
            {manage && x.status !== "PAID" && <Button variant="alt" onClick={() => manual(x)}>Mark paid</Button>}{" "}
            <Button variant="alt" onClick={() => download(`payroll/${x.id}/payslip/`, `payslip-${x.id}.pdf`).catch((e) => setM({ err: 1, text: e.message }))}>Payslip PDF</Button>
          </td></tr>))}</tbody>
    </table>
  </>);
}
