import { api } from "@/api";
import { useList } from "@/hooks";
import { Button } from "@/components/ui";

export default function AlertsPage() {
  const [rows, load] = useList("notifications/");
  const readAll = async () => { await api("notifications/read_all/", "POST"); load(); };
  return (<>
    <Button variant="alt" onClick={readAll}>Mark all read</Button>
    {rows.map((n) => (
      <div key={n.id} className={`panel ${n.is_read ? "" : "unread"}`} style={{ marginTop: 10 }}>
        <b style={{ fontSize: "1rem" }}>{n.title}</b>{n.message}
        <div className="hint">{n.created.slice(0, 16).replace("T", " ")}</div>
      </div>))}
  </>);
}
