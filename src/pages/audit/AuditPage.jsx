import { useState } from "react";
import { useList } from "@/hooks";

export default function AuditPage() {
  const [flt, setFlt] = useState({});
  const qs = new URLSearchParams(Object.entries(flt).filter(([, v]) => v)).toString();
  const [rows, load] = useList(`audit/?limit=200&${qs}`);
  const [sms] = useList("sms/?limit=100");
  const on = (k) => (e) => setFlt({ ...flt, [k]: e.target.value });
  const kinds = ["farmer", "milkcollection", "milkrate", "product", "feedmill", "creditorder", "creditpayment", "payment", "payrollentry", "expense", "role", "membership", "mpesaconfig", "invoice"];
  return (<>
    <h3>Audit log</h3>
    <p className="hint">Every change to money, prices, records, roles and logins: who did it, when and from where.</p>
    <form onSubmit={(e) => { e.preventDefault(); load(); }}>
      <label>From<input type="date" onChange={on("start")} /></label>
      <label>To<input type="date" onChange={on("end")} /></label>
      <label>Who<input placeholder="username" onChange={on("actor")} /></label>
      <label>What<select onChange={on("model")}><option value="">Everything</option>{kinds.map((k) => <option key={k} value={k}>{k}</option>)}</select></label>
      <label>Action<select onChange={on("action")}><option value="">Any</option>{["CREATE", "UPDATE", "DELETE", "LOGIN", "LOGIN_FAILED", "EXPORT", "MPESA_CALLBACK", "MPESA_SETTINGS"].map((a) => <option key={a}>{a}</option>)}</select></label>
      <label>Search<input onChange={on("q")} /></label>
    </form>
    <div className="table-wrap"><table><thead><tr><th>When</th><th>Who</th><th>Action</th><th>What</th><th>Details</th><th>IP</th></tr></thead>
      <tbody>{rows.map((r) => (
        <tr key={r.id}><td>{String(r.created).slice(0, 16).replace("T", " ")}</td><td>{r.actor}</td><td>{r.action}</td><td>{r.summary}</td>
          <td>{Object.keys(r.changes || {}).length > 0 && <details><summary>{Object.keys(r.changes).length} field(s)</summary>
            {Object.entries(r.changes).map(([k, v]) => <div className="hint" key={k}>{k}: {String(v[0] ?? "")} {"->"} {String(v[1] ?? "")}</div>)}</details>}</td>
          <td className="hint">{r.ip}</td></tr>))}</tbody></table></div>
    <h3>SMS log</h3>
    <div className="table-wrap"><table><thead><tr><th>When</th><th>Phone</th><th>Type</th><th>Status</th><th>Message</th></tr></thead>
      <tbody>{sms.map((x) => <tr key={x.id}><td>{String(x.created).slice(0, 16).replace("T", " ")}</td><td>{x.phone}</td><td>{x.kind}</td><td>{x.status}{x.detail && <div className="hint">{x.detail}</div>}</td><td className="hint">{x.message}</td></tr>)}</tbody></table></div>
  </>);
}
