import { Request, Response } from "express";
import { z } from "zod";
import {
  CafeGalleryImage,
  CafeMenu,
  FoundationGalleryImage,
  FoundationPage,
  NiyoEvent,
} from "../models/index.js";
import { uploadCafeMenuPdf, uploadImage } from "../services/cloudinary.service.js";
import { HttpError } from "../utils/http-error.js";
import { idParamSchema, niyoEventSchema } from "../validators/admin.validators.js";

// The cafe has two menus; the row id is the menu type.
const menuTypeSchema = z.object({ type: z.enum(["food", "drinks"]) });

const foundationPageSchema = z.object({
  title: z.string().trim().min(1).max(240),
  donate_url: z.string().url().nullable().optional(),
  hero_title: z.string().trim().max(240).nullable().optional(),
  hero_image_url: z.string().url().nullable().optional(),
  intro_title: z.string().trim().max(240).nullable().optional(),
  intro_text: z.string().trim().nullable().optional(),
  intro_image_url: z.string().url().nullable().optional(),
  description: z.string().trim().nullable().optional(),
  year_established: z.coerce.number().int().min(1800).max(2200).nullable().optional(),
  activities_description: z.string().trim().nullable().optional(),
  impact_description: z.string().trim().nullable().optional(),
  contribution_percentage: z.coerce.number().min(0).max(100).nullable().optional(),
  donation_button_text: z.string().trim().max(120).nullable().optional(),
  hero_image: z.object({
    image_url: z.string().url().nullable().optional(),
    alt_text: z.string().trim().max(500).nullable().optional(),
    caption: z.string().trim().nullable().optional(),
  }).strict().optional(),
  gallery_images: z.array(z.object({
    image_url: z.string().url(),
    alt_text: z.string().trim().max(500).nullable().optional(),
    caption: z.string().trim().nullable().optional(),
    display_order: z.coerce.number().int().min(0).optional(),
  }).strict()).max(100).optional(),
}).strict();

const foundationImageUpdateSchema = z.object({
  image_url: z.string().url().optional(),
  alt_text: z.string().trim().max(500).nullable().optional(),
  caption: z.string().trim().nullable().optional(),
  display_order: z.coerce.number().int().min(0).optional(),
}).strict().refine((value) => Object.keys(value).length > 0, "At least one image field is required.");

function serializeFoundation(page: FoundationPage, gallery: FoundationGalleryImage[]) {
  return {
    id: 1,
    title: page.title,
    donate_url: page.donateUrl,
    hero_title: page.heroTitle,
    hero_image_url: page.heroImageUrl,
    intro_title: page.introTitle,
    intro_text: page.description,
    intro_image_url: page.introImageUrl,
    description: page.description,
    year_established: page.yearEstablished,
    activities_description: page.activitiesDescription,
    impact_description: page.impactDescription,
    contribution_percentage: page.contributionPercentage === null ? null : Number(page.contributionPercentage),
    donation_button_text: page.donationButtonText,
    hero_image: page.heroImageUrl ? {
      id: 1,
      image_url: page.heroImageUrl,
      alt_text: page.heroAltText,
      caption: page.heroCaption,
    } : null,
    gallery_images: gallery.map((image) => ({
      id: image.id,
      image_url: image.imageUrl,
      alt_text: image.altText,
      caption: image.caption,
      display_order: image.displayOrder,
    })),
  };
}

export async function getAdminFoundationPage(_req: Request, res: Response): Promise<void> {
  const page = await FoundationPage.findByPk("1");
  if (!page) {
    res.status(204).end();
    return;
  }
  const gallery = await FoundationGalleryImage.findAll({ order: [["displayOrder", "ASC"], ["createdAt", "ASC"]] });
  res.status(200).json({ success: true, data: serializeFoundation(page, gallery) });
}

export async function createAdminFoundationPage(req: Request, res: Response): Promise<void> {
  if (await FoundationPage.findByPk("1")) throw new HttpError(409, "Foundation page already exists. Use PUT to update it.");
  const input = foundationPageSchema.parse(req.body);
  const { gallery_images: gallery, hero_image: hero, ...fields } = input;
  const page = await FoundationPage.create({
    id: "1",
    title: fields.title,
    donateUrl: fields.donate_url ?? null,
    heroTitle: fields.hero_title ?? null,
    introTitle: fields.intro_title ?? null,
    introImageUrl: fields.intro_image_url ?? null,
    description: fields.intro_text ?? fields.description ?? null,
    yearEstablished: fields.year_established ?? null,
    activitiesDescription: fields.activities_description ?? null,
    impactDescription: fields.impact_description ?? null,
    contributionPercentage: fields.contribution_percentage ?? null,
    donationButtonText: fields.donation_button_text ?? null,
    heroImageUrl: hero?.image_url ?? null,
    heroAltText: hero?.alt_text ?? null,
    heroCaption: hero?.caption ?? null,
  });
  if (gallery?.length) await FoundationGalleryImage.bulkCreate(gallery.map((image) => ({
    imageUrl: image.image_url,
    altText: image.alt_text ?? null,
    caption: image.caption ?? null,
    displayOrder: image.display_order ?? 0,
  })));
  const images = await FoundationGalleryImage.findAll({ order: [["displayOrder", "ASC"], ["createdAt", "ASC"]] });
  res.status(201).json({ success: true, data: serializeFoundation(page, images) });
}

