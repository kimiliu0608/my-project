import { useNavigate } from "react-router";
import {
  Calculator,
  Calendar,
  Settings,
  User,
  Search as SearchIcon,
  BookOpen,
  GraduationCap,
  FileText,
} from "lucide-react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/AuthProvider";

interface SearchResult {
  id: string;
  title: string;
  subtitle: string;
  type: "student" | "teacher" | "class" | "subject" | "exam";
  url: string;
}

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const response = await api.get(`/globalSearch?q=${query}`);
        setResults(response.data || []);
      } catch (error) {
        console.error(error);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (url: string) => {
    setOpen(false);
    navigate(url);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "student":
        return <GraduationCap className="mr-2 h-4 w-4" />;
      case "teacher":
        return <User className="mr-2 h-4 w-4" />;
      case "class":
        return <BookOpen className="mr-2 h-4 w-4" />;
      case "subject":
        return <Calculator className="mr-2 h-4 w-4" />;
      case "exam":
        return <FileText className="mr-2 h-4 w-4" />;
      default:
        return <SearchIcon className="mr-2 h-4 w-4" />;
    }
  };

  return (
    <>
      <Button
        variant="outline"
        className="relative h-9 w-full justify-start text-sm text-muted-foreground sm:pr-12 md:w-40 lg:w-64"
        onClick={() => setOpen(true)}
      >
        <span className="hidden lg:inline-flex">Search website...</span>
        <span className="inline-flex lg:hidden">Search...</span>
        <kbd className="pointer-events-none absolute right-1.5 top-1.5 hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
          <span className="text-xs">⌘</span>K
        </kbd>
      </Button>

      {/* FIX: Add shouldFilter={false} to disable client-side filtering */}
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput
          placeholder="Type a name or command..."
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          {/* Show loading state explicitly */}
          {loading && (
            <div className="py-6 text-center text-sm text-muted-foreground">
              Searching...
            </div>
          )}

          {!loading && results.length === 0 && query !== "" && (
            <CommandEmpty>No results found.</CommandEmpty>
          )}

          {query === "" && (
            <CommandGroup heading="Suggestions">
              <CommandItem onSelect={() => handleSelect("/dashboard")}>
                <Calendar className="mr-2 h-4 w-4" />
                <span>Dashboard</span>
              </CommandItem>
              <CommandItem onSelect={() => handleSelect("/lms/quizzes")}>
                <FileText className="mr-2 h-4 w-4" />
                <span>Quizzes</span>
              </CommandItem>
              {user?.role === "admin" && (
                <CommandItem
                  onSelect={() => handleSelect("settings/academic-years")}
                >
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </CommandItem>
              )}
            </CommandGroup>
          )}

          {results.length > 0 && (
            <CommandGroup heading="Results">
              {results.map((item) => (
                <CommandItem
                  key={item.id}
                  value={item.id} // Provide a value (even if filtering is off)
                  onSelect={() => handleSelect(item.url)}
                >
                  {getIcon(item.type)}
                  <div className="flex flex-col">
                    <span>{item.title}</span>
                    <span className="text-xs text-muted-foreground">
                      {item.subtitle}
                    </span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
}
