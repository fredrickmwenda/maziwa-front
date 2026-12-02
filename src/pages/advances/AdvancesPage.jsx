import { useEffect, useState } from "react";
import { api } from "@/api";
import { useForm, useList } from "@/hooks";
import { day, kes } from "@/utils/format";
import { Button, Message, StatusTag } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { useDialogs } from "@/context/DialogContext";

const LABEL = { REQUESTED: "Waiting for approval", APPROVED: "Approved, not yet paid", PROCESSING: "Sending via M-Pesa...",
  DISBURSED: "Paid out, being recovered", CLEARED: "Fully repaid", REJECTED: "Declined" };

export default function AdvancesPage() {
  const dlg = useDialogs();
  const { can, isFarmer: k } = useAuth();
  const manage = can("advances.manage");
  const [rows, load] = useList("advances/");
  const [farmers] = useList(manage ? "farmers/" : null);
  const [cfg, setCfg] = useState(null);
  const [f, set, setF] = useForm(); const [rules, setRule] = useForm();
  const [m, setM] = useState();
  useEffect(() => { api("advances/settings/").then(setCfg).catch(() => {}); }, []);

  const run = async (fn) => { try { await fn(); load(); } catch (er) { setM({ err: 1, text: er.message }); } };
  const request = (e) => { e.preventDefault(); run(async () => { await api("advances/request/", "POST", f); setF({}); e.target.reset(); setM({ text: "Request sent." }); }); };
  const decide = async (a, what) => {
    const r = await dlg.ask({ title: what === "approve" ? `Approve ${kes(a.principal)} for ${a.farmer_name}?` : `Decline ${a.farmer_name}'s request?`, confirmText: what === "approve" ? "Approve" : "Decline",
      fields: [{ name: "note", label: what === "approve" ? "Note (optional)" : "Reason (optional, the farmer will see it)" }] });
    if (r) run(() => api(`advances/${a.id}/${what}/`, "POST", r));
  };
  const mpesa = (a) => run(async () => { const r = await api(`advances/${a.id}/pay_mpesa/`, "POST"); setM({ text: r.message }); });
  const cash = async (a) => {
    const r = await dlg.ask({ title: `Mark ${kes(a.principal)} as paid to ${a.farmer_name}`, message: "Use this when you gave the money in cash or by bank.", confirmText: "Mark paid",
      fields: [{ name: "reference", label: "Receipt or bank reference (optional)" }] });
    if (r) run(() => api(`advances/${a.id}/mark_paid/`, "POST", { method: "CASH", reference: r.reference }));
  };
  const saveRules = (e) => { e.preventDefault(); run(async () => { setCfg(await api("advances/settings/", "PUT", rules)); setM({ text: "Rules saved." }); }); };

  return (<>
    {cfg && <p className="hint">Up to {kes(cfg.max_amount)} outstanding per farmer{Number(cfg.interest_percent) > 0 ? `, with a ${cfg.interest_percent}% fee` : ", no fee"}. Repaid automatically from milk payments after feed credit.{!cfg.enabled && " Advances are switched off."}</p>}
    {can("advances.request") && (<>
      <h3>{k ? "Ask for an advance" : "Record a request for a farmer"}</h3>
      <form onSubmit={request}>
        {!k && <label>Farmer<select required onChange={set("farmer")}><option value="">Choose</option>{farmers.map((x) => <option key={x.id} value={x.id}>{x.member_no} {x.full_name}</option>)}</select></label>}
        <label>Amount (KES)<input required type="number" min="1" onChange={set("amount")} /></label>
        <label>Reason<input placeholder="school fees, vet, ..." onChange={set("reason")} /></label>
        <Button>Send request</Button>
      </form>
    </>)}
    <Message m={m} />
    {manage && cfg && (<>
      <h3>Advance rules</h3>
      <form onSubmit={saveRules}>
        <label>Most a farmer may owe (KES)<input type="number" defaultValue={cfg.max_amount} onChange={setRule("max_amount")} /></label>
        <label>Fee per advance (%)<input type="number" step="0.01" defaultValue={cfg.interest_percent} onChange={setRule("interest_percent")} /></label>
        <label>Advances<select defaultValue={String(cfg.enabled)} onChange={(e) => setRule("enabled")({ target: { value: e.target.value === "true" } })}><option value="true">On</option><option value="false">Off</option></select></label>
        <Button>Save rules</Button>
      </form>
    </>)}
    <h3>{k ? "My advances" : "Advances and loans"}</h3>
    <div className="table-wrap"><table>
      <thead><tr><th>Requested</th>{!k && <th>Farmer</th>}<th>Amount</th><th>To repay</th><th>Still owed</th><th>Status</th><th /></tr></thead>
      <tbody>{rows.map((a) => (
        <tr key={a.id}><td>{day(a.requested_at)}<div className="hint">{a.reason}</div></td>{!k && <td>{a.farmer_name}</td>}
          <td>{kes(a.principal)}</td><td>{kes(a.total_due)}</td><td>{kes(a.balance)}</td>
          <td><StatusTag status={a.status} labels={LABEL} />{a.note && <div className="hint">{a.note}</div>}</td>
          <td>{manage && a.status === "REQUESTED" && <><Button onClick={() => decide(a, "approve")}>Approve</Button>{" "}<Button variant="alt" onClick={() => decide(a, "reject")}>Decline</Button></>}
            {manage && a.status === "APPROVED" && <><Button onClick={() => mpesa(a)}>Pay via M-Pesa</Button>{" "}<Button variant="alt" onClick={() => cash(a)}>Paid in cash</Button></>}
            {manage && a.status === "PROCESSING" && <Button variant="alt" onClick={() => cash(a)}>Mark paid</Button>}</td></tr>))}</tbody>
    </table></div>
  </>);
}
