import { useEffect, useState } from "react";
import { api } from "@/api";
import { useForm, useList } from "@/hooks";
import { kes } from "@/utils/format";
import { Button, Message, StatusTag } from "@/components/ui";

export default function MpesaPage() {
  const [cfg, setCfg] = useState(null);
  const [tx, loadTx] = useList("mpesa/transactions/");
  const [f, set, setF] = useForm(); const [m, setM] = useState();
  const load = () => api("mpesa/config/").then((c) => { setCfg(c); setF({ env: c.env, shortcode: c.shortcode, initiator_name: c.initiator_name }); });
  useEffect(() => { load(); }, []);
  const save = async (e) => {
    e.preventDefault();
    try { await api("mpesa/config/", "PUT", f); setM({ text: "M-Pesa settings saved." }); load(); }
    catch (er) { setM({ err: 1, text: er.message }); }
  };
  if (!cfg) return null;
  const ph = (k) => (cfg.has[k] ? "saved (type to replace)" : "");
  return (<>
    <h3>Your M-Pesa (Daraja) details</h3>
    <p className="hint">Used to pay farmers and staff (B2C) and to collect feed credit (STK push). Get these from developer.safaricom.co.ke. Secrets are stored encrypted and never shown again.</p>
    <form onSubmit={save}>
      <label>Environment<select value={f.env || "sandbox"} onChange={set("env")}><option value="sandbox">Sandbox (testing)</option><option value="production">Production (real money)</option></select></label>
      <label>Shortcode (Paybill / Till)<input value={f.shortcode || ""} onChange={set("shortcode")} /></label>
      <label>Consumer key<input placeholder={ph("consumer_key")} onChange={set("consumer_key")} /></label>
      <label>Consumer secret<input type="password" placeholder={ph("consumer_secret")} onChange={set("consumer_secret")} /></label>
      <label>Lipa na M-Pesa passkey<input type="password" placeholder={ph("passkey")} onChange={set("passkey")} /></label>
      <label>B2C initiator name<input value={f.initiator_name || ""} onChange={set("initiator_name")} /></label>
      <label>B2C initiator password<input type="password" placeholder={ph("initiator_password")} onChange={set("initiator_password")} /></label>
      <Button>Save</Button>
    </form>
    <Message m={m} />
    <p className="hint">{cfg.callback_base ? `M-Pesa will call back to ${cfg.callback_base}` : "Warning: the server's PUBLIC_BASE_URL is not set, so M-Pesa confirmations cannot reach it."}</p>
    <h3>M-Pesa transactions <Button variant="alt" onClick={loadTx}>Refresh</Button></h3>
    <div className="table-wrap"><table><thead><tr><th>Date</th><th>Type</th><th>Phone</th><th>Amount</th><th>Status</th><th>Receipt</th><th>Note</th></tr></thead>
      <tbody>{tx.map((x) => <tr key={x.id}><td>{String(x.created).slice(0, 16).replace("T", " ")}</td><td>{x.kind}</td><td>{x.phone}</td><td>{kes(x.amount)}</td><td><StatusTag status={x.status} /></td><td>{x.receipt}</td><td className="hint">{x.result_desc}</td></tr>)}</tbody></table></div>
  </>);
}
