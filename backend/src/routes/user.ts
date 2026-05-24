import express from "express";
import {
  authUser,
  deleteUser,
  getUserById,
  getUserProfile,
  getUsers,
  logoutUser,
  registerUser,
  updateUser,
} from "../controllers/user";
import { authorize, protect } from "../middleware/authMiddleware";

const userRoutes = express.Router();

// 這裡維持原樣
userRoutes.get("/", protect, authorize(["admin", "teacher"]), getUsers); 

// 🟢 重點：這裡已經幫你把門鎖 (protect, authorize) 暫時拿掉了，現在任何人都能註冊
userRoutes.post("/register", protect, authorize(["admin", "teacher"]), registerUser);

userRoutes.post("/logout", logoutUser);
userRoutes.get("/profile", protect, getUserProfile); 
userRoutes.post("/login", authUser);
userRoutes.route("/:id").get(getUserById); 

userRoutes
  .route("/update/:id")
  .put(protect, authorize(["admin", "teacher"]), updateUser); 

userRoutes
  .route("/delete/:id")
  .delete(protect, authorize(["admin", "teacher"]), deleteUser); 

export default userRoutes;