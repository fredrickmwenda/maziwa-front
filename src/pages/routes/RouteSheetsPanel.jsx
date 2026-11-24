import { useState } from "react";
import { api, download } from "@/api";
import { useList } from "@/hooks";
import { today } from "@/utils/format";
import { Button, Message } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import SheetEditor from "./SheetEditor";

/** One sheet per route per milking: print it, record it, then receive it at the centre and compare the litres. */
export default function RouteSheetsPanel() {
  const { can } = useAuth();
  const manage = can("routes.manage");
  const [date, setDate] = useState(today());
  const [session, setSession] = useState("AM");
  const [trips, load] = useList(`route-trips/?date=${date}&session=${session}`);
  const [routes] = useList("routes/");
  const [route, setRoute] = useState("");
  const [editing, setEditing] = useState(null);
  const [m, setM] = useState();
  const run = async (fn) => { try { await fn(); } catch (er) { setM({ err: 1, text: er.message }); } };
  const openAll = () => run(async () => { const r = await api("route-trips/open_day/", "POST", { date, session }); setM({ text: `${r.opened} new sheet(s) opened.` }); load(); });
  const openOne = () => run(async () => { await api("route-trips/", "POST", { route, date, session }); setM({ text: "Sheet opened." }); load(); });
  const receive = (t) => {
    const litres = prompt(`Litres measured at the centre for ${t.route_name} (collected ${t.accepted})`);
    if (litres === null || litres === "") return;
    const temperature = prompt("Milk temperature in °C (optional)") || "";
    run(async () => { await api(`route-trips/${t.id}/receive/`, "POST", { received_litres: litres, temperature }); setM({ text: "Sheet received." }); load(); });
  };
  const print = (t) => download(`route-trips/${t.id}/sheet/`, `route-sheet-${t.route_name}-${t.date}.pdf`).catch((e) => setM({ err: 1, text: e.message }));
  const current = trips.find((t) => t.id === editing);
  return (<>
    <form>
      <label>Date<input type="date" value={date} onChange={(e) => { setDate(e.target.value); setEditing(null); }} /></label>
      <label>Session<select value={session} onChange={(e) => { setSession(e.target.value); setEditing(null); }}><option value="AM">Morning</option><option value="PM">Evening</option></select></label>
      {manage && <Button type="button" onClick={openAll}>Open sheets for all routes</Button>}
      {manage && <label>Or one route<select value={route} onChange={(e) => setRoute(e.target.value)}><option value="">Choose</option>{routes.filter((r) => r.is_active).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>}
      {manage && route && <Button type="button" variant="alt" onClick={openOne}>Open sheet</Button>}
    </form>
    <Message m={m} />
    <table>
      <thead><tr><th>Route</th><th>Centre</th><th>Transporter</th><th>Farmers</th><th>Collected (accepted L)</th><th>Received at centre</th><th>Difference</th><th>Status</th><th /></tr></thead>
      <tbody>{trips.map((t) => (
        <tr key={t.id}><td>{t.route_name}</td><td>{t.centre_name || "-"}</td><td>{t.transporter_name || "-"}{t.vehicle_reg && <div className="hint">{t.vehicle_reg}</div>}</td>
          <td>{t.farmers}</td><td>{t.accepted}</td><td>{t.received_litres ?? "-"}{t.temperature && <div className="hint">{t.temperature} °C</div>}</td>
          <td>{t.difference === null ? "-" : <span className={Number(t.difference_pct) < -1 ? "tag bad" : "tag good"}>{t.difference} L ({t.difference_pct}%)</span>}</td>
          <td>{t.status === "RECEIVED" ? "Received" : "Open"}</td>
          <td><Button variant="alt" onClick={() => setEditing(t.id)}>{t.status === "OPEN" && can("milk.record") ? "Record" : "View"}</Button>{" "}
            <Button variant="alt" onClick={() => print(t)}>Print</Button>{" "}
            {manage && t.status === "OPEN" && <Button onClick={() => receive(t)}>Receive</Button>}</td></tr>))}</tbody>
    </table>
    {trips.length === 0 && <p className="hint">No sheets for this day yet.{manage && " Open them above."}</p>}
    {current && <SheetEditor key={`${current.id}-${current.status}`} trip={current} onClose={() => setEditing(null)} onSaved={load} />}
  </>);
}
