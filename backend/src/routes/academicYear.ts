import express from "express";
import {
  createAcademicYear,
  getAllAcademicYears,
  getCurrentAcademicYear,
  updateAcademicYear,
  deleteAcademicYear,
} from "../controllers/academicYear";
import { authorize, protect } from "../middleware/authMiddleware";
// You might want an 'admin' middleware later
// import { admin } from '../middleware/adminMiddleware';

const academicYearRouter = express.Router();

academicYearRouter
  .route("/")
  .post(protect, authorize(["admin"]), createAcademicYear)
  .get(protect, authorize(["admin"]), getAllAcademicYears);

academicYearRouter.get("/current", protect, getCurrentAcademicYear);

academicYearRouter
  .route("/:id")
  .put(protect, authorize(["admin"]), updateAcademicYear)
  .delete(protect, authorize(["admin"]), deleteAcademicYear);

export default academicYearRouter;
