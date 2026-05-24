import { useMemo, type ComponentProps } from "react";
import {
  Settings2,
  School,
  GraduationCap,
  Users,
  LayoutDashboard,
  Banknote,
  type LucideIcon,
  LogOut,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router";

import { NavMain } from "@/components/sidebar/nav-main";
import { NavUser } from "@/components/sidebar/nav-user";
import { TeamSwitcher } from "@/components/sidebar/team-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  useSidebar,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useAuth } from "@/hooks/AuthProvider"; // Your Auth Hook
import { ThemeToggle } from "./theme-toggle";
import type { UserRole } from "@/type";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import toast from "react-hot-toast";

// 2. Updated Interface
export interface NavItem {
  title: string;
  url: string; // Used for linking and active state matching
  icon?: LucideIcon;
  isActive?: boolean; // Default open state for collapsibles
  roles?: UserRole[]; // Who can see this section? (undefined = everyone)
  items?: {
    title: string;
    url: string;
    roles?: UserRole[]; // Who can see this specific link?
  }[];
}

// 3. Updated Data Source matching router.tsx
export const sidebarData = {
  teams: [
    {
      name: "Springfield High",
      logo: School,
    },
  ],
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: LayoutDashboard,
      isActive: true,
      roles: ["admin", "teacher", "student", "parent"],
      items: [
        {
          title: "Dashboard",
          url: "/dashboard",
          roles: ["admin", "teacher", "student", "parent"],
        },
        {
          title: "Activities Log",
          url: "/activies-log",
          roles: ["admin"], // Restricted to Admin
        },
      ],
    },
    {
      title: "Academics",
      url: "#", // Parent item, no link
      icon: School,
      roles: ["admin", "teacher", "student", "parent"],
      items: [
        {
          title: "Classes",
          url: "/classes",
          roles: ["admin", "teacher"],
        },
        {
          title: "Subjects",
          url: "/subjects",
          roles: ["admin", "teacher"],
        },
        {
          title: "Timetable",
          url: "/timetable",
          // Everyone needs to see the schedule
        },
        {
          title: "Attendance",
          url: "/attendance",
          // Parents want to see if their kid was present
        },
      ],
    },
    {
      title: "Learning (LMS)",
      url: "#",
      icon: GraduationCap,
      roles: ["teacher", "student", "admin"], // Parents usually don't need deep LMS access
      items: [
        { title: "Assignments", url: "/lms/assignments" },
        { title: "Quizzes", url: "/lms/quizzes" },
        { title: "Study Materials", url: "/lms/materials" },
      ],
    },
    {
      title: "People",
      url: "#",
      icon: Users,
      roles: ["admin", "teacher"],
      items: [
        { title: "Students", url: "/users/students" },
        {
          title: "Teachers",
          url: "/users/teachers",
          roles: ["admin"], // Only Admin can see other Admins
        },
        {
          title: "Parents",
          url: "/users/parents",
          roles: ["admin"], // Only Admin can see other Admins
        },
        {
          title: "Admins",
          url: "/users/admins",
          roles: ["admin"], // Only Admin can see other Admins
        },
      ],
    },
    {
      title: "Finance",
      url: "#",
      icon: Banknote,
      roles: ["admin"],
      items: [
        { title: "Fee Collection", url: "/finance/fees" },
        { title: "Expenses", url: "/finance/expenses" },
        { title: "Salary", url: "/finance/salary" },
      ],
    },
    {
      title: "System",
      url: "#",
      icon: Settings2,
      roles: ["admin"],
      items: [
        { title: "School Settings", url: "/settings/general" }, // Added to match router
        { title: "Academic Years", url: "/settings/academic-years" },
        { title: "Roles & Permissions", url: "/settings/roles" },
      ],
    },
  ] as NavItem[],
};

export function AppSidebar({ ...props }: ComponentProps<typeof Sidebar>) {
  const { user, year, setUser } = useAuth();
  const location = useLocation(); // <--- Get current URL
  const pathname = location.pathname; // e.g., "/dashboard/analytics"
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";
  const navigate = useNavigate();

  // 1. Get current user role (fallback to something safe if null)
  const userRole = (user?.role || "student") as UserRole;

  // 2. Filter Logic
  const filteredNav = useMemo(() => {
    return sidebarData.navMain
      .filter((item) => !item.roles || item.roles.includes(userRole))
      .map((item) => {
        // 1. Check if any SUB-item matches the current path
        const isChildActive = item.items?.some((sub) => sub.url === pathname);

        // 2. Check if the MAIN item matches exactly
        const isMainActive = item.url === pathname;

        return {
          ...item,
          // Parent is "Active" (Open) if clicked directly OR if a child is active
          isActive: isMainActive || isChildActive,

          // Map through children to mark them as active individually
          items: item.items
            ?.filter(
              (subItem) => !subItem.roles || subItem.roles.includes(userRole)
            )
            .map((subItem) => ({
              ...subItem,
              isActive: subItem.url === pathname, // Mark sub-item active
            })),
        };
      });
  }, [userRole, pathname]); // <--- Re-run when path changes

  const userData = {
    name: user?.name || "User",
    email: user?.email || "",
    avatar: "",
  };

  const logout = async () => {
    try {
      await api.post("/users/logout").finally(() => {
        setUser(null);
        navigate("/login");
        toast.success("Logged out successfully");
      });
    } catch (error) {
      console.error("Logout failed:", error);
      toast.error("Logout failed. Please try again.");
    }
  };

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={sidebarData.teams} yearName={year?.name!} />
      </SidebarHeader>
      <SidebarContent className="dark:text-white">
        {/* Pass the FILTERED items, not the raw data */}
        <NavMain items={filteredNav} />
      </SidebarContent>
      <SidebarFooter>
        <div
          className={cn(
            "gap-2",
            isCollapsed ? "flex-row space-y-2" : "flex justify-between"
          )}
        >
          <SidebarMenuItem title="Logout">
            <Button onClick={logout} variant="ghost" size="icon-sm">
              <LogOut />
            </Button>
          </SidebarMenuItem>
          <ThemeToggle />
        </div>
        <NavUser user={userData} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
