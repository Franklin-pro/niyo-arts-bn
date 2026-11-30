import { Router } from "express";
import {
  adminArtistDetails,
  adminCollectionDetails,
  addAdminOrderNote,
  addNotificationRecipient,
  createAdminArtist,
  createAdminCollection,
  createAdminProduct,
  deleteAdminArtist,
  deleteAdminCollection,
  deleteAdminContact,
  deleteAdminProduct,
  deleteNotificationRecipient,
  getAdminDashboard,
  listAdminArtists,
  listAdminCollections,
  listAdminContacts,
  listAdminOrders,
  getAdminOrder,
  listAdminProducts,
  listNotificationRecipients,
  updateAdminArtist,
  updateAdminCollection,
  updateAdminCollectionStatus,
  updateAdminContact,
  updateAdminOrder,
  updateAdminShipping,
  updateAdminProduct,
  updateAdminProductStatus,
  updateAdminProductAvailability,
  markDigitalDelivery,
  uploadAdminImage,
  uploadAdminProductImages,
} from "../controllers/admin.controller.js";
import {
  createAdminNiyoEvent,
  deleteAdminCafeGalleryImage,
  deleteAdminNiyoEvent,
  listAdminCafeGallery,
  listMenu,
  listNiyoEvents,
  updateAdminCafeGalleryStatus,
  updateAdminNiyoEvent,
  uploadAdminCafeGalleryImages,
  uploadAdminCafeMenu,
  createAdminFoundationPage,
  deleteAdminFoundationGalleryImage,
  deleteAdminFoundationPage,
  getAdminFoundationPage,
  updateAdminFoundationGalleryImage,
  updateAdminFoundationPage,
} from "../controllers/content.controller.js";
import { requireAdmin, requireAuth } from "../middleware/auth.middleware.js";
import {
  uploadCafeGalleryImages,
  uploadSingleImage,
  uploadSinglePdf,
  uploadProductImages,
  uploadEventImages,
} from "../middleware/image-upload.middleware.js";
import { asyncHandler } from "../utils/async-handler.js";
import { deleteOrder } from "../controllers/order.controller.js";

const router = Router();
router.use(asyncHandler(requireAuth), requireAdmin);

router.post("/images", uploadSingleImage, asyncHandler(uploadAdminImage));
router.post("/products/images", uploadProductImages, asyncHandler(uploadAdminProductImages));
router.post("/cafe/menu/:type", uploadSinglePdf, asyncHandler(uploadAdminCafeMenu));
router.put("/cafe/menu/:type", uploadSinglePdf, asyncHandler(uploadAdminCafeMenu));
router.get("/cafe/menu", asyncHandler(listMenu));
router.get("/cafe/gallery", asyncHandler(listAdminCafeGallery));
router.post("/cafe/gallery", uploadCafeGalleryImages, asyncHandler(uploadAdminCafeGalleryImages));
router.patch("/cafe/gallery/status", asyncHandler(updateAdminCafeGalleryStatus));
router.delete("/cafe/gallery/:id", asyncHandler(deleteAdminCafeGalleryImage));
router.get("/events", asyncHandler(listNiyoEvents));
router.post("/events", uploadEventImages, asyncHandler(createAdminNiyoEvent));
router.put("/events/:id", uploadEventImages, asyncHandler(updateAdminNiyoEvent));
router.delete("/events/:id", asyncHandler(deleteAdminNiyoEvent));
router.get("/foundation/pageview", asyncHandler(getAdminFoundationPage));
router.post("/foundation/pageview", asyncHandler(createAdminFoundationPage));
router.put("/foundation/pageview", asyncHandler(updateAdminFoundationPage));
router.delete("/foundation/pageview", asyncHandler(deleteAdminFoundationPage));
router.put("/foundation/pageview/gallery/:id", asyncHandler(updateAdminFoundationGalleryImage));
router.delete("/foundation/pageview/gallery/:id", asyncHandler(deleteAdminFoundationGalleryImage));
router.get("/products", asyncHandler(listAdminProducts));
router.post("/products", uploadProductImages, asyncHandler(createAdminProduct));
router.put("/products/:slug", uploadProductImages, asyncHandler(updateAdminProduct));
router.patch("/products/:slug/status", asyncHandler(updateAdminProductStatus));
router.patch("/products/:slug/availability", asyncHandler(updateAdminProductAvailability));
router.delete("/products/:slug", asyncHandler(deleteAdminProduct));

router.get("/artists", asyncHandler(listAdminArtists));
router.get("/artists/:slug", asyncHandler(adminArtistDetails));
router.post("/artists", asyncHandler(createAdminArtist));
router.put("/artists/:slug", asyncHandler(updateAdminArtist));
router.delete("/artists/:slug", asyncHandler(deleteAdminArtist));

router.get("/collections", asyncHandler(listAdminCollections));
router.get("/collections/:slug", asyncHandler(adminCollectionDetails));
router.post("/collections", asyncHandler(createAdminCollection));
router.put("/collections/:slug", asyncHandler(updateAdminCollection));
router.patch("/collections/:slug/status", asyncHandler(updateAdminCollectionStatus));
router.delete("/collections/:slug", asyncHandler(deleteAdminCollection));

router.get("/dashboard", asyncHandler(getAdminDashboard));
router.get("/orders", asyncHandler(listAdminOrders));
router.get("/orders/:reference", asyncHandler(getAdminOrder));
router.patch("/orders/:reference", asyncHandler(updateAdminOrder));
router.post("/orders/:reference/notes", asyncHandler(addAdminOrderNote));
router.patch("/orders/:reference/shipping", asyncHandler(updateAdminShipping));
router.patch("/orders/:reference/digital-delivery", asyncHandler(markDigitalDelivery));
router.delete("/orders/:orderId", asyncHandler(deleteOrder))
router.get("/notification-recipients", asyncHandler(listNotificationRecipients));
router.post("/notification-recipients", asyncHandler(addNotificationRecipient));
router.delete("/notification-recipients/:id", asyncHandler(deleteNotificationRecipient));

router.get("/contacts", asyncHandler(listAdminContacts));
router.patch("/contacts/:id", asyncHandler(updateAdminContact));
router.delete("/contacts/:id", asyncHandler(deleteAdminContact));

export default router;
