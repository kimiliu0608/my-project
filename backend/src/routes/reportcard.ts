import express from "express";
import {
  getMyReports,
  triggerReportGeneration,
} from "../controllers/reportcard";
import { protect } from "../middleware/authMiddleware";

const reportCardRouter = express.Router();

reportCardRouter.get("/", protect, getMyReports);
reportCardRouter.post("/generate", protect, triggerReportGeneration);

export default reportCardRouter;
