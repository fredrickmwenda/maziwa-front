import { api } from "@/api";
import { useForm, useList } from "@/hooks";
import { kes, today } from "@/utils/format";
import { Button } from "@/components/ui";
import QualityTiers from "./QualityTiers";

export default function RatesPage() {
  const [rows, load] = useList("rates/");
  const [f, set] = useForm({ effective_from: today() });
  const add = async (e) => { e.preventDefault(); await api("rates/", "POST", f); load(); };
  return (<>
    <h3>Base milk price</h3>
    <form onSubmit={add}>
      <label>Price per litre (KES)<input required type="number" step="0.01" onChange={set("price_per_litre")} /></label>
      <label>Effective from<input type="date" value={f.effective_from} onChange={set("effective_from")} /></label>
      <Button>Set price</Button>
    </form>
    <div className="table-wrap"><table><thead><tr><th>From</th><th>Price</th></tr></thead>
      <tbody>{rows.map((r) => <tr key={r.id}><td>{r.effective_from}</td><td>{kes(r.price_per_litre)}</td></tr>)}</tbody></table></div>
    <QualityTiers />
  </>);
}
