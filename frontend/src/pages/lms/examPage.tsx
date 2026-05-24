import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router";
import toast from "react-hot-toast";
import {
  Loader2,
  CheckCircle,
  Clock,
  Calendar,
  Award,
  ArrowLeft,
} from "lucide-react";

import api from "@/lib/api";
import { useAuth } from "@/hooks/AuthProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { exam, Submission } from "@/type";
import ExamRadio from "@/components/exam/exam-radio";
import { ExamTimer } from "@/components/exam/exam-timer"; // Import the new component
import { Separator } from "@/components/ui/separator";

export default function ExamPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isStudent = user?.role === "student";
  const isTeacher = user?.role === "teacher" || user?.role === "admin";

  const [exam, setExam] = useState<exam | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submission, setSubmission] = useState<Submission | null>(null);

  // --- Logic Helpers ---
  const totalPoints = submission && exam ? exam.questions.length : 0;
  const percentage =
    submission && totalPoints > 0
      ? Math.round((submission.score / totalPoints) * 100)
      : 0;

  const fetch = async () => {
    try {
      const { data } = await api.get(`/exams/${id}`);
      setExam(data);
      if (isStudent) {
        // If getting result fails (404), it means not submitted yet. That's fine.
        try {
          const { data: submissionData } = await api.get(`/exams/${id}/result`);
          setSubmission(submissionData);
        } catch (e) {
          // No submission yet
        }
      }
    } catch (error) {
      toast.error("Failed to load exam");
      navigate("/lms/quizzes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetch();
  }, [id, navigate]);

  // --- Submit Handler (Memoized for Timer) ---
  const handleStudentSubmit = useCallback(
    async (isAutoSubmit = false) => {
      if (!exam || submitting || submission) return; // Prevent double submit

      if (
        !isAutoSubmit &&
        Object.keys(answers).length < exam.questions.length
      ) {
        toast.error("Please answer all questions before submitting.");
        return;
      }

      try {
        setSubmitting(true);
        if (isAutoSubmit) {
          toast("Time's up! Submitting exam...", { icon: "⏳" });
        }

        const payload = Object.entries(answers).map(([qId, ans]) => ({
          questionId: qId,
          answer: ans,
        }));

        const { data } = await api.post(`/exams/${id}/submit`, {
          answers: payload,
        });

        toast.success(`Exam submitted! Score: ${data.score}`);

        // Clear timer from storage on success
        localStorage.removeItem(`exam_start_${id}`);

        fetch(); // Refresh to show results
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Submission failed");
      } finally {
        setSubmitting(false);
      }
    },
    [exam, answers, id, submission, submitting],
  );

  // --- Render Loading ---
  if (loading) {
    return (
      <div className="h-[80vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // --- Validations ---
  if (!exam) return null;

  if (!exam.isActive && !isTeacher) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center text-center space-y-4">
        <Clock className="h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-bold">Exam Closed</h2>
        <Button onClick={() => navigate("/lms/quizzes")}>Back to List</Button>
      </div>
    );
  }

  const handleToggleStatus = async () => {
    try {
      const { data } = await api.patch(`/exams/${id}/status`);
      toast.success(data.message);
      fetch(); // Refresh the list to update the UI
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update status");
    }
  };

  const handleTeacherDelete = async () => {
    if (!confirm("Are you sure you want to delete this exam?")) return;
    try {
      await api.delete(`/exams/${id}`); // Ensure delete route exists
      toast.success("Exam deleted");
      navigate("/lms/quizzes");
    } catch (error) {
      toast.error("Failed to delete");
    }
  };
  // --- Render ---
  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      {/* Header Section */}
      <div className="space-y-2 sticky top-0 bg-background/95 backdrop-blur z-10 py-4 border-b">
        {/* TIMER IS HERE */}
        {isStudent && !submission && (
          <div className="flex flex-col items-center">
            <span className="text-xs text-muted-foreground mb-1">
              Time Remaining
            </span>
            <ExamTimer
              duration={exam.duration}
              examId={exam._id}
              isActive={true}
              onTimeUp={() => handleStudentSubmit(true)} // Auto-submit when time is up
            />
          </div>
        )}
        <div className="flex items-center justify-between">
          <div className="flex justify-between items-center w-full">
            <div>
              <h1 className="text-3xl font-bold">{exam.title}</h1>
              <div className="flex gap-4 text-muted-foreground text-sm mt-1">
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" /> Due:{" "}
                    {new Date(exam.dueDate).toLocaleDateString()}
                  </span>
                  <Badge
                    variant={
                      new Date() > new Date(exam.dueDate)
                        ? "destructive"
                        : "default"
                    }
                  >
                    {new Date() > new Date(exam.dueDate) ? "Overdue" : "Active"}
                  </Badge>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" /> {exam.duration} Minutes
                </div>
              </div>
            </div>
            <Badge variant={exam.isActive ? "default" : "secondary"}>
              {exam.isActive ? "Active" : "Draft"}
            </Badge>
          </div>
        </div>
      </div>

      {/* RESULT VIEW (If Submitted) */}
      {isStudent && submission && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="flex flex-col items-center justify-center py-8 space-y-4">
            <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center">
              <Award className="h-8 w-8 text-primary" />
            </div>
            <div className="text-center">
              <h1 className="text-2xl font-bold">Exam Results</h1>
              <p className="text-muted-foreground">You scored</p>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-extrabold text-primary">
                {submission.score}
              </span>
              <span className="text-xl text-muted-foreground">
                / {totalPoints}
              </span>
            </div>
            <Badge
              variant={percentage >= 50 ? "default" : "destructive"}
              className="text-lg px-4 py-1"
            >
              {percentage}%
            </Badge>
            <Button variant="outline" onClick={() => navigate("/lms/quizzes")}>
              <ArrowLeft className="h-4 w-4 mr-2" /> Back to Quizzes
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Teacher Control: Toggle Status */}
      {isTeacher && (
        <>
          {/* <Separator /> */}
          <div className="bg-card p-4 rounded-lg flex items-center justify-between border">
            <div className="text-lg font-semibold mr-2">Teacher Controls</div>
            <div className="flex gap-2">
              <Button onClick={() => navigate("/lms/quizzes")}>
                Back to List
              </Button>
              <Button
                variant={exam.isActive ? "destructive" : "default"}
                onClick={handleToggleStatus}
              >
                {exam.isActive ? "Unpublish Exam" : "Publish Exam"}
              </Button>
              <Button variant="destructive" onClick={handleTeacherDelete}>
                Delete Exam
              </Button>
            </div>
          </div>
          <Separator />
        </>
      )}

      {/* QUESTIONS LIST */}
      <div className="space-y-6 pb-20">
        {exam.questions.map((q, index) => (
          <Card key={q._id}>
            <CardHeader className="pb-3 bg-muted/20">
              <CardTitle className="text-lg font-medium flex gap-2">
                <span className="text-muted-foreground">{index + 1}.</span>
                {q.questionText}
                <span className="ml-auto text-xs font-normal text-muted-foreground bg-background border px-2 py-1 rounded">
                  {q.points} pts
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {isTeacher ? (
                // TEACHER VIEW
                <ul className="space-y-2">
                  {q.options.map((opt, i) => (
                    <li
                      key={i}
                      className={`p-3 rounded-md border flex items-center gap-2 ${
                        opt === q.correctAnswer
                          ? "bg-primary text-white"
                          : "bg-background"
                      }`}
                    >
                      {opt === q.correctAnswer && (
                        <CheckCircle className="h-4 w-4" />
                      )}
                      {opt}
                    </li>
                  ))}
                </ul>
              ) : (
                // STUDENT VIEW
                <ExamRadio
                  answers={answers}
                  question={q}
                  setAnswers={setAnswers}
                  submission={submission}
                />
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* FOOTER ACTION */}
      {isStudent && !submission && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-background border-t flex justify-center z-20">
          <div className="w-full max-w-3xl flex justify-end">
            <Button
              size="lg"
              onClick={() => handleStudentSubmit(false)} // Manual Submit
              disabled={submitting}
              className="w-full md:w-auto min-w-[200px]"
            >
              {submitting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                "Submit Exam"
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
