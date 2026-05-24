import { Request, Response } from "express";
import { inngest } from "../inngest";
import ReportCard from "../models/ReportCard";
import Class from "../models/class";
import AcademicYear from "../models/academicYear";

// Admin: Trigger Generation
export const triggerReportGeneration = async (req: Request, res: Response) => {
  try {
    const { classId, term } = req.body;
    const isClass = Class.findById(classId);

    if (!isClass) {
      return res.status(404).json({ message: "Class not found" });
    }
    await inngest.send({
      name: "reports/generate-batch",
      data: { classId, term },
    });
    res
      .status(200)
      .json({ message: "Report generation started in background." });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// Student: Get My Reports
export const getMyReports = async (req: Request, res: Response) => {
  try {
    const currentYear = await AcademicYear.findOne({ isCurrent: true });
    if (!currentYear) {
      return res
        .status(400)
        .json({ message: "Current academic year not set." });
    }
    const reports = await ReportCard.find({
      student: (req as any).user._id,
      term: `${currentYear?.name}-${currentYear?.term}`,
    }).sort({ generatedAt: -1 });
    res.json(reports);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
