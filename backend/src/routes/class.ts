import express from "express";
import {
  createClass,
  getAllClasses,
  getClassById,
  updateClass,
  deleteClass,
} from "../controllers/class";
import { authorize, protect } from "../middleware/authMiddleware";

const classRouter = express.Router();

// Route: /api/class
classRouter
  .route("/")
  .post(protect, authorize(["admin"]), createClass) // Create Class (Admin)
  .get(protect, getAllClasses); // Get List of Classes

// Route: /api/classes/:id
classRouter
  .route("/:id")
  .get(protect, getClassById) // Get Specific Class Details
  .put(protect, authorize(["admin"]), updateClass) // Update Class Info
  .delete(protect, authorize(["admin"]), deleteClass); // Delete Class

export default classRouter;
