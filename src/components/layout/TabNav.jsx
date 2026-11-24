export default function TabNav({ routes, auth, active, onSelect }) {
  return (
    <nav>
      {routes.map((r) => (
        <button key={r.key} className={active === r.key ? "on" : ""} onClick={() => onSelect(r.key)}>
          {r.label(auth)}
        </button>
      ))}
    </nav>
  );
}
