import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import ChangePasswordPage from "@/pages/auth/ChangePasswordPage";
import { ROUTES } from "@/app/routes";
import Header from "./Header";
import SubscriptionBanner from "./SubscriptionBanner";
import TabNav from "./TabNav";

/** The signed-in frame: header, subscription banner, navigation and the current page. */
export default function AppLayout() {
  const auth = useAuth();
  const [tab, setTab] = useState("home");
  const [changingPassword, setChangingPassword] = useState(false);

  const routes = ROUTES.filter((r) => r.visible(auth));
  const current = routes.find((r) => r.key === tab) || routes[0];

  if (changingPassword) {
    return <ChangePasswordPage onDone={() => setChangingPassword(false)} onCancel={() => setChangingPassword(false)} />;
  }
  return (
    <>
      <Header onPassword={() => setChangingPassword(true)} onDairyChange={() => setTab("home")} />
      <SubscriptionBanner />
      <TabNav routes={routes} auth={auth} active={current.key} onSelect={(key) => { setTab(key); auth.reload(); }} />
      <main>
        <current.Page />
      </main>
    </>
  );
}
