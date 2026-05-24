import express from "express";
import { globalSearch } from "../controllers/search";
import { protect } from "../middleware/authMiddleware";

const searchRouter = express.Router();

searchRouter.get("/", protect, globalSearch);

export default searchRouter;
