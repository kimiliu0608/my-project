import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Props {
  duration: number; // in minutes
  examId: string;
  onTimeUp: () => void;
  isActive: boolean;
}

export function ExamTimer({ duration, examId, onTimeUp, isActive }: Props) {
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  useEffect(() => {
    if (!isActive) return;

    // 1. Check local storage for existing start time
    const storageKey = `exam_start_${examId}`;
    let startTime = localStorage.getItem(storageKey);

    if (!startTime) {
      // First visit: Set start time
      startTime = Date.now().toString();
      localStorage.setItem(storageKey, startTime);
    }

    // 2. Calculate remaining time
    const elapsedSeconds = Math.floor(
      (Date.now() - parseInt(startTime)) / 1000,
    );
    const totalSeconds = duration * 60;
    const remaining = totalSeconds - elapsedSeconds;

    if (remaining <= 0) {
      onTimeUp();
      setTimeLeft(0);
    } else {
      setTimeLeft(remaining);
    }

    // 3. Start Timer Loop
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(interval);
          onTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [duration, examId, isActive]);

  if (timeLeft === null) return null;

  // Format MM:SS
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const isUrgent = timeLeft < 60; // Red if < 1 minute

  return (
    <Badge
      variant={isUrgent ? "destructive" : "secondary"}
      className="text-sm px-3 py-1 font-mono"
    >
      <Clock className="w-3 h-3 mr-2 inline" />
      {minutes.toString().padStart(2, "0")}:
      {seconds.toString().padStart(2, "0")}
    </Badge>
  );
}
