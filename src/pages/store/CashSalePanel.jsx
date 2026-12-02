import { useState } from "react";
import { api, download } from "@/api";
import { useList } from "@/hooks";
import { day, kes } from "@/utils/format";
import { Button, Message } from "@/components/ui";

/** Over-the-counter sale paid now, next to credit orders. Prints a receipt. */
export default function CashSalePanel() {
  const [products, reloadP] = useList("products/");
  const [sales, load] = useList("cash-sales/");
  const [farmers] = useList("farmers/");
  const [head, setHead] = useState({ customer_name: "", farmer: "", method: "CASH", reference: "" });
  const [lines, setLines] = useState([{ product: "", quantity: "" }]);
  const [m, setM] = useState();
  const price = (id) => Number(products.find((p) => String(p.id) === String(id))?.price || 0);
  const total = lines.reduce((t, l) => t + price(l.product) * Number(l.quantity || 0), 0);
  const setLine = (i, k, v) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, [k]: v } : l)));
  const sell = async (e) => {
    e.preventDefault();
    try {
      const s = await api("cash-sales/", "POST", { ...head, lines: lines.filter((l) => l.product) });
      setM({ text: `Sale ${s.receipt_no} saved: ${kes(s.total)}.`, receipt: s.id });
      setLines([{ product: "", quantity: "" }]); setHead({ customer_name: "", farmer: "", method: "CASH", reference: "" }); load(); reloadP();
    } catch (er) { setM({ err: 1, text: er.message }); }
  };
  const receipt = (id, no) => download(`cash-sales/${id}/receipt/`, `receipt-${no}.pdf`).catch((e) => setM({ err: 1, text: e.message }));
  return (<>
    <h3>New cash sale</h3>
    <form onSubmit={sell}>
      <label>Customer<input placeholder="walk-in" value={head.customer_name} onChange={(e) => setHead({ ...head, customer_name: e.target.value })} /></label>
      <label>Or a member<select value={head.farmer} onChange={(e) => setHead({ ...head, farmer: e.target.value })}><option value="">-</option>{farmers.map((x) => <option key={x.id} value={x.id}>{x.member_no} {x.full_name}</option>)}</select></label>
      <label>Paid by<select value={head.method} onChange={(e) => setHead({ ...head, method: e.target.value })}><option value="CASH">Cash</option><option value="MPESA">M-Pesa</option></select></label>
      <label>M-Pesa code / reference<input value={head.reference} onChange={(e) => setHead({ ...head, reference: e.target.value })} /></label>
      {lines.map((l, i) => (
        <span key={i} style={{ display: "contents" }}>
          <label>Product<select required={i === 0} value={l.product} onChange={(e) => setLine(i, "product", e.target.value)}><option value="">Choose</option>
            {products.map((x) => <option key={x.id} value={x.id}>{x.name} ({kes(x.price)}, {x.stock_qty} left)</option>)}</select></label>
          <label>Quantity<input type="number" step="0.01" value={l.quantity} onChange={(e) => setLine(i, "quantity", e.target.value)} /></label>
        </span>
      ))}
      <Button type="button" variant="alt" onClick={() => setLines([...lines, { product: "", quantity: "" }])}>Add item</Button>
      <Button>Sell {total > 0 && kes(total)}</Button>
    </form>
    <Message m={m} />
    {m?.receipt && <Button variant="alt" onClick={() => receipt(m.receipt, "latest")}>Print receipt</Button>}
    <h3>Recent cash sales</h3>
    <div className="table-wrap"><table><thead><tr><th>Receipt</th><th>Date</th><th>Customer</th><th>Items</th><th>Total</th><th /></tr></thead>
      <tbody>{sales.map((s) => (
        <tr key={s.id}><td>{s.receipt_no}</td><td>{day(s.created)}</td><td>{s.customer_name || "Walk-in"}</td>
          <td>{s.lines.map((l) => `${l.product_name} x ${l.quantity}`).join(", ")}</td><td>{kes(s.total)}</td>
          <td><Button variant="alt" onClick={() => receipt(s.id, s.receipt_no)}>Receipt</Button></td></tr>))}</tbody></table></div>
  </>);
}
