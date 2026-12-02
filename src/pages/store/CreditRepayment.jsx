import { useState } from "react";
import { api, waitTx } from "@/api";
import { useForm, useList } from "@/hooks";
import { day, kes } from "@/utils/format";
import { Button, Message } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";

export default function CreditRepayment({ farmers, onDone }) {
  const { can, isFarmer: k } = useAuth();
  const [f, set] = useForm(); const [m, setM] = useState();
  const [ledger, loadL] = useList("credit/payments/");
  const stk = async (e) => {
    e.preventDefault();
    try {
      const r = await api("credit/pay/", "POST", f); setM({ text: r.message });
      const s = await waitTx(r.transaction);
      setM(s.status === "SUCCESS" ? { text: `Received. M-Pesa ref ${s.receipt}.` } : s.status === "FAILED" ? { err: 1, text: s.message || "Payment was not completed." } : { text: s.message });
      onDone(); loadL();
    } catch (er) { setM({ err: 1, text: er.message }); }
  };
  const cash = async () => {
    try { await api("credit/cash/", "POST", f); setM({ text: "Cash repayment recorded." }); onDone(); loadL(); }
    catch (er) { setM({ err: 1, text: er.message }); }
  };
  return (<>
    <h3>{k ? "Pay my feed credit" : "Receive a credit repayment"}</h3>
    <form onSubmit={stk}>
      {!k && <label>Farmer<select required onChange={set("farmer")}><option value="">Choose</option>{farmers.map((x) => <option key={x.id} value={x.id}>{x.member_no} {x.full_name} (owes {kes(x.credit_balance)})</option>)}</select></label>}
      <label>Amount (KES)<input required type="number" min="1" step="1" onChange={set("amount")} /></label>
      <label>M-Pesa phone (optional)<input placeholder="defaults to the farmer's phone" onChange={set("phone")} /></label>
      <Button>Pay with M-Pesa</Button>
      {!k && can("credit.collect") && <Button type="button" variant="alt" onClick={cash}>Record cash instead</Button>}
    </form>
    <Message m={m} />
    {ledger.length > 0 && <div className="table-wrap"><table><thead><tr><th>Date</th>{!k && <th>Farmer</th>}<th>Amount</th><th>Method</th><th>Ref</th></tr></thead>
      <tbody>{ledger.map((x) => <tr key={x.id}><td>{day(x.created)}</td>{!k && <td>{x.farmer_name}</td>}<td>{kes(x.amount)}</td><td>{x.method}</td><td>{x.reference}</td></tr>)}</tbody></table></div>}
  </>);
}
