import { useAuth } from "@/hooks/AuthProvider";
import { Plus, Calendar, Paperclip } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";

export default function Assignments() {
  const { user } = useAuth();
  const isTeacher = user?.role === "teacher" || user?.role === "admin";

  // Mock data for display - replace with api.get('/assignments') later
  const assignments = [
    { id: 1, title: "Essay on WW2", subject: "History", due: "Tomorrow" },
    { id: 2, title: "Calculus Worksheet", subject: "Math", due: "In 3 days" },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Assignments</h1>
          <p className="text-muted-foreground">
            Track homework and submissions.
          </p>
        </div>
        {isTeacher && (
          <Button>
            <Plus className="mr-2 h-4 w-4" /> Create Assignment
          </Button>
        )}
      </div>

      <div className="space-y-4">
        {assignments.map((assign) => (
          <Card key={assign.id}>
            <CardContent className="p-6 flex items-center justify-between">
              <div className="space-y-1">
                <CardTitle className="text-base">{assign.title}</CardTitle>
                <div className="flex gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Paperclip className="h-3 w-3" /> {assign.subject}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" /> {assign.due}
                  </span>
                </div>
              </div>
              <Button variant="secondary" size="sm">
                {isTeacher ? "View Submissions" : "Submit Work"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
