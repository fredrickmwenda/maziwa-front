import { href } from "@/app/nav";

/** Thumb-reach navigation on phones: four pinned screens and a More button that opens the full menu. */
export default function BottomNav({ items, activeKey, auth, onMore }) {
  return (
    <nav className="bottom-nav" aria-label="Quick navigation">
      {items.map((r) => {
        const badge = r.badge?.(auth);
        return (
          <a key={r.key} href={href(r.key)} className={r.key === activeKey ? "active" : ""} aria-current={r.key === activeKey ? "page" : undefined}>
            <span className="nav-icon" aria-hidden="true">{r.icon}</span>
            <span>{r.label(auth)}</span>
            {badge ? <span className="badge">{badge}</span> : null}
          </a>
        );
      })}
      <button type="button" onClick={onMore}><span className="nav-icon" aria-hidden="true">{"\u2630"}</span><span>More</span></button>
    </nav>
  );
}
