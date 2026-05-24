import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import User, { IUser, Roles } from "../models/user";

export interface AuthRequest extends Request {
  user?: IUser;
}

export const protect = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  let token;

  // SAFETY CHECK: Ensure req.cookies exists before trying to read 'jwt'
  if (req.cookies && req.cookies.jwt) {
    token = req.cookies.jwt;
  }

  if (token) {
    try {
      const decoded: any = jwt.verify(token, process.env.JWT_SECRET as string);
      req.user = (await User.findById(decoded.userId).select(
        "-password"
      )) as IUser;
      next();
    } catch (error) {
      console.error(error); // Log the specific error to your console
      res.status(401).json({ message: "Not authorized, token failed" });
    }
  } else {
    res.status(401).json({ message: "Not authorized, no token" });
  }
};

/**
 * Accepts a list of allowed roles (e.g. 'admin', 'teacher')
 * usage: router.post('/', protect, authorize('admin'), createClass)
 */
export const authorize = (roles: Roles[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    // 1. Check if user exists (protect should have already caught this, but safety first)
    if (!req.user) {
      return res
        .status(401)
        .json({ message: "Not authorized, user not found" });
    }

    // 2. Check if the user's role is in the list of allowed roles
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `User role '${req.user.role}' is not authorized to access this route`,
      });
    }

    // 3. User has permission, proceed
    next();
  };
};
