import { useState } from "react";
import { api } from "@/api";
import { useForm, useList } from "@/hooks";
import { Button, Message } from "@/components/ui";
import { useDialogs } from "@/context/DialogContext";

/** Fat / protein bonus and penalty tiers that adjust the price per litre. */
export default function QualityTiers() {
  const dlg = useDialogs();
  const [tiers, load] = useList("quality-tiers/");
  const [f, set] = useForm({ metric: "FAT" });
  const [m, setM] = useState();
  const add = async (e) => {
    e.preventDefault();
    try { await api("quality-tiers/", "POST", f); e.target.reset(); setM({ text: "Tier saved" }); load(); }
    catch (er) { setM({ err: 1, text: er.message }); }
  };
  const del = async (id) => {
    if (!(await dlg.confirm({ title: "Delete this quality tier?", message: "Future payments will no longer use it.", confirmText: "Delete", danger: true }))) return;
    try { await api(`quality-tiers/${id}/`, "DELETE"); load(); } catch (er) { setM({ err: 1, text: er.message }); }
  };
  return (<>
    <h3>Quality bonuses</h3>
    <p className="hint">When fat or protein reaches a level, that many shillings per litre are added to the base price (use a minus for a penalty).
      The highest tier reached counts. Example: fat 3.5% gives +1.00, fat 4.0% gives +2.50, fat below 3.2% gives -1.00 with a tier at 0.</p>
    <form onSubmit={add}>
      <label>Measure<select value={f.metric} onChange={set("metric")}><option value="FAT">Fat %</option><option value="PROTEIN">Protein %</option></select></label>
      <label>From (%)<input required type="number" step="0.01" onChange={set("min_value")} /></label>
      <label>Bonus per litre (KES)<input required type="number" step="0.01" onChange={set("bonus_per_litre")} /></label>
      <Button>Add tier</Button>
    </form>
    <Message m={m} />
    <div className="table-wrap"><table><thead><tr><th>Measure</th><th>From</th><th>Per litre</th><th /></tr></thead>
      <tbody>{tiers.map((t) => <tr key={t.id}><td>{t.metric === "FAT" ? "Fat" : "Protein"}</td><td>{t.min_value}%</td><td>{t.bonus_per_litre}</td>
        <td><Button variant="alt" onClick={() => del(t.id)}>Delete</Button></td></tr>)}</tbody></table></div>
  </>);
}
