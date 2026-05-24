import express, { Application, Request, Response } from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import { connectDB } from "./config/db";
import userRoutes from "./routes/user";
import academicYearRouter from "./routes/academicYear";
import classRouter from "./routes/class";
import subjectRouter from "./routes/subject";
import timetableRoutes from "./routes/timetable";
import examRouter from "./routes/exam";
import { serve } from "inngest/express";
import { inngest } from "./inngest";
import {
  generateTimetable,
  generateExamFunction,
  generateReportCardsFunction,
  handleExamSubmission,
  sendCustomEmailFunction,
} from "./inngest/functions";
import dashboardRouter from "./routes/dashboard";
import activityRoutes from "./routes/activities";
import searchRouter from "./routes/search";
import reportCardRouter from "./routes/reportcard";
import mailerRouter from "./routes/mailer";

// Load environment variables
dotenv.config();

// Initialize Express App
const app: Application = express();
const PORT = process.env.PORT || 5000;

// --- Middlewares ---
// Security headers
app.use(helmet()); // Set security-related HTTP headers
app.use(cookieParser()); // Allows backend to read cookies
app.use(express.json()); // Allows backend to read JSON body
app.use(express.urlencoded({ extended: true })); // Allows backend to read URL-encoded body
// Logging (only in development)
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev")); // Log HTTP requests to console
}
// Cross-Origin Resource Sharing (allows your React frontend to connect)
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);

// --- Routes ---
// Health Check Route
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({ message: "API is running..." });
});

// Import and use your routes here in the future
app.use("/api/users", userRoutes);
app.use("/api/academic-years", academicYearRouter);
app.use("/api/subjects", subjectRouter);
app.use("/api/classes", classRouter);
app.use("/api/timetables", timetableRoutes);
app.use("/api/exams", examRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/activity", activityRoutes);
app.use("/api/globalSearch", searchRouter);
app.use("/api/report-cards", reportCardRouter);
app.use("/api/communication/send", mailerRouter);
app.use(
  // Expose the middleware on our recommended path at `/api/inngest`.
  "/api/inngest",
  serve({
    client: inngest,
    functions: [
      generateTimetable,
      generateExamFunction,
      generateReportCardsFunction,
      handleExamSubmission,
      sendCustomEmailFunction,
    ],
  }),
);

// --- Global Error Handler ---
app.use((err: any, res: Response) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode);
  res.json({
    message: err.message,
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
});

// --- Start Server ---
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(
      `🚀Server running in ${process.env.NODE_ENV} mode on port ${PORT}`,
    );
  });
});
