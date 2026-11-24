export default function StatCard({ label, children }) {
  return (
    <div className="stat">
      {label}
      <b>{children}</b>
    </div>
  );
}
