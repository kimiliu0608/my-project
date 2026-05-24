import express from "express";
import { sendTestEmail } from "../controllers/mailer";
import { protect, authorize } from "../middleware/authMiddleware";

const mailerRouter = express.Router();

mailerRouter.post("/", protect, authorize(["admin", "teacher"]), sendTestEmail);

export default mailerRouter;
