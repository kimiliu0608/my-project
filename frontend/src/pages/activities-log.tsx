import { useEffect, useState } from "react";
import api from "@/lib/api";
import { formatDistanceToNow } from "date-fns";
import { Activity, Shield, User, GraduationCap, Loader2 } from "lucide-react";

// UI Components
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { user } from "@/type";
import CustomPagination from "@/components/global/CustomPagination";

interface LogEntry {
  _id: string;
  user: user | null; // User might be null if deleted
  action: string;
  details?: string;
  createdAt: string;
}

export default function ActivitiesLogs() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchLogs = async (pageNum: number) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/activity?page=${pageNum}&limit=10`);
      setLogs(data.logs);
      setTotalPages(data.pages);
      setPage(data.page);
    } catch (error) {
      console.error("Failed to fetch logs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs(page);
  }, [page]);

  // Helper to get Role Icon
  const getRoleIcon = (role?: string) => {
    switch (role) {
      case "admin":
        return <Shield className="h-3 w-3" />;
      case "teacher":
        return <User className="h-3 w-3" />;
      case "student":
        return <GraduationCap className="h-3 w-3" />;
      default:
        return <User className="h-3 w-3" />;
    }
  };

  // Helper to get Role Color
  const getRoleBadgeVariant = (role?: string) => {
    switch (role) {
      case "admin":
        return "destructive";
      case "teacher":
        return "default";
      case "student":
        return "secondary";
      default:
        return "outline";
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">System Activity</h1>
          <p className="text-muted-foreground">
            Audit log of all actions performed in the system.
          </p>
        </div>
        <div className="bg-white p-2 rounded-full border shadow-sm">
          <Activity className="h-6 w-6 text-violet-600" />
        </div>
      </div>

      <div className="border rounded-md">
        <div className="flex items-center justify-between p-4 border-b">
          <h1 className="text-base font-semibold">Recent Logs</h1>
          <p>
            Viewing page {page} of {totalPages}
          </p>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="">User</TableHead>
              <TableHead>Action</TableHead>
              <TableHead className="hidden md:table-cell">Details</TableHead>
              <TableHead className="text-right pr-6">Time</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                </TableCell>
              </TableRow>
            ) : logs.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="h-24 text-center text-muted-foreground"
                >
                  No activity recorded yet.
                </TableCell>
              </TableRow>
            ) : (
              // Data Rows
              logs.map((log) => (
                <TableRow key={log._id} className="group">
                  <TableCell className="font-medium pl-6">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage
                          src={`https://api.dicebear.com/7.x/initials/svg?seed=${
                            log.user?.name || "System"
                          }`}
                        />
                        <AvatarFallback>UA</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium leading-none">
                          {log.user?.name || (
                            <span className="text-muted-foreground italic">
                              Deleted User
                            </span>
                          )}
                        </span>
                        {log.user && (
                          <div className="flex items-center gap-1 mt-1">
                            <Badge
                              variant={
                                getRoleBadgeVariant(log.user.role) as any
                              }
                              className="text-[10px] px-1 h-4 gap-1"
                            >
                              {getRoleIcon(log.user.role)}
                              {log.user.role}
                            </Badge>
                          </div>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-medium">{log.action}</span>
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground text-sm">
                    {log.details || "-"}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground text-sm pr-6 whitespace-nowrap">
                    {formatDistanceToNow(new Date(log.createdAt), {
                      addSuffix: true,
                    })}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* Pagination Footer */}
        <CustomPagination
          loading={loading}
          page={page}
          setPage={setPage}
          totalPages={totalPages}
        />
      </div>
    </div>
  );
}
