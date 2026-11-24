import { AppLayout } from "@/components/layout";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import AuthPage from "@/pages/auth/AuthPage";
import ChangePasswordPage from "@/pages/auth/ChangePasswordPage";
import ChooseDairyPage from "@/pages/auth/ChooseDairyPage";

/** Decides which top-level screen to show for the current session. */
function Gate() {
  const { me, loading, reload } = useAuth();
  if (loading) return null;
  if (!me) return <AuthPage />;
  if (me.must_change_password) return <ChangePasswordPage forced onDone={reload} />;
  if (me.role === "choose") return <ChooseDairyPage />;
  return <AppLayout />;
}

export default function App() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  );
}
