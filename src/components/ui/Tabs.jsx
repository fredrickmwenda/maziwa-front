/** Tab strip inside a page. tabs: [[key, label], ...] */
export default function Tabs({ tabs, active, onChange }) {
  return (
    <div className="subtabs">
      {tabs.map(([key, label]) => (
        <button key={key} type="button" className={active === key ? "on" : ""} onClick={() => onChange(key)}>{label}</button>
      ))}
    </div>
  );
}
