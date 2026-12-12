import { useState } from "react";
import { Outlet } from "react-router-dom";

import DashboardHeader from "@/features/dashboard/components/DashboardHeader";
import DashboardSidebar from "@/features/dashboard/components/DashboardSidebar";

import { useMediaQuery } from "@/hooks/useMediaQuery";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export default function DashboardLayout() {
  const isDesktop = useMediaQuery("(min-width: 768px)");

  const isMobile = !isDesktop;

  // Desktop sidebar state
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Mobile sidebar state
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const handleToggleSidebar = () => {
    if (isMobile) {
      setIsMobileSidebarOpen((prev) => !prev);
    } else {
      setIsSidebarOpen((prev) => !prev);
    }
  };

  const handleMobileSidebarClose = () => {
    setIsMobileSidebarOpen(false);
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      {/* Dashboard Header */}
      <DashboardHeader
        isSidebarOpen={isMobile ? isMobileSidebarOpen : isSidebarOpen}
        onToggleSidebar={handleToggleSidebar}
      />

      <div className="flex min-h-0 flex-1">
        {/* Desktop Sidebar */}
        {!isMobile && (
          <div
            id="dashboard-sidebar"
            inert={!isSidebarOpen}
            className={`
              shrink-0 overflow-hidden
              transition-[width] duration-300 ease-in-out
              ${isSidebarOpen ? "w-64" : "w-0"}
            `}
          >
            <div className="h-full w-64">
              <DashboardSidebar />
            </div>
          </div>
        )}

        {/* Mobile Sidebar */}
        {isMobile && (
          <Sheet
            open={isMobileSidebarOpen}
            onOpenChange={setIsMobileSidebarOpen}
          >
            <SheetContent
              id="dashboard-sidebar"
              side="left"
              className="flex w-72 flex-col gap-0 p-0"
            >
              <SheetHeader className="border-b p-4">
                <SheetTitle>SkillHub</SheetTitle>
              </SheetHeader>

              <div className="min-h-0 flex-1 overflow-y-auto">
                <DashboardSidebar onNavigate={handleMobileSidebarClose} />
              </div>
            </SheetContent>
          </Sheet>
        )}

        {/* Main Content */}
        <main className="min-w-0 flex-1 overflow-y-auto p-3 md:p-5">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
