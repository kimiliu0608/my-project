import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Plus, FileText, Clock, Users, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/AuthProvider";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { QuizGenerator } from "@/components/quiz/quiz-generator";
import { useNavigate } from "react-router";
import type { exam } from "@/type";
import toast from "react-hot-toast";

export default function Quizzes() {
  const { user } = useAuth();
  const isTeacher = user?.role === "teacher" || user?.role === "admin";
  const [exams, setExams] = useState<exam[]>([]);
  const [isGenOpen, setIsGenOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchExams = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/exams");
      setExams(data);
      setLoading(false);
    } catch (error) {
      toast.error("failed to load exams");
      console.log(error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  if (loading) {
    return (
      <div className="h-[80vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const date = new Date();
  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Quizzes & Exams</h1>
          <p className="text-muted-foreground">
            Manage assessments and view results.
          </p>
        </div>
        {isTeacher && (
          <Button onClick={() => setIsGenOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> New AI Quiz
          </Button>
        )}
      </div>

      {exams.length === 0 && (
        <div className="flex items-center justify-center h-full">
          <p>No exams found</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {exams.map((exam) => (
          <Card key={exam._id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <Badge
                  variant={
                    exam.isActive || new Date(exam.dueDate) < date
                      ? "default"
                      : "secondary"
                  }
                >
                  {exam.isActive || new Date(exam.dueDate) ? "Active" : "Draft"}
                </Badge>
                <span className="text-xs text-muted-foreground flex gap-2 items-center">
                  <Badge
                    variant={
                      new Date() > new Date(exam.dueDate)
                        ? "destructive"
                        : "default"
                    }
                  >
                    {new Date() > new Date(exam.dueDate) ? "Overdue" : "Active"}
                  </Badge>
                  {new Date(exam.dueDate).toLocaleDateString()}
                </span>
              </div>
              <CardTitle className="mt-2 text-lg">{exam.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                {exam.subject.name}
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                {exam.class.name}
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                {exam.duration} mins
              </div>
            </CardContent>
            <CardFooter>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => navigate(`/lms/exams/${exam._id}`)}
              >
                {isTeacher ? "Manage Questions" : "Start Quiz"}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      <QuizGenerator
        open={isGenOpen}
        onOpenChange={setIsGenOpen}
        onSuccess={fetchExams}
      />
    </div>
  );
}
