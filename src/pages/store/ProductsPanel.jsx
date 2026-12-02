import { useState } from "react";
import { api } from "@/api";
import { useForm, useList } from "@/hooks";
import { day, kes } from "@/utils/format";
import { FEED_TYPES } from "@/constants";
import { Button, Message } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { useDialogs } from "@/context/DialogContext";
import CreditRepayment from "./CreditRepayment";

export default function ProductsPanel() {
  const dlg = useDialogs();
  const { can, isFarmer: k } = useAuth();
  const manage = can("store.manage"), sell = can("orders.create");
  const [products, reloadP] = useList("products/");
  const [orders, reloadO] = useList("orders/");
  const [mills, reloadM] = useList("mills/");
  const [farmers] = useList((sell || can("credit.collect")) && !k ? "farmers/" : null);
  const [f, set] = useForm(); const [m, setM] = useState();
  const [p, setP, resetP] = useForm({ feed_type: "DAIRY_MEAL" });
  const [ml, setMl, resetMl] = useForm();
  const [mk, setMk] = useState({ percent: "" });
  const [hist, setHist] = useState(null);
  const wrap = (fn) => async (e) => { e?.preventDefault?.(); try { await fn(e); } catch (er) { setM({ err: 1, text: er.message }); } };
  const order = wrap(async () => { await api("orders/", "POST", f); setM({ text: "Order placed on credit at today's price. It will be deducted from the milk payment." }); reloadO(); reloadP(); });
  const addProduct = wrap(async (e) => { await api("products/", "POST", p); e.target.reset(); resetP({ feed_type: "DAIRY_MEAL" }); reloadP(); });
  const addMill = wrap(async (e) => { await api("mills/", "POST", ml); e.target.reset(); resetMl({}); reloadM(); });
  const changePrice = async (x) => {
    const r = await dlg.ask({ title: `New price for ${x.name}`, message: `Now ${kes(x.price)} per ${x.unit}. Earlier credit orders keep their old price.`, confirmText: "Set price",
      fields: [{ name: "price", label: "New market price (KES)", type: "number", step: "0.01", defaultValue: x.price, required: true }] });
    if (!r) return;
    const price = r.price;
    try { await api(`products/${x.id}/set_price/`, "POST", { price }); reloadP(); setM({ text: `${x.name} price updated. Earlier credit orders keep their old price.` }); }
    catch (er) { setM({ err: 1, text: er.message }); }
  };
  const restock = async (x) => {
    const r = await dlg.ask({ title: `Change stock: ${x.name}`, message: `In stock: ${x.stock_qty} ${x.unit}. Use a minus number to write off damaged or lost stock.`, confirmText: "Update stock",
      fields: [{ name: "delta", label: `Quantity to add (${x.unit})`, type: "number", step: "0.01", required: true }] });
    if (!r || !Number(r.delta)) return;
    const delta = r.delta;
    try { await api(`products/${x.id}/adjust/`, "POST", { delta: Number(delta), note: Number(delta) < 0 ? "Write-off" : "Stock added" }); reloadP(); }
    catch (er) { setM({ err: 1, text: er.message }); }
  };
  const showHist = async (x) => setHist({ name: x.name, rows: await api(`products/${x.id}/prices/`) });
  const reprice = wrap(async () => {
    const r = await api("products/reprice/", "POST", { ...mk, percent: Number(mk.percent) });
    setM({ text: `${r.updated} product price(s) updated.` }); reloadP();
  });
  return (<>
    <h3>Animal feed and products</h3>
    {products.some((x) => x.low_stock) && <p className="warn">Low stock: {products.filter((x) => x.low_stock).map((x) => `${x.name} (${x.stock_qty} ${x.unit})`).join(", ")}</p>}
    <div className="table-wrap"><table>
      <thead><tr><th>Product</th><th>Feed type</th><th>Feed mill</th><th>Price now</th><th>In stock</th>{manage && <th />}</tr></thead>
      <tbody>{products.map((x) => (
        <tr key={x.id}><td>{x.name}</td><td>{x.feed_type_label}</td><td>{x.mill_name || "-"}</td>
          <td>{kes(x.price)} / {x.unit}<div className="hint">updated {day(x.price_updated)}</div></td><td>{x.stock_qty}{x.low_stock && <span className="tag bad"> low</span>}</td>
          {manage && <td><Button variant="alt" onClick={() => changePrice(x)}>Set price</Button>{" "}
            <Button variant="alt" onClick={() => restock(x)}>Add stock</Button>{" "}
            <Button variant="alt" onClick={() => showHist(x)}>History</Button></td>}
        </tr>))}</tbody>
    </table></div>
    {hist && (<>
      <h4>Price history: {hist.name} <Button variant="alt" onClick={() => setHist(null)}>Close</Button></h4>
      <div className="table-wrap"><table><thead><tr><th>Date</th><th>Price</th><th>Note</th></tr></thead>
        <tbody>{hist.rows.map((h) => <tr key={h.id}><td>{day(h.effective_from)}</td><td>{kes(h.price)}</td><td>{h.note}</td></tr>)}</tbody></table></div>
    </>)}
    {manage && (<>
      <h3>Feed mills (suppliers)</h3>
      <form onSubmit={addMill}>
        <label>Mill name<input required onChange={setMl("name")} /></label>
        <label>Location<input onChange={setMl("location")} /></label>
        <label>Phone<input onChange={setMl("phone")} /></label>
        <Button>Add mill</Button>
      </form>
      {mills.length > 0 && <p className="hint">Mills: {mills.map((x) => x.name).join(", ")}</p>}
      <h3>Add product</h3>
      <form onSubmit={addProduct}>
        <label>Name<input required placeholder="e.g. Dairy meal 70kg" onChange={setP("name")} /></label>
        <label>Feed type<select value={p.feed_type} onChange={setP("feed_type")}>{FEED_TYPES.map(([c, l]) => <option key={c} value={c}>{l}</option>)}</select></label>
        <label>Feed mill<select onChange={setP("mill")}><option value="">None</option>{mills.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
        <label>Unit<input placeholder="bag, kg, bale" onChange={setP("unit")} /></label>
        <label>Price<input required type="number" step="0.01" onChange={setP("price")} /></label>
        <label>Stock<input required type="number" step="0.01" onChange={setP("stock_qty")} /></label>
        <label>Reorder level<input type="number" step="0.01" placeholder="alert at or below" onChange={setP("reorder_level")} /></label>
        <Button>Add product</Button>
      </form>
      <h3>Market price change</h3>
      <form onSubmit={reprice}>
        <label>Change by % (negative to drop)<input required type="number" step="0.1" value={mk.percent} onChange={(e) => setMk({ ...mk, percent: e.target.value })} /></label>
        <label>Only this mill<select onChange={(e) => setMk({ ...mk, mill: e.target.value })}><option value="">All mills</option>{mills.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
        <label>Only this feed type<select onChange={(e) => setMk({ ...mk, feed_type: e.target.value })}><option value="">All types</option>{FEED_TYPES.map(([c, l]) => <option key={c} value={c}>{l}</option>)}</select></label>
        <Button>Apply new prices</Button>
      </form>
    </>)}
    {sell && (<>
      <h3>Take on credit</h3>
      <form onSubmit={order}>
        {!k && <label>Farmer<select required onChange={set("farmer")}><option value="">Choose</option>{farmers.map((x) => <option key={x.id} value={x.id}>{x.member_no} {x.full_name}</option>)}</select></label>}
        <label>Feed / product<select required onChange={set("product")}><option value="">Choose</option>
          {products.map((x) => <option key={x.id} value={x.id}>{x.name} ({x.feed_type_label}) {kes(x.price)}</option>)}</select></label>
        <label>Quantity<input required type="number" step="0.01" onChange={set("quantity")} /></label>
        <Button>Order on credit</Button>
      </form>
    </>)}
    <Message m={m} />
    {(k || can("credit.collect")) && <CreditRepayment farmers={farmers} onDone={() => { reloadO(); }} />}
    <h3>Credit history</h3>
    <div className="table-wrap"><table>
      <thead><tr><th>Date</th><th>Feed</th><th>Type</th><th>Mill</th><th>Qty</th><th>Price</th><th>Total</th><th>Balance</th></tr></thead>
      <tbody>{orders.map((o) => (
        <tr key={o.id}><td>{day(o.created)}</td><td>{o.product_name}</td><td>{o.feed_type_label}</td><td>{o.mill_name || "-"}</td>
          <td>{o.quantity}</td><td>{kes(o.unit_price)}</td><td>{kes(o.total_cost)}</td><td>{kes(o.balance)}</td></tr>))}</tbody>
    </table></div>
  </>);
}
