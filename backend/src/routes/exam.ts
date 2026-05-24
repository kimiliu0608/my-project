import express from "express";
import {
  triggerExamGeneration,
  getExams,
  submitExam,
  getExamById,
  toggleExamStatus,
  getExamResult,
} from "../controllers/exam";
import { protect, authorize } from "../middleware/authMiddleware";

const examRouter = express.Router();

// Teacher Routes
examRouter.post(
  "/generate",
  protect,
  authorize(["teacher", "admin"]),
  triggerExamGeneration,
);

// Shared Routes
examRouter.get(
  "/",
  protect,
  authorize(["teacher", "student", "admin"]),
  getExams,
);

// Student Routes
examRouter.post(
  "/:id/submit",
  protect,
  authorize(["student", "admin"]),
  submitExam,
);
examRouter.patch(
  "/:id/status",
  protect,
  authorize(["teacher", "admin"]),
  toggleExamStatus,
);
examRouter.get(
  "/:id/result",
  protect,
  getExamResult,
  authorize(["student", "admin", "teacher"]),
);
examRouter.get(
  "/:id",
  protect,
  getExamById,
  authorize(["teacher", "student", "admin"]),
);

export default examRouter;
