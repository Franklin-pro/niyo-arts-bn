import { v2 as cloudinary } from "cloudinary";
import { randomUUID } from "node:crypto";
import { HttpError } from "../utils/http-error.js";

export interface UploadedImage {
  imageUrl: string;
  publicId: string;
}

export interface UploadedPdf {
  pdfUrl: string;
  publicId: string;
}

function getImagePublicId(imageUrl: string): string | undefined {
  try {
    const url = new URL(imageUrl);
    if (!url.hostname.endsWith("cloudinary.com")) return undefined;
    const uploadIndex = url.pathname.split("/").indexOf("upload");
    if (uploadIndex < 0) return undefined;

    // Skip optional delivery transformations and the version segment.
    const parts = url.pathname.split("/").slice(uploadIndex + 1).filter(Boolean);
    while (parts.length) {
      const first = parts[0];
      if (first === undefined || (!/^(?:[a-z]_|t_)/.test(first) && !/^v\d+$/.test(first))) break;
      parts.shift();
    }
    if (!parts.length) return undefined;
    const last = parts[parts.length - 1];
    if (last === undefined) return undefined;
    parts[parts.length - 1] = last.replace(/\.[^.]+$/, "");
    return decodeURIComponent(parts.join("/")) || undefined;
  } catch {
    return undefined;
  }
}

export async function deleteImage(imageUrl: string): Promise<void> {
  configureCloudinary();
  const publicId = getImagePublicId(imageUrl);
  if (!publicId) return;

  const result = await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
  if (result.result !== "ok" && result.result !== "not found") {
    throw new HttpError(500, "Failed to delete artwork image from Cloudinary.");
  }
}

function configureCloudinary(): void {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } =
    process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new HttpError(503, "Cloudinary uploads are not configured.");
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export function uploadImage(
  image: Express.Multer.File,
  subfolder?: string,
): Promise<UploadedImage> {
  configureCloudinary();
  const folder = [process.env.CLOUDINARY_FOLDER || "niyo-arts", subfolder]
    .filter(Boolean)
    .join("/");

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        public_id: randomUUID(),
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        if (!result) {
          reject(new Error("Cloudinary did not return an upload result."));
          return;
        }
        resolve({ imageUrl: result.secure_url, publicId: result.public_id });
      },
    );
    stream.end(image.buffer);
  });
}

export function uploadCafeMenuPdf(
  pdf: Express.Multer.File,
): Promise<UploadedPdf> {
  configureCloudinary();
  const folder = [process.env.CLOUDINARY_FOLDER || "niyo-arts", "cafe"]
    .join("/");

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "raw",
        public_id: `menu-${randomUUID()}.pdf`,
        use_filename: false,
        unique_filename: false,
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        if (!result) {
          reject(new Error("Cloudinary did not return an upload result."));
          return;
        }
        resolve({ pdfUrl: result.secure_url, publicId: result.public_id });
      },
    );
    stream.end(pdf.buffer);
  });
}
