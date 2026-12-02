import { useEffect, useState } from "react";
import { GROUPS, ROUTES } from "@/app/routes";
import { replaceRoute, useRoute } from "@/app/nav";
import { useAuth } from "@/context/AuthContext";
import ChangePasswordPage from "@/pages/auth/ChangePasswordPage";
import BottomNav from "./BottomNav";
import Sidebar from "./Sidebar";
import SubscriptionBanner from "./SubscriptionBanner";
import Topbar from "./Topbar";

/** The signed-in frame: sidebar, top bar, subscription banner, the current page and the phone bottom bar. */
export default function AppLayout() {
  const auth = useAuth();
  const key = useRoute();
  const [menuOpen, setMenuOpen] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const routes = ROUTES.filter((r) => r.visible(auth));
  const current = routes.find((r) => r.key === key) || routes[0];
  const groups = GROUPS.map((g) => [g, routes.filter((r) => r.group === g)]).filter(([, items]) => items.length);
  const title = current.label(auth);

  useEffect(() => {          // refresh counts, close the menu, go to the top and keep the URL valid
    auth.reload();
    setMenuOpen(false);
    window.scrollTo(0, 0);
    if (key !== current.key) replaceRoute(current.key);
    document.title = `${title} | Maziwa Cloud`;
  }, [current.key]); // eslint-disable-line react-hooks/exhaustive-deps

  if (changingPassword) {
    return <ChangePasswordPage onDone={() => setChangingPassword(false)} onCancel={() => setChangingPassword(false)} />;
  }
  return (
    <div className="app">
      <Sidebar groups={groups} activeKey={current.key} auth={auth} open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="main-col">
        <Topbar title={title} onMenu={() => setMenuOpen(true)} onPassword={() => setChangingPassword(true)} onDairyChange={() => replaceRoute("home")} />
        <SubscriptionBanner />
        <main id="content" className="content"><current.Page /></main>
      </div>
      <BottomNav items={routes.filter((r) => r.pin).slice(0, 4)} activeKey={current.key} auth={auth} onMore={() => setMenuOpen(true)} />
    </div>
  );
}
