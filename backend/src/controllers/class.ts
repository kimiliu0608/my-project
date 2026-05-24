import { Request, Response } from "express";
import Class from "../models/class";
import { logActivity } from "../utils/activity";

// @desc    Create a new Class
// @route   POST /api/classes
// @access  Private/Admin
export const createClass = async (req: Request, res: Response) => {
  try {
    const { name, academicYear, classTeacher, capacity } = req.body;

    // Check for duplicates (Name + Section + Year)
    const existingClass = await Class.findOne({ name, academicYear });
    if (existingClass) {
      return res
        .status(400)
        .json({ message: "Class already exists for this academic year" });
    }

    const newClass = await Class.create({
      name,
      academicYear,
      classTeacher,
      capacity,
    });
    const userId = (req as any).user._id;
    await logActivity(
      userId,
      `Created class: ${newClass.name} for year ${academicYear}`,
    );
    res.status(201).json(newClass);
  } catch (error: any) {
    console.error("create class error", error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get All Classes
// @route   GET /api/classes
// @access  Private
export const getAllClasses = async (req: Request, res: Response) => {
  try {
    // 1. Parse Query Parameters
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string;

    // 2. Build Search Query (Case-insensitive regex on Name)
    const query: any = {};
    if (search) {
      query.name = { $regex: search, $options: "i" };
    }

    // 3. Execute Query (Count & Find)
    const [total, classes] = await Promise.all([
      Class.countDocuments(query),
      Class.find(query)
        .populate("academicYear", "name")
        .populate("classTeacher", "name email")
        .populate("students", "name email")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
    ]);

    // 4. Return Data + Pagination Meta
    res.json({
      classes,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get Single Class by ID
// @route   GET /api/classes/:id
// @access  Private
export const getClassById = async (req: Request, res: Response) => {
  try {
    const singleClass = await Class.findById(req.params.id)
      .populate("academicYear")
      .populate("classTeacher", "name email")
      .populate("students", "name email"); // Show list of students

    if (!singleClass) {
      return res.status(404).json({ message: "Class not found" });
    }
    res.json(singleClass);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update Class
// @route   PUT /api/classes/:id
// @access  Private/Admin
export const updateClass = async (req: Request, res: Response) => {
  try {
    const updatedClass = await Class.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true },
    );
    const userId = (req as any).user._id;
    await logActivity(userId, `Updated class: ${updatedClass?.name}`);

    if (!updatedClass) {
      return res.status(404).json({ message: "Class not found" });
    }
    res.json(updatedClass);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete Class
// @route   DELETE /api/classes/:id
// @access  Private/Admin
export const deleteClass = async (req: Request, res: Response) => {
  try {
    const deletedClass = await Class.findByIdAndDelete(req.params.id);
    const userId = (req as any).user._id;
    await logActivity(userId, `Deleted class: ${deletedClass?.name}`);
    if (!deletedClass) {
      return res.status(404).json({ message: "Class not found" });
    }
    res.json({ message: "Class removed" });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
