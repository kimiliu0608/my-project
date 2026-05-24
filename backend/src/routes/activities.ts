import express from "express";
import { getActivityLogs } from "../controllers/activities";
import { protect, authorize } from "../middleware/authMiddleware";

const activitiesRouter = express.Router();

activitiesRouter.get("/", protect, authorize(["admin"]), getActivityLogs);

export default activitiesRouter;
