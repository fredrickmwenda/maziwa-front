import { useState } from "react";
import ExportButtons from "@/components/common/ExportButtons";
import { download } from "@/api";
import { useList } from "@/hooks";
import { Button } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";

export default function ExportsPage() {
  const { can, isFarmer: k } = useAuth();
  const [rng, setRng] = useState({});
  const [farmer, setFarmer] = useState("");
  const [err, setErr] = useState();
  const [farmers] = useList(!k && can("payments.view") && can("farmers.view") ? "farmers/" : null);
  const params = (rng.start ? `&start=${rng.start}` : "") + (rng.end ? `&end=${rng.end}` : "");
  const sets = [["farmers", "Farmers", "farmers.view"], ["milk", "Milk records", "milk.view"], ["payments", "Farmer payments", "payments.view"],
    ["credit", "Feed on credit", "store.view"], ["credit-payments", "Credit repayments", "store.view"], ["advances", "Advances and loans", "advances.view"],
    ["health", "Animal health records", "herd.view"], ["sales", "Milk sales", "sales.view"], ["stock-movements", "Stock movements", "store.manage"],
    ["expenses", "Expenses", "expenses.view"], ...(k ? [] : [["payroll", "Payroll", null]])].filter(([, , p]) => !p || can(p));
  const canStatement = k || can("payments.view");
  const statement = () => {
    const path = k ? "reports/statement/" : `reports/statement/${farmer}/`;
    if (!k && !farmer) return setErr("Choose a farmer first.");
    download(`${path}?${params.slice(1)}`, "statement.pdf").then(() => setErr(null)).catch((e) => setErr(e.message));
  };
  return (<>
    <h3>Dates</h3>
    <form>
      <label>From<input type="date" onChange={(e) => setRng({ ...rng, start: e.target.value })} /></label>
      <label>To<input type="date" onChange={(e) => setRng({ ...rng, end: e.target.value })} /></label>
    </form>
    {canStatement && (<>
      <h3>{k ? "My statement" : "Farmer statement"}</h3>
      <p className="hint">One PDF with milk delivered, rejected milk, quality bonus, feed taken on credit, advances, deductions and net pay.</p>
      <form onSubmit={(e) => { e.preventDefault(); statement(); }}>
        {!k && <label>Farmer<select value={farmer} onChange={(e) => setFarmer(e.target.value)}><option value="">Choose</option>{farmers.map((x) => <option key={x.id} value={x.id}>{x.member_no} {x.full_name}</option>)}</select></label>}
        <Button>Download statement (PDF)</Button>
      </form>
    </>)}
    <h3>Export your data</h3>
    <div className="table-wrap"><table><thead><tr><th>Data</th><th>Download</th></tr></thead>
      <tbody>{sets.map(([d, l]) => <tr key={d}><td>{l}</td><td><ExportButtons dataset={d} params={params} /></td></tr>)}
        {can("team.manage") && <tr><td><b>Everything (one ZIP of CSV files)</b><div className="hint">Your complete records, for your own backup.</div></td>
          <td><Button onClick={() => download(`export/all/?fmt=zip${params}`, "all-data.zip").catch((e) => setErr(e.message))}>Download ZIP</Button></td></tr>}
      </tbody></table></div>
    {err && <p className="err">{err}</p>}
  </>);
}
