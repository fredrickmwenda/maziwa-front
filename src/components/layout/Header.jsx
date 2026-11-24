import { Button } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";

export default function Header({ onPassword, onDairyChange }) {
  const { me, isPlatform, logout, switchDairy } = useAuth();
  return (
    <header>
      <strong>{isPlatform ? "Maziwa Cloud platform" : me.org.name}: {me.name}</strong>
      <span>
        {me.dairies.length > 1 && (
          <select value={me.org?.slug} onChange={(e) => { switchDairy(e.target.value); onDairyChange(); }}>
            {me.dairies.map((d) => <option key={d.slug} value={d.slug}>{d.name} ({d.role})</option>)}
          </select>
        )}{" "}
        <Button variant="alt" onClick={onPassword}>Password</Button>{" "}
        <Button variant="alt" onClick={logout}>Log out</Button>
      </span>
    </header>
  );
}
