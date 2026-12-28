import { Router } from "express";
import {
  getProducts,
  getProductById,
  getCategories,
  getFeaturedProducts,
  getRelatedProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/product.controller";
import { authenticate, authorize } from "../middleware/auth.middleware";

const router = Router();

// Anyone can read; only an admin can change anything.
const adminOnly = [authenticate, authorize("ADMIN")];

router.get("/", getProducts);
router.get("/featured", getFeaturedProducts);
router.get("/categories", getCategories);

router.get("/:id", getProductById);

router.post("/", adminOnly, createProduct);
router.put("/:id", adminOnly, updateProduct);
router.delete("/:id", adminOnly, deleteProduct);

router.get("/:id/related", getRelatedProducts);

export default router;