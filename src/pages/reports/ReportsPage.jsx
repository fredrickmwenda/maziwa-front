import { useEffect, useState } from "react";
import { api, download } from "@/api";
import { BarList, Button, StatCard, Tabs } from "@/components/ui";

const REPORTS = [
  ["financial", "Profit and loss"], ["financial-trend", "Monthly summary"], ["litres-by-route", "Daily litres by route"], ["route-sheets", "Route sheets"], ["centres", "Centres"], ["transporters", "Transporters"],
  ["suppliers", "Top and bottom suppliers"], ["credit-exposure", "Credit exposure"],
];
const needsDates = (name) => name !== "financial-trend" && name !== "credit-exposure";
const fmt = (v) => (v === null || v === undefined ? "-" : typeof v === "number" ? v.toLocaleString() : String(v));

export default function ReportsPage() {
  const [name, setName] = useState("financial");
  const [p, setP] = useState({});
  const [data, setData] = useState(null);
  const [err, setErr] = useState();
  const qs = new URLSearchParams(Object.entries(p).filter(([, v]) => v)).toString();

  useEffect(() => {
    setErr(null);
    api(`reports/${name}/?${qs}`).then(setData).catch((e) => { setData(null); setErr(e.message); });
  }, [name, qs]);

  const get = (kind) => download(`reports/${name}/?fmt=${kind}&${qs}`, `${name}.${kind}`).catch((e) => setErr(e.message));
  return (<>
    <Tabs tabs={REPORTS} active={name} onChange={(k) => { setName(k); setData(null); }} />
    <form>
      {needsDates(name) && (<>
        <label>Month<input type="month" value={p.month || ""} onChange={(e) => setP({ month: e.target.value })} /></label>
        <label>or from<input type="date" value={p.start || ""} onChange={(e) => setP({ start: e.target.value, end: p.end })} /></label>
        <label>to<input type="date" value={p.end || ""} onChange={(e) => setP({ start: p.start, end: e.target.value })} /></label>
      </>)}
      {name === "financial-trend" && <label>Months<input type="number" min="2" max="24" placeholder="6" onChange={(e) => setP({ months: e.target.value })} /></label>}
      {name === "suppliers" && <label>Top / bottom how many<input type="number" min="1" placeholder="5" onChange={(e) => setP({ ...p, limit: e.target.value })} /></label>}
      <Button type="button" variant="alt" onClick={() => get("csv")}>CSV</Button>
      <Button type="button" variant="alt" onClick={() => get("pdf")}>PDF</Button>
    </form>
    {err && <p className="err">{err}</p>}
    {data && (<>
      <h3>{data.title}{data.period?.[0] && ` (${data.period[0]} to ${data.period[1]})`}</h3>
      <div className="stats">{Object.entries(data.summary).map(([k, v]) => <StatCard key={k} label={k}>{v === null ? "-" : fmt(Number.isNaN(Number(v)) ? v : Number(v))}</StatCard>)}</div>
      <BarList items={data.chart} />
      <div className="table-wrap"><table>
        <thead><tr>{data.headers.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{data.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{fmt(c)}</td>)}</tr>)}</tbody>
      </table></div>
    </>)}
  </>);
}
