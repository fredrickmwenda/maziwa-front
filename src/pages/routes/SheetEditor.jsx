import { useEffect, useState } from "react";
import { api } from "@/api";
import { Button, Message } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";

/** Type in what the transporter wrote on the paper sheet: one row per farmer on the route. */
export default function SheetEditor({ trip, onClose, onSaved }) {
  const { can } = useAuth();
  const [lines, setLines] = useState(null);
  const [vals, setVals] = useState({});
  const [m, setM] = useState();
  const locked = trip.status === "RECEIVED" || !can("milk.record");

  useEffect(() => {
    api(`route-trips/${trip.id}/lines/`).then((ls) => {
      setLines(ls);
      setVals(Object.fromEntries(ls.filter((l) => l.collection).map((l) => [l.farmer, {
        litres: l.collection.litres, fat_percent: l.collection.fat_percent ?? "", protein_percent: l.collection.protein_percent ?? "",
        rejected_litres: Number(l.collection.rejected_litres) > 0 && l.collection.alcohol_passed ? l.collection.rejected_litres : "",
        failed: !l.collection.alcohol_passed }])));
    }).catch((e) => setM({ err: 1, text: e.message }));
  }, [trip.id]);

  const set = (id, k, v) => setVals((x) => ({ ...x, [id]: { ...x[id], [k]: v } }));
  const total = Object.values(vals).reduce((t, v) => t + Number(v.litres || 0), 0);
  const save = async () => {
    const rows = lines.map((l) => {
      const v = vals[l.farmer] || {};
      return { farmer: l.farmer, litres: v.litres, fat_percent: v.fat_percent, protein_percent: v.protein_percent,
        alcohol_passed: !v.failed, rejected_litres: v.failed ? undefined : (v.rejected_litres || 0) };
    });
    try { const r = await api(`route-trips/${trip.id}/record/`, "POST", { rows }); setM({ text: `${r.saved} delivery(ies) saved. Farmers were notified.` }); onSaved(); }
    catch (er) { setM({ err: 1, text: er.message }); }
  };
  if (!lines) return <Message m={m} />;
  return (<>
    <h3>{trip.route_name}: {trip.date} {trip.session_label} {trip.status === "RECEIVED" && <span className="tag good">received, locked</span>}</h3>
    <div className="table-wrap"><table>
      <thead><tr><th>No.</th><th>Farmer</th><th>Litres</th><th>Fat %</th><th>Protein %</th><th>Rejected L</th><th>Failed alcohol</th></tr></thead>
      <tbody>{lines.map((l) => {
        const v = vals[l.farmer] || {};
        return (<tr key={l.farmer}><td>{l.member_no}</td><td>{l.name}{!l.on_route && <span className="hint"> (not on this route)</span>}</td>
          <td><input type="number" step="0.01" disabled={locked} value={v.litres ?? ""} onChange={(e) => set(l.farmer, "litres", e.target.value)} /></td>
          <td><input type="number" step="0.01" disabled={locked} value={v.fat_percent ?? ""} onChange={(e) => set(l.farmer, "fat_percent", e.target.value)} /></td>
          <td><input type="number" step="0.01" disabled={locked} value={v.protein_percent ?? ""} onChange={(e) => set(l.farmer, "protein_percent", e.target.value)} /></td>
          <td><input type="number" step="0.01" disabled={locked || v.failed} value={v.rejected_litres ?? ""} onChange={(e) => set(l.farmer, "rejected_litres", e.target.value)} /></td>
          <td><input type="checkbox" disabled={locked} checked={!!v.failed} onChange={(e) => set(l.farmer, "failed", e.target.checked)} /></td></tr>);
      })}
        <tr><td /><td><b>Total delivered</b></td><td><b>{total.toFixed(2)}</b></td><td colSpan={4} /></tr>
      </tbody>
    </table></div>
    {lines.length === 0 && <p className="hint">No farmers are on this route yet. Assign farmers to it on the Farmers screen.</p>}
    <Message m={m} />
    {!locked && <Button onClick={save}>Save sheet</Button>}{" "}
    <Button variant="alt" onClick={onClose}>Close</Button>
  </>);
}
