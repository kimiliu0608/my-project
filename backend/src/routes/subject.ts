import express from "express";
import {
  createSubject,
  getAllSubjects,
  getSubjectById,
  updateSubject,
  deleteSubject,
} from "../controllers/subject";
import { protect, authorize } from "../middleware/authMiddleware";

const router = express.Router();

router
  .route("/")
  .post(protect, authorize(["admin"]), createSubject)
  .get(protect, getAllSubjects);

router
  .route("/:id")
  .get(protect, getSubjectById)
  .put(protect, authorize(["admin"]), updateSubject) // <--- Logic added
  .delete(protect, authorize(["admin"]), deleteSubject); // <--- Logic added

export default router;
