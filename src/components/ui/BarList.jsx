/** Simple horizontal bar chart. items: [{ label, value }]; negative values are drawn in red. */
export default function BarList({ items, unit = "" }) {
  if (!items?.length) return null;
  const max = Math.max(...items.map((i) => Math.abs(Number(i.value))), 1);
  return (
    <div className="bars">
      {items.map((i) => {
        const v = Number(i.value);
        return (
          <div key={i.label} className="bar-row">
            <span className="bar-label">{i.label}</span>
            <span className="bar-track"><span className={v < 0 ? "bar neg" : "bar"} style={{ width: `${(Math.abs(v) / max) * 100}%` }} /></span>
            <span className="bar-value">{v.toLocaleString()}{unit}</span>
          </div>
        );
      })}
    </div>
  );
}
