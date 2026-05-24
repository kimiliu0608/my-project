import { Request, Response } from "express";
import ActivityLog from "../models/ActivityLog";

// @desc    Get System Activity Logs
// @route   GET /api/activity
// @access  Private/Admin
export const getActivityLogs = async (req: Request, res: Response) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const count = await ActivityLog.countDocuments();

    const logs = await ActivityLog.find()
      .populate("user", "name email role") // Get user details
      .sort({ createdAt: -1 }) // Newest first
      .limit(limit)
      .skip(skip);

    res.json({
      logs,
      page,
      pages: Math.ceil(count / limit),
      total: count,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
