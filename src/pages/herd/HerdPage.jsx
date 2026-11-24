import { useState } from "react";
import { Tabs } from "@/components/ui";
import AnimalsPanel from "./AnimalsPanel";
import HealthPanel from "./HealthPanel";
import YieldsPanel from "./YieldsPanel";

export default function HerdPage() {
  const [tab, setTab] = useState("animals");
  return (<>
    <Tabs tabs={[["animals", "Animals"], ["health", "Health and breeding"], ["yields", "Milk per cow"]]} active={tab} onChange={setTab} />
    {tab === "animals" && <AnimalsPanel />}
    {tab === "health" && <HealthPanel />}
    {tab === "yields" && <YieldsPanel />}
  </>);
}
