import { Request, Response } from "express";
import User from "../models/user";
import { AuthRequest } from "../middleware/authMiddleware";
import generateToken from "../utils/generateToken";
import { logActivity } from "../utils/activity";
import Class from "../models/class";

// @desc    Register a new user
// @route   POST /api/users
// @access  Public
export const registerUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { name, email, password, studentClass, teacherSubjects, role } =
      req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });

    if (userExists) {
      res.status(400).json({ message: "User already exists" });
      return;
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      studentClass: studentClass || undefined,
      teacherSubjects: teacherSubjects || [],
      role,
    });

    if (user) {
      if (role === "student") {
        await Class.findByIdAndUpdate(studentClass, {
          $push: { students: user._id },
        });
      }
      const userId = (req as any).user._id;
      if (userId) {
        await logActivity(userId, `User Registered: ${user.name}`);
      }
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentClass: user.studentClass,
        teacherSubjects: user.teacherSubjects,
        message: "User registered successfully",
      });
    } else {
      res.status(400).json({ message: "Invalid user data" });
    }
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/users/login
// @access  Public
export const authUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // 1. Find the user by email
    const user = await User.findOne({ email });

    // 2. Check if user exists AND if the password matches
    // Note: matchPassword is the custom method we added to the User model
    if (user && (await user.matchPassword(password))) {
      // 3. Generate the HTTP-Only Cookie
      generateToken(res, user._id.toString());
      await logActivity(user._id.toString(), "User Logged In");
      // 4. Send back the user profile (but NOT the password)
      res.json(user);
    } else {
      // 5. If fails, return 401 (Unauthorized)
      res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
};

// @desc    Get all users (With Pagination & Filtering)
// @route   GET /api/users
// @access  Private/Admin
export const getUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    // 1. Parse Query Params safely
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const role = req.query.role as string;
    const search = req.query.search as string; // Optional: Add search later

    const skip = (page - 1) * limit;

    // 2. Build Filter Object
    const filter: any = {};

    // Only add role to filter if it exists and isn't empty/all
    if (role && role !== "all" && role !== "") {
      filter.role = role;
    }

    // Optional: Add Name/Email search support
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    // 3. Run Queries in Parallel (Count & Data)
    const [total, users] = await Promise.all([
      User.countDocuments(filter), // Get total count for pagination logic
      User.find(filter)
        .select("-password")
        .populate("studentClass", "_id name section") // Added section for context
        .populate("teacherSubjects", "_id name code")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
    ]);

    // 4. Send Response with Metadata
    res.json({
      users, // The data array
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit,
      },
    });
  } catch (error) {
    console.error("Get Users Error:", error);
    res.status(500).json({ message: "Failed to fetch users" });
  }
};

// @desc    Update user (Admin)
// @route   PUT /api/users/:id
// @access  Private/Admin
export const updateUser = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      // 1. Update basic fields
      user.name = req.body.name || user.name;
      user.email = req.body.email || user.email;
      user.role = req.body.role || user.role;
      user.isActive =
        req.body.isActive !== undefined ? req.body.isActive : user.isActive;
      user.studentClass = req.body.studentClass || user.studentClass;
      user.teacherSubjects = req.body.teacherSubjects || user.teacherSubjects;

      // 2. Handle Password Update (Only if provided)
      if (req.body.password) {
        // Mongoose middleware will hash this automatically if you set it directly
        // But if you are manually updating using findByIdAndUpdate, you might need to hash.
        // Since we are using user.save(), the pre-save hook in your model will handle hashing!
        user.password = req.body.password;
      }

      const updatedUser = await user.save();

      if (user.role === "student") {
        await Class.findByIdAndUpdate(user.studentClass, {
          $addToSet: { students: updatedUser._id },
        });
      }
      const userId = (req as any).user._id;
      await logActivity(userId, `User Updated: ${updatedUser.name}`);
      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        studentClass: updatedUser.studentClass,
        teacherSubjects: updatedUser.teacherSubjects,
      });
    } else {
      res.status(404).json({ message: "User not found" });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete user (Admin)
// @route   DELETE /api/users/:id
// @access  Private/Admin
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      await user.deleteOne();
      const userId = (req as any).user._id;
      await logActivity(userId, `User Deleted: ${user.name}`);
      res.json({ message: "User removed" });
    } else {
      res.status(404).json({ message: "User not found" });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single user by ID
// @route   GET /api/users/:id
// @access  Private/Admin
export const getUserById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password")
      .populate("studentClass", "_id name")
      .populate("teacherSubjects", "_id name code");

    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: "User not found" });
    }
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Get user profile (via cookie)
// @route   GET /api/users/profile
// @access  Private
export const getUserProfile = async (req: AuthRequest, res: Response) => {
  if (req.user) {
    res.json({
      user: {
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
      },
    });
  } else {
    res.status(404).json({ message: "User not found" });
  }
};

// @desc    Logout user / clear cookie
// @route   POST /api/users/logout
// @access  Public
export const logoutUser = async (req: Request, res: Response) => {
  if ((req as any).user) {
    await logActivity((req as any).user._id, "User Logged Out");
  }
  res.cookie("jwt", "", {
    httpOnly: true,
    expires: new Date(0), // Expire immediately
  });
  res.status(200).json({ message: "Logged out successfully" });
};
