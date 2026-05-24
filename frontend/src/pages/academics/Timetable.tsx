import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import api from "@/lib/api";

import { TimetableGrid } from "@/components/timetable/timetable-grid";
import {
  GeneratorControls,
  type GenSettings,
} from "@/components/timetable/generator-controls";
import { useAuth } from "@/hooks/AuthProvider";
import type { schedule } from "@/type";

export default function TimetablePage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const isStudent = user?.role === "student";

  const [scheduleData, setScheduleData] = useState<schedule[]>([]);
  const [loadingSchedule, setLoadingSchedule] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // 1. Fetch Existing Timetable
  const fetchTimetable = async (classId: string) => {
    if (!classId) return;
    setLoadingSchedule(true);
    try {
      const { data } = await api.get(`/timetables/${classId}`);
      setScheduleData(data.schedule || []);
    } catch (error: any) {
      if (error.response && error.response.status === 404) {
        setScheduleData([]);
        if (!isAdmin) {
          // Only show toast if user isn't admin (admins expect empty on new classes)
          toast("No schedule found for this class", { icon: "📅" });
        }
      } else {
        toast.error("Failed to load timetable");
      }
    } finally {
      setLoadingSchedule(false);
    }
  };

  // 2. Student Auto-Fetch Effect
  useEffect(() => {
    if (isStudent && user?.studentClass) {
      // Handle both populated object or string ID
      const classId =
        typeof user.studentClass === "object"
          ? (user.studentClass as any)._id
          : user.studentClass;

      if (classId) {
        fetchTimetable(classId);
      }
    }
  }, [isStudent, user]);

  // 3. Trigger AI Generation (Admin only)
  const handleGenerate = async (
    classId: string,
    yearId: string,
    settings: GenSettings,
  ) => {
    try {
      setIsGenerating(true);
      const { data } = await api.post("/timetables/generate", {
        classId,
        academicYearId: yearId,
        settings,
      });

      toast.success(data.message || "AI Generation Started");

      // Poll for updates (simple version)
      setTimeout(() => {
        fetchTimetable(classId);
        setIsGenerating(false);
        toast.success("Schedule refreshed!");
      }, 5000);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Generation failed");
      setIsGenerating(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Timetable Management
        </h1>
        <p className="text-muted-foreground">
          {isStudent
            ? "View your weekly class schedule."
            : "View or manage weekly schedules."}
        </p>
      </div>

      {/* Admin & Teacher Controls */}
      {/* Students don't see controls because their class is auto-selected */}
      {!isStudent && (
        <GeneratorControls
          onGenerate={handleGenerate}
          onClassChange={fetchTimetable}
          isGenerating={isGenerating}
        />
      )}

      {/* Grid Display (For everyone) */}
      <TimetableGrid schedule={scheduleData} isLoading={loadingSchedule} />
    </div>
  );
}
