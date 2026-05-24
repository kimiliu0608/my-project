// src/components/layout/Header.tsx
import { GlobalSearch } from "@/components/global/GlobalSearch";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useAuth } from "@/hooks/AuthProvider";

export default function Header() {
  const { user } = useAuth();
  return (
    <header className="border-b h-16 flex items-center px-6">
      <SidebarTrigger />
      {user?.role === "admin" && (
        <div className="ml-auto flex items-center gap-4">
          <GlobalSearch />
        </div>
      )}
    </header>
  );
}
