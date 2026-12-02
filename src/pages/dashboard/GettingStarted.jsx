import { useState } from "react";
import { href } from "@/app/nav";
import { useList } from "@/hooks";
import { Button } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";

/** First-run checklist for a new dairy owner. Ticks itself off and can be dismissed. */
export default function GettingStarted() {
  const { me, can } = useAuth();
  const key = `gs-hide-${me.org.slug}`;
  const [hidden, setHidden] = useState(() => localStorage.getItem(key) === "1");
  const [products] = useList(!hidden && can("store.view") ? "products/" : null);
  const [routes] = useList(!hidden && can("routes.view") ? "routes/" : null);
  if (hidden || !can("team.manage")) return null;

  const steps = [
    { done: Number(me.rate) > 0, label: "Set the milk price", to: "rates", show: can("rates.manage") },
    { done: me.org.farmers_used > 0, label: "Register your farmers", to: "farmers", show: can("farmers.manage") },
    { done: routes.length > 0, label: "Create a collection route (optional)", to: "routes", show: can("routes.manage") },
    { done: products.length > 0, label: "Stock the feed store", to: "store", show: can("store.manage") },
    { done: Number(me.litres_month) > 0 || Number(me.litres_today) > 0, label: "Record the first milk delivery", to: "milk", show: can("milk.record") },
  ].filter((s) => s.show);
  const done = steps.filter((s) => s.done).length;
  if (!steps.length || done === steps.length) return null;

  return (
    <section className="checklist" aria-label="Getting started">
      <div className="checklist-head">
        <h3 style={{ margin: 0 }}>Get your dairy set up ({done} of {steps.length})</h3>
        <Button variant="alt" onClick={() => { localStorage.setItem(key, "1"); setHidden(true); }}>Hide</Button>
      </div>
      <div className="progress" role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={steps.length}><span style={{ width: `${(done / steps.length) * 100}%` }} /></div>
      <ul className="steps">
        {steps.map((s) => (
          <li key={s.to} className={s.done ? "done" : ""}>
            <span className="dot" aria-hidden="true">{s.done ? "\u2713" : ""}</span>
            <a href={href(s.to)}>{s.label}</a>
          </li>
        ))}
      </ul>
    </section>
  );
}
