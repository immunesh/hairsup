import { Router } from "express";
import {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/category.controller";
import { authenticate, authorize } from "../middleware/auth.middleware";

const router = Router();

// Anyone can read; only an admin can change anything.
const adminOnly = [authenticate, authorize("ADMIN")];

// GET ALL CATEGORIES
router.get("/", getCategories);

// GET SINGLE CATEGORY
router.get("/:id", getCategoryById);

// CREATE CATEGORY
router.post("/", adminOnly, createCategory);

// UPDATE CATEGORY
router.put("/:id", adminOnly, updateCategory);

// DELETE CATEGORY
router.delete("/:id", adminOnly, deleteCategory);

export default router;