import { useAuth } from "@/hooks/AuthProvider";
import { Navigate, Outlet, useLocation } from "react-router";
import { Loader2 } from "lucide-react"; // Optional: for loading spinner
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar, sidebarData } from "@/components/sidebar/app-sidebar";
import Header from "@/components/global/Header";
import type { UserRole } from "@/type";

const PrivateRoute = () => {
  // 1. Ensure your useAuth returns a 'loading' boolean
  const { user, year, loading } = useAuth();
  const location = useLocation();
  const pathname = location.pathname;

  // ----------------------------------------------------------------
  // Helper: Check if user has access to the current route
  // ----------------------------------------------------------------
  const hasAccessToRoute = (
    userRole: UserRole,
    currentPath: string,
  ): boolean => {
    // Find all routes (main items and sub-items) from sidebarData
    for (const mainItem of sidebarData.navMain) {
      // Check main item
      if (mainItem.url !== "#" && mainItem.url === currentPath) {
        if (!mainItem.roles || mainItem.roles.includes(userRole)) {
          return true;
        }
        return false;
      }

      // Check sub-items
      if (mainItem.items) {
        for (const subItem of mainItem.items) {
          if (subItem.url === currentPath) {
            if (!subItem.roles || subItem.roles.includes(userRole)) {
              return true;
            }
            return false;
          }
        }
      }
    }

    // If route not found in sidebar, allow access (it might be a public/custom route)
    return true;
  };

  // ----------------------------------------------------------------
  // 1. HANDLE LOADING
  // If we don't wait for loading to finish, we might redirect a valid user
  // simply because the data hasn't arrived from the API yet.
  // ----------------------------------------------------------------
  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // ----------------------------------------------------------------
  // 2. CHECK IF AUTHENTICATED
  // ----------------------------------------------------------------
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // ----------------------------------------------------------------
  // 3. CHECK ROLE-BASED ACCESS
  // ----------------------------------------------------------------
  const userRole = user.role as UserRole;
  if (!hasAccessToRoute(userRole, pathname)) {
    return <Navigate to="/dashboard" replace />;
  }

  // ----------------------------------------------------------------
  // 4. CHECK FOR ACADEMIC YEAR (The Logic You Wanted)
  // ----------------------------------------------------------------
  if (!year) {
    // Scenario A: Admin needs to create a year
    if (user.role === "admin") {
      // CRITICAL: Only redirect if they are NOT ALREADY on the settings page.
      // If we don't check this, it causes an infinite loop (Blank Page).
      if (pathname !== "/settings/academic-years") {
        return <Navigate to="/settings/academic-years" replace />;
      }
      // If they ARE on the settings page, we let code flow down to render the Sidebar/Outlet
    }
    // Scenario B: Non-admins cannot use the system without an active year
    else {
      return <Navigate to="/login" replace />;
    }
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <Header />
        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  );
};

export default PrivateRoute;
