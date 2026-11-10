import { Request, Response } from "express";
import { z } from "zod";
import {
  CafeGalleryImage,
  CafeMenu,
  NiyoEvent,
} from "../models/index.js";
import { uploadCafeMenuPdf, uploadImage } from "../services/cloudinary.service.js";
import { HttpError } from "../utils/http-error.js";
import { idParamSchema, niyoEventSchema } from "../validators/admin.validators.js";

// The cafe has two menus; the row id is the menu type.
const menuTypeSchema = z.object({ type: z.enum(["food", "drinks"]) });

export async function getCafeMenu(req: Request, res: Response): Promise<void> {
  const { type } = menuTypeSchema.parse(req.params);
  const menu = await CafeMenu.findByPk(type);
  if (!menu) throw new HttpError(404, `The ${type} menu has not been uploaded yet.`);
  res.status(200).json({ data: menu });
}

export async function uploadAdminCafeMenu(
  req: Request,
  res: Response,
): Promise<void> {
  const { type } = menuTypeSchema.parse(req.params);
  if (!req.file) {
    throw new HttpError(400, "A PDF file is required in the 'menu' field.");
  }
  if (req.file.buffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
    throw new HttpError(400, "The uploaded file is not a valid PDF.");
  }

  const existingMenu = await CafeMenu.findByPk(type);
  const uploaded = await uploadCafeMenuPdf(req.file);
  await CafeMenu.upsert({
    id: type,
    pdfUrl: uploaded.pdfUrl,
    publicId: uploaded.publicId,
  });
  const menu = await CafeMenu.findByPk(type);
  if (!menu) throw new Error("The uploaded cafe menu could not be loaded.");
  res.status(req.method === "POST" && !existingMenu ? 201 : 200).json({ data: menu });
}

// Both menus, e.g. [{ id: "food", ... }, { id: "drinks", ... }].
export async function listMenu(_req: Request, res: Response): Promise<void> {
  const menus = await CafeMenu.findAll({ order: [["id", "ASC"]] });
  res.status(200).json({ data: menus });
}

// Public: only approved images.
export async function listCafeGallery(
  _req: Request,
  res: Response,
): Promise<void> {
  const images = await CafeGalleryImage.findAll({
    where: { status: "approved" },
    order: [["createdAt", "DESC"]],
  });
  res.status(200).json({ data: images });
}

// Admin: drafts and approved images, optionally filtered with ?status=draft|approved.
export async function listAdminCafeGallery(
  req: Request,
  res: Response,
): Promise<void> {
  const { status } = z
    .object({ status: z.enum(["draft", "approved"]).optional() })
    .parse(req.query);
  const images = await CafeGalleryImage.findAll({
    where: status ? { status } : {},
    order: [["createdAt", "DESC"]],
  });
  res.status(200).json({ data: images });
}

// Uploads one or many images (field "images") as drafts.
export async function uploadAdminCafeGalleryImages(
  req: Request,
  res: Response,
): Promise<void> {
  const files = Array.isArray(req.files) ? req.files : [];
  if (files.length === 0) {
    throw new HttpError(400, "At least one image file is required in the 'images' field.");
  }
  const uploads = await Promise.all(files.map((file) => uploadImage(file, "cafe/gallery")));
  const images = await CafeGalleryImage.bulkCreate(
    uploads.map((uploaded) => ({
      imageUrl: uploaded.imageUrl,
      publicId: uploaded.publicId,
      status: "draft" as const,
    })),
  );
  res.status(201).json({ data: images });
}

// Approve (publish) or move back to draft any number of images at once.
export async function updateAdminCafeGalleryStatus(
  req: Request,
  res: Response,
): Promise<void> {
  const { ids, status } = z
    .object({
      ids: z.array(z.string().uuid()).min(1).max(100),
      status: z.enum(["draft", "approved"]),
    })
    .parse(req.body);
  const [updated] = await CafeGalleryImage.update({ status }, { where: { id: ids } });
  res.status(200).json({ data: { updated, status } });
}

export async function deleteAdminCafeGalleryImage(
  req: Request,
  res: Response,
): Promise<void> {
  const { id } = idParamSchema.parse(req.params);
  const image = await CafeGalleryImage.findByPk(id);
  if (!image) throw new HttpError(404, "Cafe gallery image not found.");
  await image.destroy();
  res.status(204).end();
}

export async function listNiyoEvents(
  _req: Request,
  res: Response,
): Promise<void> {
  const events = await NiyoEvent.findAll({ order: [["createdAt", "DESC"]] });
  res.status(200).json({ data: events });
}

export async function getNiyoEvent(req: Request, res: Response): Promise<void> {
  const { id } = idParamSchema.parse(req.params);
  const event = await NiyoEvent.findByPk(id);
  if (!event) throw new HttpError(404, "Event not found.");
  res.status(200).json({ data: event });
}

// Uploads the optional cover ("image") and gallery ("images") files of an event request.
// Returns undefined for a field when no file was sent for it.
async function uploadEventFiles(
  req: Request,
): Promise<{ cover: string | undefined; gallery: string[] | undefined }> {
  const files = req.files;
  if (!files || Array.isArray(files)) return { cover: undefined, gallery: undefined };
  const cover = files.image?.[0];
  const gallery = files.images ?? [];
  const [coverImage, galleryImages] = await Promise.all([
    cover ? uploadImage(cover, "events") : undefined,
    Promise.all(gallery.map((file) => uploadImage(file, "events"))),
  ]);
  return {
    cover: coverImage?.imageUrl,
    gallery: gallery.length > 0 ? galleryImages.map((image) => image.imageUrl) : undefined,
  };
}

export async function createAdminNiyoEvent(
  req: Request,
  res: Response,
): Promise<void> {
  const uploaded = await uploadEventFiles(req);
  const input = niyoEventSchema.parse({
    ...req.body,
    imageUrl: uploaded.cover ?? req.body?.imageUrl,
  });
  const event = await NiyoEvent.create({
    ...input,
    galleryImages: uploaded.gallery ?? [],
  });
  res.status(201).json({ data: event });
}

export async function updateAdminNiyoEvent(
  req: Request,
  res: Response,
): Promise<void> {
  const { id } = idParamSchema.parse(req.params);
  const event = await NiyoEvent.findByPk(id);
  if (!event) throw new HttpError(404, "Event not found.");
  const uploaded = await uploadEventFiles(req);
  const input = niyoEventSchema.partial().strict().parse({
    ...req.body,
    imageUrl: uploaded.cover ?? req.body?.imageUrl,
  });
  await event.update({
    ...Object.fromEntries(
      Object.entries(input).filter(([, value]) => value !== undefined),
    ),
    ...(uploaded.gallery ? { galleryImages: uploaded.gallery } : {}),
  });
  res.status(200).json({ data: event });
}

export async function deleteAdminNiyoEvent(
  req: Request,
  res: Response,
): Promise<void> {
  const { id } = idParamSchema.parse(req.params);
  const event = await NiyoEvent.findByPk(id);
  if (!event) throw new HttpError(404, "Event not found.");
  await event.destroy();
  res.status(204).end();
}
