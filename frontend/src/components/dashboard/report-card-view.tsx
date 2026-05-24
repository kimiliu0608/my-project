import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Printer,
  Sparkles,
  GraduationCap,
  Calendar,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import type { ReportData } from "@/type";

// --- Types ---

interface Props {
  report: ReportData;
}

export function ReportCardView({ report }: Props) {
  // Helper for Grade Colors (Using semantic colors for dark mode compat)
  const getGradeBadge = (grade: string) => {
    switch (grade) {
      case "A":
        return "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800";
      case "B":
        return "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800";
      case "C":
        return "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800";
      case "D":
        return "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800";
      default:
        return "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800";
    }
  };

  const isPass = report.averageScore >= 50;

  return (
    <Card className="w-full max-w-4xl mx-auto overflow-hidden print:shadow-none print:border-none print:bg-white print:text-black">
      {/* HEADER */}
      <CardHeader className="flex flex-row items-start justify-between bg-muted/50 border-b pb-6 print:bg-transparent print:border-b-2 print:border-gray-200">
        <div className="space-y-1.5">
          <CardTitle className="text-2xl flex items-center gap-2 text-foreground">
            <div className="h-8 w-8 bg-primary rounded-md flex items-center justify-center text-primary-foreground print:hidden">
              <GraduationCap className="h-5 w-5" />
            </div>
            Academic Report
          </CardTitle>
          <CardDescription className="text-base flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            {report.term}
          </CardDescription>
        </div>
        <div className="print:hidden">
          <Button variant="outline" onClick={() => window.print()}>
            <Printer className="mr-2 h-4 w-4" /> Print Report
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-6 md:p-8 space-y-8">
        {/* KEY METRICS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Average Score */}
          <div className="flex flex-col items-center justify-center p-4 rounded-xl border bg-card text-card-foreground shadow-sm print:border-gray-300">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Average Score
            </span>
            <span className="text-4xl font-black text-foreground mt-2">
              {report.averageScore}%
            </span>
          </div>

          {/* Pass/Fail Status */}
          <div
            className={`flex flex-col items-center justify-center p-4 rounded-xl border shadow-sm print:border-gray-300 ${
              isPass
                ? "bg-green-50/50 dark:bg-green-900/10 border-green-100 dark:border-green-900/30"
                : "bg-red-50/50 dark:bg-red-900/10 border-red-100 dark:border-red-900/30"
            }`}
          >
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Status
            </span>
            <div className="flex items-center gap-2 mt-2">
              {isPass ? (
                <>
                  <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400" />
                  <span className="text-3xl font-black text-green-700 dark:text-green-400">
                    PASS
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
                  <span className="text-3xl font-black text-red-700 dark:text-red-400">
                    FAIL
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Attendance */}
          <div className="flex flex-col items-center justify-center p-4 rounded-xl border bg-card text-card-foreground shadow-sm print:border-gray-300">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Attendance
            </span>
            <span className="text-4xl font-black text-primary mt-2">
              {report.attendance}%
            </span>
          </div>
        </div>

        {/* AI REMARKS SECTION */}
        <div className="relative overflow-hidden rounded-xl border border-primary/20 bg-primary/5 p-6 print:border-gray-300 print:bg-transparent">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-primary">Teacher's Remarks</h3>
          </div>
          <p className="text-foreground/90 leading-relaxed italic">
            "{report.teacherComment}"
          </p>
        </div>

        {/* GRADES TABLE */}
        <div className="rounded-lg border overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/50 print:bg-gray-100">
              <TableRow>
                <TableHead className="w-[40%] font-bold text-foreground">
                  Subject
                </TableHead>
                <TableHead className="text-center font-bold text-foreground">
                  Score
                </TableHead>
                <TableHead className="text-center font-bold text-foreground">
                  Grade
                </TableHead>
                <TableHead className="text-right font-bold text-foreground">
                  Remarks
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {report.results.map((subject, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium text-foreground">
                    {subject.subjectName}
                  </TableCell>
                  <TableCell className="text-center font-mono text-foreground/80">
                    {subject.score}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge
                      variant="outline"
                      className={`font-bold ${getGradeBadge(subject.grade)}`}
                    >
                      {subject.grade}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground text-sm">
                    {subject.teacherComment ||
                      (subject.score >= 50 ? "Good" : "Weak")}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* FOOTER */}
        <div className="pt-8 mt-8 flex flex-row justify-between items-end text-sm text-muted-foreground print:text-black">
          <div className="space-y-4">
            <div className="w-48 border-b border-muted-foreground/30 mb-2"></div>
            <p className="font-medium">Principal's Signature</p>
          </div>
          <div className="text-right space-y-1">
            <p>Generated via School Management System</p>
            <p>{new Date(report.generatedAt).toLocaleDateString()}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
