import { useEffect, useState } from "react";
import { LayoutDashboard, MapPinned } from "lucide-react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import HeaderDashboard from "../components/HeaderDashboard";

const dashboardMenuItems = [
  {
    title: "Tableau de bord",
    icon: <LayoutDashboard className="h-5 w-5" />,
    path: "/dashboard",
  },
  {
    title: "Carte",
    icon: <MapPinned className="h-5 w-5" />,
    path: "/dashboard/carte",
  },
];

const DashboardClient = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleSidebar = () => {
    if (isMobile) setIsSidebarOpen((open) => !open);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#f5f8f5] text-[#17271d] transition-colors dark:bg-[#0d1710] dark:text-slate-100">
      <Sidebar
        isSidebarOpen={isSidebarOpen}
        toggleSidebar={toggleSidebar}
        isMobile={isMobile}
        menuItems={dashboardMenuItems}
        roleLabel="Tableau cartographique"
        brandTitle="URBANISME"
        topOffset={isMobile ? "top-16" : "top-0"}
        fullHeight={!isMobile}
      />

      {isMobile && isSidebarOpen && (
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label="Fermer le menu"
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
        />
      )}

      <div className="flex min-w-0 flex-1 flex-col pt-16 lg:ml-64">
        <HeaderDashboard
          roleLabel="Toliara I"
          toggleSidebar={toggleSidebar}
          isSidebarOpen={isSidebarOpen}
          isMobile={isMobile}
          sidebarOffset
          showBackButton={false}
        />

        <main className="flex min-h-0 flex-1 flex-col">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardClient;
