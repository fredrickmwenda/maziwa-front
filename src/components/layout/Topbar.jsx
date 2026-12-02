import { Icon } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";

export default function Topbar({ title, onMenu, onPassword, onDairyChange }) {
  const { me, isPlatform, logout, switchDairy } = useAuth();
  const close = (e) => e.currentTarget.closest("details")?.removeAttribute("open");
  return (
    <header className="topbar">
      <button type="button" className="menu-btn" aria-label="Open menu" onClick={onMenu}><Icon name="menu" /></button>
      <h1>{title}</h1>
      {me.dairies.length > 1 && (
        <select aria-label="Switch dairy" value={me.org?.slug} onChange={(e) => { switchDairy(e.target.value); onDairyChange(); }}>
          {me.dairies.map((d) => <option key={d.slug} value={d.slug}>{d.name} ({d.role})</option>)}
        </select>
      )}
      <details className="account">
        <summary aria-label="Account menu">
          <span className="avatar">{(me.name || "?").slice(0, 1).toUpperCase()}</span>
          <span className="who">{me.name}<small>{isPlatform ? "Platform admin" : me.role_name}</small></span>
        </summary>
        <div className="menu">
          <button type="button" onClick={(e) => { close(e); onPassword(); }}>Change password</button>
          <button type="button" onClick={logout}>Log out</button>
        </div>
      </details>
    </header>
  );
}
