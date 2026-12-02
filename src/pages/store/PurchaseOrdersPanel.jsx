import { useState } from "react";
import { api } from "@/api";
import { useList } from "@/hooks";
import { day, kes } from "@/utils/format";
import { Button, Message, StatusTag } from "@/components/ui";
import { useDialogs } from "@/context/DialogContext";

const BLANK = { product: "", quantity: "", unit_cost: "" };

/** Order stock from a feed mill; receiving it adds the stock and records the cost as an expense. */
export default function PurchaseOrdersPanel() {
  const dlg = useDialogs();
  const [orders, load] = useList("purchase-orders/");
  const [products, reloadP] = useList("products/");
  const [mills] = useList("mills/");
  const [head, setHead] = useState({ mill: "", expected_on: "", notes: "" });
  const [lines, setLines] = useState([{ ...BLANK }]);
  const [m, setM] = useState();
  const setLine = (i, k, v) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, [k]: v } : l)));
  const run = async (fn) => { try { await fn(); } catch (er) { setM({ err: 1, text: er.message }); } };
  const create = (e) => {
    e.preventDefault();
    run(async () => {
      await api("purchase-orders/", "POST", { ...head, lines: lines.filter((l) => l.product) });
      setLines([{ ...BLANK }]); setHead({ mill: "", expected_on: "", notes: "" }); setM({ text: "Purchase order created." }); load();
    });
  };
  const receive = async (po) => { if (await dlg.confirm({ title: `Receive ${po.reference}?`, message: `Stock goes up and ${kes(po.total)} is recorded as a Feed purchase expense.`, confirmText: "Receive" })) run(async () => { await api(`purchase-orders/${po.id}/receive/`, "POST"); load(); reloadP(); setM({ text: `${po.reference} received.` }); }); };
  const cancel = async (po) => {
    if (await dlg.confirm({ title: `Cancel ${po.reference}?`, message: "The order is marked cancelled. No stock is added.", confirmText: "Cancel order", danger: true }))
      run(async () => { await api(`purchase-orders/${po.id}/cancel/`, "POST"); load(); });
  };
  return (<>
    <h3>New purchase order</h3>
    <form onSubmit={create}>
      <label>Feed mill<select value={head.mill} onChange={(e) => setHead({ ...head, mill: e.target.value })}><option value="">None</option>{mills.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
      <label>Expected on<input type="date" value={head.expected_on} onChange={(e) => setHead({ ...head, expected_on: e.target.value })} /></label>
      <label>Notes<input value={head.notes} onChange={(e) => setHead({ ...head, notes: e.target.value })} /></label>
    </form>
    <form onSubmit={create}>
      {lines.map((l, i) => (
        <span key={i} style={{ display: "contents" }}>
          <label>Product<select required={i === 0} value={l.product} onChange={(e) => setLine(i, "product", e.target.value)}><option value="">Choose</option>{products.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
          <label>Quantity<input type="number" step="0.01" value={l.quantity} onChange={(e) => setLine(i, "quantity", e.target.value)} /></label>
          <label>Cost each (KES)<input type="number" step="0.01" value={l.unit_cost} onChange={(e) => setLine(i, "unit_cost", e.target.value)} /></label>
        </span>
      ))}
      <Button type="button" variant="alt" onClick={() => setLines([...lines, { ...BLANK }])}>Add another product</Button>
      <Button>Create order</Button>
    </form>
    <Message m={m} />
    <div className="table-wrap"><table>
      <thead><tr><th>Order</th><th>Mill</th><th>Items</th><th>Total</th><th>Status</th><th /></tr></thead>
      <tbody>{orders.map((po) => (
        <tr key={po.id}><td>{po.reference}<div className="hint">{day(po.ordered_on)}{po.expected_on && `, expected ${po.expected_on}`}</div></td><td>{po.mill_name || "-"}</td>
          <td>{po.lines.map((l) => `${l.product_name} x ${l.quantity}`).join(", ")}</td><td>{kes(po.total)}</td><td><StatusTag status={po.status} /></td>
          <td>{po.status === "ORDERED" && <><Button onClick={() => receive(po)}>Receive</Button>{" "}<Button variant="alt" onClick={() => cancel(po)}>Cancel</Button></>}</td></tr>))}</tbody>
    </table></div>
  </>);
}