export async function updateAdminFoundationPage(req: Request, res: Response): Promise<void> {
  const page = await FoundationPage.findByPk("1");
  if (!page) throw new HttpError(404, "Foundation page has not been created.");
  const input = foundationPageSchema.partial().strict().parse(req.body);
  const { gallery_images: gallery, hero_image: hero, ...fields } = input;
  await page.update({
    ...(fields.title !== undefined ? { title: fields.title } : {}),
    ...(fields.donate_url !== undefined ? { donateUrl: fields.donate_url } : {}),
    ...(fields.hero_title !== undefined ? { heroTitle: fields.hero_title } : {}),
    ...(fields.hero_image_url !== undefined ? { heroImageUrl: fields.hero_image_url } : {}),
    ...(fields.intro_title !== undefined ? { introTitle: fields.intro_title } : {}),
    ...(fields.intro_text !== undefined ? { description: fields.intro_text } : {}),
    ...(fields.intro_image_url !== undefined ? { introImageUrl: fields.intro_image_url } : {}),
    ...(fields.description !== undefined ? { description: fields.description } : {}),
    ...(fields.year_established !== undefined ? { yearEstablished: fields.year_established } : {}),
    ...(fields.activities_description !== undefined ? { activitiesDescription: fields.activities_description } : {}),
    ...(fields.impact_description !== undefined ? { impactDescription: fields.impact_description } : {}),
    ...(fields.contribution_percentage !== undefined ? { contributionPercentage: fields.contribution_percentage } : {}),
    ...(fields.donation_button_text !== undefined ? { donationButtonText: fields.donation_button_text } : {}),
    ...(hero?.image_url !== undefined ? { heroImageUrl: hero.image_url } : {}),
    ...(hero?.alt_text !== undefined ? { heroAltText: hero.alt_text } : {}),
    ...(hero?.caption !== undefined ? { heroCaption: hero.caption } : {}),
  });
  if (gallery) {
    await FoundationGalleryImage.destroy({ where: {} });
    if (gallery.length) await FoundationGalleryImage.bulkCreate(gallery.map((image) => ({
      imageUrl: image.image_url,
      altText: image.alt_text ?? null,
      caption: image.caption ?? null,
      displayOrder: image.display_order ?? 0,
    })));
  }
  const images = await FoundationGalleryImage.findAll({ order: [["displayOrder", "ASC"], ["createdAt", "ASC"]] });
  res.status(200).json({ success: true, data: serializeFoundation(page, images) });
}

export async function deleteAdminFoundationPage(_req: Request, res: Response): Promise<void> {
  await FoundationGalleryImage.destroy({ where: {} });
  const deleted = await FoundationPage.destroy({ where: { id: "1" } });
  if (!deleted) throw new HttpError(404, "Foundation page has not been created.");
  res.status(204).end();
}

export async function updateAdminFoundationGalleryImage(req: Request, res: Response): Promise<void> {
  const { id } = idParamSchema.parse(req.params);
  const input = foundationImageUpdateSchema.parse(req.body);
  const image = await FoundationGalleryImage.findByPk(id);
  if (!image) throw new HttpError(404, "Foundation gallery image not found.");
  await image.update({
    ...(input.image_url !== undefined ? { imageUrl: input.image_url } : {}),
    ...(input.alt_text !== undefined ? { altText: input.alt_text } : {}),
    ...(input.caption !== undefined ? { caption: input.caption } : {}),
    ...(input.display_order !== undefined ? { displayOrder: input.display_order } : {}),
  });
  res.status(200).json({ success: true, data: {
    id: image.id,
    image_url: image.imageUrl,
    alt_text: image.altText,
    caption: image.caption,
    display_order: image.displayOrder,
  } });
}

export async function deleteAdminFoundationGalleryImage(req: Request, res: Response): Promise<void> {
  const { id } = idParamSchema.parse(req.params);
  const image = await FoundationGalleryImage.findByPk(id);
  if (!image) throw new HttpError(404, "Foundation gallery image not found.");
  await image.destroy();
  res.status(204).end();
}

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
