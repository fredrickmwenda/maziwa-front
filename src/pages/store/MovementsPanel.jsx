import { useState } from "react";
import { useList } from "@/hooks";
import { day } from "@/utils/format";

const KIND = { OPENING: "Opening stock", PURCHASE: "Purchase received", SALE_CREDIT: "Credit sale", SALE_CASH: "Cash sale", ADJUSTMENT: "Adjustment", STOCKTAKE: "Stock take" };

/** Every change to stock, so the count can always be explained. */
export default function MovementsPanel() {
  const [product, setProduct] = useState("");
  const [products] = useList("products/");
  const [rows] = useList(`stock-movements/${product ? `?product=${product}` : ""}`);
  return (<>
    <form><label>Product<select value={product} onChange={(e) => setProduct(e.target.value)}><option value="">All products</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label></form>
    <div className="table-wrap"><table><thead><tr><th>Date</th><th>Product</th><th>What</th><th>Change</th><th>Balance</th><th>Reference</th></tr></thead>
      <tbody>{rows.map((r) => <tr key={r.id}><td>{day(r.created)}</td><td>{r.product_name}</td><td>{KIND[r.kind] || r.kind}</td>
        <td>{Number(r.quantity) > 0 ? "+" : ""}{r.quantity}</td><td>{r.balance_after}</td><td className="hint">{r.reference}</td></tr>)}</tbody></table></div>
  </>);
}
