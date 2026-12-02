import { useState } from "react";
import { api } from "@/api";
import { useList } from "@/hooks";
import { day, kes } from "@/utils/format";
import { Button, Message } from "@/components/ui";

/** Count what is on the shelf; differences are posted as stock adjustments. */
export default function StockTakePanel() {
  const [products, reloadP] = useList("products/");
  const [takes, load] = useList("stock-takes/");
  const [counts, setCounts] = useState({});
  const [notes, setNotes] = useState("");
  const [m, setM] = useState();
  const save = async () => {
    const lines = Object.entries(counts).filter(([, v]) => v !== "").map(([product, counted_qty]) => ({ product, counted_qty }));
    try {
      const st = await api("stock-takes/", "POST", { notes, lines });
      setM({ text: `Stock take saved. Net difference: ${kes(st.total_variance_value)}.` });
      setCounts({}); setNotes(""); load(); reloadP();
    } catch (er) { setM({ err: 1, text: er.message }); }
  };
  return (<>
    <h3>Count the stock</h3>
    <p className="hint">Enter what you counted. Leave a product blank to skip it.</p>
    <div className="table-wrap"><table>
      <thead><tr><th>Product</th><th>System says</th><th>Counted</th><th>Difference</th></tr></thead>
      <tbody>{products.map((p) => {
        const c = counts[p.id];
        const diff = c === undefined || c === "" ? null : Number(c) - Number(p.stock_qty);
        return (<tr key={p.id}><td>{p.name}</td><td>{p.stock_qty} {p.unit}</td>
          <td><input type="number" step="0.01" value={c ?? ""} onChange={(e) => setCounts({ ...counts, [p.id]: e.target.value })} /></td>
          <td>{diff === null ? "" : <span className={diff === 0 ? "tag good" : "tag bad"}>{diff > 0 ? "+" : ""}{diff}</span>}</td></tr>);
      })}</tbody>
    </table></div>
    <form onSubmit={(e) => { e.preventDefault(); save(); }}>
      <label>Notes<input value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
      <Button>Save stock take</Button>
    </form>
    <Message m={m} />
    <h3>Past stock takes</h3>
    <div className="table-wrap"><table><thead><tr><th>Date</th><th>Products counted</th><th>Value of differences</th><th>Notes</th></tr></thead>
      <tbody>{takes.map((t) => <tr key={t.id}><td>{day(t.created)}</td><td>{t.lines.length}</td><td>{kes(t.total_variance_value)}</td><td>{t.notes}</td></tr>)}</tbody></table></div>
  </>);
}
