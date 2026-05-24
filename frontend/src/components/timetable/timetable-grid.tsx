import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Clock, User as UserIcon } from "lucide-react";
import type { schedule } from "@/type";

interface Props {
  schedule: schedule[];
  isLoading: boolean;
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export function TimetableGrid({ schedule, isLoading }: Props) {
  // 1. EXTRACT UNIQUE START TIMES (Dynamic Rows)
  const timeSlots = useMemo(() => {
    if (!schedule) return [];

    // Collect all unique start times from the data
    const times = new Set<string>();
    schedule.forEach((day) => {
      day.periods.forEach((period) => {
        times.add(period.startTime);
      });
    });

    // Sort them chronologically (e.g. 08:00, 08:45, ... 14:40)
    return Array.from(times).sort();
  }, [schedule]);

  // 2. HELPER: Get a nice label like "08:00 - 08:45"
  const getRowLabel = (startTime: string) => {
    // Look through the schedule to find ANY period with this start time
    // so we can grab its End Time for the label.
    for (const day of schedule) {
      const found = day.periods.find((p) => p.startTime === startTime);
      if (found) {
        return `${found.startTime} - ${found.endTime}`;
      }
    }
    return startTime; // Fallback if not found
  };

  if (isLoading) {
    return (
      <div className="h-[500px] w-full flex items-center justify-center border rounded-lg bg-card">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground text-sm">Loading schedule...</p>
        </div>
      </div>
    );
  }

  if (!schedule || schedule.length === 0) {
    return (
      <div className="h-[400px] w-full flex flex-col items-center justify-center border rounded-lg border-dashed bg-card">
        <Clock className="h-10 w-10 text-muted-foreground mb-3" />
        <h3 className="font-semibold text-lg">No Timetable Generated</h3>
        <p className="text-muted-foreground text-sm max-w-sm text-center">
          Select a class and academic year to view the schedule.
        </p>
      </div>
    );
  }

  return (
    <ScrollArea className="w-full whitespace-nowrap rounded-md border">
      <div className="flex w-max min-w-full flex-col">
        {/* Header Row (Days) */}
        <div className="flex border-b bg-muted/50">
          <div className="w-32 shrink-0 border-r p-4 font-medium text-muted-foreground flex items-center justify-center">
            Time
          </div>
          {DAYS.map((day) => (
            <div
              key={day}
              className="flex-1 min-w-[200px] border-r p-4 font-semibold text-center last:border-r-0"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Render Rows based on Time Slots */}
        {timeSlots.map((time) => (
          <div
            key={time}
            className="flex border-b last:border-b-0 min-h-[110px]"
          >
            {/* Time Column (Row Header) */}
            <div className="w-32 shrink-0 border-r p-2 text-xs font-medium text-muted-foreground flex items-center justify-center text-center bg-muted/50">
              {getRowLabel(time)}
            </div>

            {/* Days Columns */}
            {DAYS.map((day) => {
              // Find the day data
              const dayData = schedule.find((d) => d.day === day);

              // Find the specific period that matches THIS ROW'S start time
              const period = dayData?.periods.find((p) => p.startTime === time);

              return (
                <div
                  key={`${day}-${time}`}
                  className="flex-1 min-w-[200px] border-r p-2 last:border-r-0"
                >
                  {period ? (
                    <div className="h-full w-full rounded-md border bg-card p-3 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-2 border-l-4 border-l-primary">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <Badge
                            variant="outline"
                            className="font-bold text-[10px] px-1.5"
                          >
                            {period.subject?.code}
                          </Badge>
                          {/* Redundant time check inside card removed for cleaner look, 
                                  since it's already in the row header */}
                        </div>
                        <h4 className="font-semibold text-sm leading-tight text-primary line-clamp-2">
                          {period.subject?.name}
                        </h4>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-auto pt-2 border-t border-dashed">
                        <UserIcon className="h-3 w-3 shrink-0" />
                        <span className="truncate max-w-[140px]">
                          {period.teacher?.name}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="h-full w-full rounded-md border border-dashed border-primary bg-primary/30 flex items-center justify-center">
                      <span className="text-xs text-primary font-medium">
                        Free Period
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
