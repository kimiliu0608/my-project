import jwt from "jsonwebtoken";
import { Response } from "express";

const generateToken = (res: Response, userId: string) => {
  // 1. Create the token payload
  const token = jwt.sign({ userId }, process.env.JWT_SECRET as string, {
    expiresIn: "30d", // Token lives for 30 days
    algorithm: "HS512", // Strong hashing algorithm
  });

  // 2. Attach token to the response as a cookie
  res.cookie("jwt", token, {
    httpOnly: true, // Prevents JavaScript (XSS attacks) from reading the token
    secure: process.env.NODE_ENV !== "development", // Use HTTPS in production
    sameSite: "strict", // CSRF protection
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 Days in milliseconds
    path: "/", // Cookie valid for entire site
  });
};

export default generateToken;
