import { Router } from "express";
import {
  getHeroSlides,
  getHeroSlideById,
  createHeroSlide,
  updateHeroSlide,
  deleteHeroSlide,
} from "../controllers/hero.controller";
import { authenticate, authorize } from "../middleware/auth.middleware";

const router = Router();

// Anyone can read; only an admin can change anything.
const adminOnly = [authenticate, authorize("ADMIN")];

// GET ALL HERO SLIDES
router.get("/", getHeroSlides);

// GET SINGLE HERO SLIDE
router.get("/:id", getHeroSlideById);

// CREATE HERO SLIDE
router.post("/", adminOnly, createHeroSlide);

// UPDATE HERO SLIDE
router.put("/:id", adminOnly, updateHeroSlide);

// DELETE HERO SLIDE
router.delete("/:id", adminOnly, deleteHeroSlide);

export default router;
