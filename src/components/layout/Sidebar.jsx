import { Logo } from "@/components/ui";
import { href } from "@/app/nav";

/** Grouped navigation. On phones it slides in over the page. */
export default function Sidebar({ groups, activeKey, auth, open, onClose }) {
  const { me, isPlatform } = auth;
  return (
    <>
      <aside className={`sidebar${open ? " open" : ""}`} aria-label="Main navigation">
        <a className="brand" href={href("home")} onClick={onClose}><Logo /></a>
        {!isPlatform && <div className="side-dairy">{me.org.name}</div>}
        <nav>
          {groups.map(([name, items]) => (
            <div key={name}>
              <div className="side-group">{name}</div>
              {items.map((r) => {
                const badge = r.badge?.(auth);
                return (
                  <a key={r.key} href={href(r.key)} onClick={onClose} className={`side-link${r.key === activeKey ? " active" : ""}`}
                    aria-current={r.key === activeKey ? "page" : undefined}>
                    <span className="nav-icon" aria-hidden="true">{r.icon}</span>
                    <span>{r.label(auth)}</span>
                    {badge ? <span className="badge">{badge}</span> : null}
                  </a>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>
      {open && <div className="scrim" onClick={onClose} />}
    </>
  );
}
