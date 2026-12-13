import { createFileRoute, Link, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { GraduationCap, LayoutDashboard, Users, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
    return { user: data.user };
  },
  component: Layout,
});

function Layout() {
  const { user } = Route.useRouteContext();
  const qc = useQueryClient();
  const navigate = useNavigate();
  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  }
  const link = "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-sidebar-accent";
  return (
    <div className="min-h-screen md:grid md:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="flex flex-col bg-sidebar p-4 text-sidebar-foreground md:sticky md:top-0 md:h-screen">
        <Link to="/" className="mb-8 flex items-center gap-2 px-2 font-display text-xl font-bold">
          <GraduationCap className="text-sidebar-primary" /> Mentor Hub
        </Link>
        <nav className="flex gap-1 md:flex-col">
          <Link to="/dashboard" className={link} activeProps={{ className: "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary" }}>
            <LayoutDashboard className="h-4 w-4" /> Dashboard
          </Link>
          <Link to="/students" className={link} activeProps={{ className: "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary" }}>
            <Users className="h-4 w-4" /> Students
          </Link>
        </nav>
        <div className="mt-auto hidden border-t border-sidebar-border pt-4 md:block">
          <p className="truncate px-2 text-xs opacity-75">{user.email}</p>
          <button onClick={signOut} className={link + " mt-2 w-full"}><LogOut className="h-4 w-4" /> Sign out</button>
        </div>
        <button onClick={signOut} className={link + " mt-2 md:hidden"}><LogOut className="h-4 w-4" /> Sign out</button>
      </aside>
      <main className="min-w-0 p-6 md:p-10"><Outlet /></main>
    </div>
  );
}
