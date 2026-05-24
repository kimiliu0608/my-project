import { Request, Response } from "express";
import AcademicYear from "../models/academicYear";
import { logActivity } from "../utils/activity";

// @desc    Create a new Academic Year
// @route   POST /api/academic-years
// @access  Private/Admin
export const createAcademicYear = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { name, fromYear, toYear, isCurrent, term } = req.body;

    // 1. Check if a year with this name already exists
    const existingYear = await AcademicYear.findOne({ name });
    if (existingYear) {
      res.status(400).json({ message: "Academic year already exists" });
      return;
    }

    // 2. Logic: If setting as "Current", uncheck all others first
    if (isCurrent) {
      await AcademicYear.updateMany(
        { _id: { $ne: null } },
        { isCurrent: false },
      );
    }

    // 3. Create
    const academicYear = await AcademicYear.create({
      name,
      fromYear,
      toYear,
      isCurrent: isCurrent || false,
      term,
    });
    const userId = (req as any).user._id;
    await logActivity(userId, `Created academic year: ${academicYear.name}`);
    res.status(201).json(academicYear);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

// @desc    Get all Academic Years (Paginated & Searchable)
// @route   GET /api/academic-years
// @access  Private/Admin
export const getAllAcademicYears = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    // 1. Parse Query Parameters
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string;

    // 2. Build Search Query (Search by Name)
    const query: any = {};
    if (search) {
      query.name = { $regex: search, $options: "i" };
    }

    // 3. Execute Query (Count & Find)
    const [total, years] = await Promise.all([
      AcademicYear.countDocuments(query),
      AcademicYear.find(query)
        .sort({ createdAt: -1 }) // Newest first
        .skip((page - 1) * limit)
        .limit(limit),
    ]);

    // 4. Return Data + Pagination Meta
    res.json({
      years,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

// @desc    Get the current active Academic Year
// @route   GET /api/academic-years/current
// @access  Public or Protected
export const getCurrentAcademicYear = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const currentYear = await AcademicYear.findOne({ isCurrent: true });

    if (currentYear) {
      res.json(currentYear);
    } else {
      res.status(404).json({ message: "No active academic year found" });
    }
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

// @desc    Update Academic Year
// @route   PUT /api/academic-years/:id
// @access  Private/Admin
export const updateAcademicYear = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { isCurrent } = req.body;

    // 1. If we are setting this year to Current, unset all others
    if (isCurrent) {
      await AcademicYear.updateMany(
        { _id: { $ne: req.params.id } },
        { isCurrent: false },
      );
    }

    // 2. Update the specific document
    const updatedYear = await AcademicYear.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }, // Return the updated version
    );

    const userId = (req as any).user._id;
    await logActivity(userId, `Updated academic year: ${updatedYear?.name}`);

    if (!updatedYear) {
      res.status(404).json({ message: "Academic year not found" });
      return;
    }

    res.json(updatedYear);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

// @desc    Delete Academic Year
// @route   DELETE /api/academic-years/:id
// @access  Private/Admin
export const deleteAcademicYear = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const year = await AcademicYear.findById(req.params.id);

    if (year) {
      // Optional: Prevent deleting the Active year to avoid system crashes
      if (year.isCurrent) {
        res.status(400).json({
          message: "Cannot delete the currently active academic year",
        });
        return;
      }

      await year.deleteOne();
      const userId = (req as any).user._id;
      await logActivity(userId, `Deleted academic year: ${year.name}`);
      res.json({ message: "Academic year removed" });
    } else {
      res.status(404).json({ message: "Academic year not found" });
    }
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};
