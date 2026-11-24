import { Button, Card } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";

/** Shown when one login belongs to several dairies and none is selected yet. */
export default function ChooseDairyPage() {
  const { me, switchDairy, logout } = useAuth();
  return (
    <Card>
      <h2>Choose a dairy</h2>
      {me.dairies.length === 0 && <p>This account is not a member of any dairy yet.</p>}
      {me.dairies.map((d) => (
        <p key={d.slug}><Button variant="alt" onClick={() => switchDairy(d.slug)}>{d.name} ({d.role})</Button></p>
      ))}
      <Button variant="alt" onClick={logout}>Log out</Button>
    </Card>
  );
}
