import multer from "multer";
import { HttpError } from "../utils/http-error.js";

const imageFileFilter: multer.Options["fileFilter"] = (_req, file, callback) => {
  if (
    !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(
      file.mimetype,
    )
  ) {
    callback(
      new HttpError(400, "Only JPEG, PNG, WebP, and GIF images are allowed."),
    );
    return;
  }
  callback(null, true);
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 3 },
  fileFilter: imageFileFilter,
});

export const uploadSingleImage = upload.single("image");
// "front" is the required main view; "others" are any number of extra views.
const productUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: imageFileFilter,
});
export const uploadProductImages = productUpload.fields([
  { name: "front", maxCount: 1 },
  { name: "others" },
]);

export const MAX_EVENT_GALLERY_IMAGES = 10;
const eventUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: MAX_EVENT_GALLERY_IMAGES + 1 },
  fileFilter: imageFileFilter,
});
// "image" is the optional cover; "images" are the event's gallery photos.
export const uploadEventImages = eventUpload.fields([
  { name: "image", maxCount: 1 },
  { name: "images", maxCount: MAX_EVENT_GALLERY_IMAGES },
]);

export const MAX_CAFE_GALLERY_UPLOAD = 20;
const cafeGalleryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: MAX_CAFE_GALLERY_UPLOAD },
  fileFilter: imageFileFilter,
});
// Several images at once in the "images" field.
export const uploadCafeGalleryImages = cafeGalleryUpload.array(
  "images",
  MAX_CAFE_GALLERY_UPLOAD,
);

const pdfUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (
      file.mimetype !== "application/pdf" ||
      !file.originalname.toLowerCase().endsWith(".pdf")
    ) {
      callback(new HttpError(400, "Only PDF menu files are allowed."));
      return;
    }
    callback(null, true);
  },
});

export const uploadSinglePdf = pdfUpload.single("menu");
