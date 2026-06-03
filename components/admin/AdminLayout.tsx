import { useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AdminSidebar } from "./AdminSidebar";
import { Header } from "@/components/Header";
import { useUserRole } from "@/hooks/useUserRole";

export default function AdminLayout() {
  const navigate = useNavigate();
  const { isAdmin, loading } = useUserRole();

  useEffect(() => {
    if (loading) return;
    if (!isAdmin) {
      toast.error("هذه الصفحة للمشرفين فقط");
      navigate("/");
    }
  }, [isAdmin, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">جاري التحميل...</p>
      </div>
    );
  }
  if (!isAdmin) return null;

  return (
    <div className="min-h-screen flex flex-col bg-background" dir="rtl">
      <Header />
      <SidebarProvider defaultOpen>
        <div className="flex w-full flex-1">
          <AdminSidebar />
          <div className="flex-1 flex flex-col min-w-0">
            <div className="h-14 border-b border-border/60 bg-gradient-to-l from-card via-card to-background flex items-center px-4 gap-3 sticky top-0 z-10 backdrop-blur">
              <SidebarTrigger />
              <div className="h-5 w-px bg-border" />
              <div className="flex items-center gap-2">
                <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-sm font-medium">لوحة تحكم الأدمن</span>
              </div>
              <span className="ml-auto text-xs text-muted-foreground hidden md:inline">
                {new Date().toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
              </span>
            </div>
            <main className="flex-1 p-4 md:p-6 overflow-x-hidden">
              <Outlet />
            </main>
          </div>
        </div>
      </SidebarProvider>
    </div>
  );
}
