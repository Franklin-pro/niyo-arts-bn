import { Router } from "express";
import {
  getCafeMenu,
  getAdminFoundationPage,
  getNiyoEvent,
  listCafeGallery,
  listMenu,
  listNiyoEvents,
} from "../controllers/content.controller.js";
import { asyncHandler } from "../utils/async-handler.js";

const router = Router();

router.get("/cafe/menu", asyncHandler(listMenu));
router.get("/cafe/menu/:type", asyncHandler(getCafeMenu));
router.get("/cafe/gallery", asyncHandler(listCafeGallery));
router.get("/events", asyncHandler(listNiyoEvents));
router.get("/events/:id", asyncHandler(getNiyoEvent));
router.get("/foundation/pageview", asyncHandler(getAdminFoundationPage));

export default router;
