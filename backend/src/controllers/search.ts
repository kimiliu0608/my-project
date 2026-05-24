import { Request, Response } from "express";
import User from "../models/user";
import Class from "../models/class";
import Subject from "../models/subject";
import Exam from "../models/exam";

// @desc    Global Search across the system
// @route   GET /api/search?q=query
// @access  Private
export const globalSearch = async (req: Request, res: Response) => {
  try {
    const query = req.query.q as string;

    if (!query || query.length < 2) {
      return res.json([]); // Return empty if query is too short
    }

    // Escape regex special characters and create a case-insensitive regex
    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escapedQuery, "i");

    // Run queries in parallel for performance
    const [students, teachers, classes, subjects, exams] = await Promise.all([
      // 1. Search Students
      User.find({
        role: "student",
        $or: [{ name: regex }, { email: regex }],
      })
        .select("name email role studentClass")
        .populate("studentClass", "name section")
        .limit(5),

      // 2. Search Teachers
      User.find({
        role: "teacher",
        $or: [{ name: regex }, { email: regex }],
      })
        .select("name email role")
        .limit(5),

      // 3. Search Classes
      Class.find({
        name: regex,
      })
        .select("name section room")
        .limit(5),

      // 4. Search Subjects
      Subject.find({
        $or: [{ name: regex }, { code: regex }],
      })
        .select("name code")
        .limit(5),

      // 5. Search Exams
      Exam.find({
        title: regex,
      })
        .select("title dueDate")
        .limit(5),
    ]);

    // Format results into a unified structure
    const results = [
      ...students.map((s) => ({
        id: s._id,
        title: s.name,
        subtitle: s.email,
        type: "student",
        url: `/users/students`, // You might want specific detail pages later
      })),
      ...teachers.map((t) => ({
        id: t._id,
        title: t.name,
        subtitle: t.email,
        type: "teacher",
        url: `/users/teachers`,
      })),
      ...classes.map((c) => ({
        id: c._id,
        title: `${c.name} - ${c.classTeacher}`,
        subtitle: "Class",
        type: "class",
        url: `/classes`, // Or /classes/:id/edit
      })),
      ...subjects.map((s) => ({
        id: s._id,
        title: `${s.name} (${s.code})`,
        subtitle: "Subject",
        type: "subject",
        url: `/subjects`,
      })),
      ...exams.map((e) => ({
        id: e._id,
        title: e.title,
        subtitle: `Exam • ${new Date(e.dueDate).toLocaleDateString()}`,
        type: "exam",
        url: `/lms/exams/${e._id}`,
      })),
    ];

    res.json(results);
  } catch (error: any) {
    console.error("Search Error:", error);
    res.status(500).json({ message: "Search failed" });
  }
};
