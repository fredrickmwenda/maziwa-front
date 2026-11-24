import { useAuth } from "@/context/AuthContext";
import DashboardPage from "@/pages/dashboard/DashboardPage";
import PlatformPage from "@/pages/platform/PlatformPage";

export default function HomePage() {
  const { isPlatform } = useAuth();
  return isPlatform ? <PlatformPage /> : <DashboardPage />;
}
