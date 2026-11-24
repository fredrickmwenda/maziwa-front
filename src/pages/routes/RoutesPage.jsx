import { useState } from "react";
import { Tabs } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import CentresPanel from "./CentresPanel";
import RoutesPanel from "./RoutesPanel";
import RouteSheetsPanel from "./RouteSheetsPanel";
import TransportersPanel from "./TransportersPanel";

/** Collection logistics: daily route sheets, the routes, the collection centres and the transporters. */
export default function RoutesPage() {
  const { can } = useAuth();
  const [tab, setTab] = useState("sheets");
  return (<>
    <Tabs tabs={[["sheets", "Route sheets"], ["routes", "Routes"], ["centres", "Centres"], ...(can("routes.manage") ? [["transporters", "Transporters"]] : [])]}
      active={tab} onChange={setTab} />
    {tab === "sheets" && <RouteSheetsPanel />}
    {tab === "routes" && <RoutesPanel />}
    {tab === "centres" && <CentresPanel />}
    {tab === "transporters" && <TransportersPanel />}
  </>);
}
