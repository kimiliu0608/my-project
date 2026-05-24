import { Request, Response } from "express";
import { inngest } from "../inngest";
import Timetable from "../models/timetable";
import { logActivity } from "../utils/activity";

// @desc    Generate a Timetable using AI
// @route   POST /api/timetables/generate
// @access  Private/Admin
export const generateTimetable = async (req: Request, res: Response) => {
  try {
    const { classId, academicYearId, settings } = req.body;
    const userId = (req as any).user._id;
    await logActivity(userId, "User initiated timetable generation");
    // Send event to Inngest (Non-blocking)
    await inngest.send({
      name: "timetable/generate",
      data: {
        classId,
        academicYearId,
        settings,
      },
    });

    // Return immediate response
    res.status(202).json({
      message:
        "Timetable generation started in background. Check back in a minute.",
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get Timetable by Class
// @route   GET /api/timetables/:classId
export const getTimetable = async (req: Request, res: Response) => {
  try {
    const timetable = await Timetable.findOne({ class: req.params.classId })
      .populate("schedule.periods.subject", "name code")
      .populate("schedule.periods.teacher", "name email");

    if (!timetable)
      return res.status(404).json({ message: "Timetable not found" });

    res.json(timetable);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
