import { z } from "zod";

const httpsImageUrl = z.string().url().max(2048).refine(
  (value) => new URL(value).protocol === "https:",
  "Product images must use HTTPS.",
);

export const productImagesSchema = z.object({
  front: httpsImageUrl,
  others: z.array(httpsImageUrl).optional(),
  // Legacy views, still accepted so existing products can be re-saved.
  right: httpsImageUrl.optional(),
  left: httpsImageUrl.optional(),
}).strict();

export const productAdminSchema = z.object({
  slug: z.string().trim().min(1).max(160),
  title: z.string().trim().min(1).max(200),
  artistId: z.string().uuid(),
  medium: z.string().trim().min(1).max(120),
  category: z.string().trim().min(1).max(80).optional(),
  size: z.preprocess(
    (value) => value === "" ? undefined : value,
    z.string().trim().min(1).max(120).nullable().optional(),
  ),
  price: z.coerce.number().positive().finite(),
  currency: z.string().trim().regex(/^[A-Za-z]{3}$/).transform((value) => value.toUpperCase()),
  images: productImagesSchema.optional(),
  // "draft" products are hidden from the storefront until published.
  status: z.enum(["draft", "published"]).optional(),
  // "sold" is set automatically after a successful payment; admins can set it back to "available".
  availability: z.enum(["available", "sold"]).optional(),
  description: z.preprocess(
    (value) => typeof value === "string" && value.trim() === "" ? undefined : value,
    z.string().trim().min(1).nullable().optional(),
  ),
  isActive: z.preprocess(
    (value) => value === "true" ? true : value === "false" ? false : value,
    z.boolean().optional(),
  ),
}).strict();

export const artistAdminSchema = z.object({
  slug: z.string().trim().min(1).max(120),
  name: z.string().trim().min(1).max(160),
  location: z.string().trim().min(1).max(120),
  medium: z.string().trim().min(1).max(200).optional(),
  bio: z.preprocess(
    (value) => typeof value === "string" && value.trim() === "" ? undefined : value,
    z.string().trim().min(1).nullable().optional(),
  ),
  imageUrl: z.preprocess(
    (value) => typeof value === "string" && value.trim() === "" ? undefined : value,
    z.string().url().nullable().optional(),
  ),
}).strict();

export const collectionAdminSchema = z.object({
  slug: z.string().trim().min(1).max(160),
  title: z.string().trim().min(1).max(200),
  line: z.string().trim().min(1).max(240),
  description: z.string().trim().min(1),
  imageUrl: z.string().url(),
  productSlugs: z.array(z.string().trim().min(1).max(160)).max(100),
  displayOrder: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
}).strict();

export const orderStatusSchema = z.object({
  status: z.enum([
    "confirmed",
    "processing",
    "ready_for_shipment",
    "shipped",
    "in_transit",
    "delivered",
    "cancelled",
    "refunded",
  ]),
}).strict();

export const orderNoteSchema = z.object({
  note: z.string().trim().min(1).max(5000),
}).strict();

export const shippingUpdateSchema = z.object({
  trackingNumber: z.string().trim().min(1).max(120).nullable().optional(),
  trackingUrl: z.string().url().max(2048).nullable().optional(),
  shippedAt: z.string().datetime().nullable().optional(),
  shippingNotes: z.string().trim().max(5000).nullable().optional(),
  status: z.enum(["ready_for_shipment", "shipped", "in_transit", "delivered"]).optional(),
}).strict();

export const notificationRecipientSchema = z.object({
  email: z.string().trim().email().max(254),
}).strict();

export const adminOrderQuerySchema = z.object({
  q: z.string().trim().max(160).optional(),
  status: z.enum([
    "pending_payment",
    "confirmed",
    "processing",
    "ready_for_shipment",
    "shipped",
    "in_transit",
    "delivered",
    "cancelled",
    "refunded",
  ]).optional(),
  paymentStatus: z.enum(["pending", "successful", "failed", "refunded"]).optional(),
  from: z.string().date().optional(),
  to: z.string().date().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
}).strict();

export const adminDashboardQuerySchema = z.object({
  from: z.string().date().optional(),
  to: z.string().date().optional(),
}).strict().superRefine((query, context) => {
  if (query.from && query.to) {
    const from = Date.parse(`${query.from}T00:00:00.000Z`);
    const to = Date.parse(`${query.to}T00:00:00.000Z`);
    if (from > to) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["to"],
        message: "The end date must be on or after the start date.",
      });
    } else if (to - from > 365 * 86_400_000) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["to"],
        message: "The selected date range cannot exceed 366 days.",
      });
    }
  }
});

export const digitalDeliverySchema = z.object({
  itemId: z.string().uuid(),
  deliveryUrl: z.string().url().max(2048).refine(
    (value) => new URL(value).protocol === "https:",
    "The delivery URL must use HTTPS.",
  ),
}).strict();

export const contactStatusSchema = z.object({
  status: z.enum(["new", "read", "replied"]),
}).strict();

export const niyoEventSchema = z.object({
  title: z.string().trim().min(1).max(200),
  date: z.string().trim().min(1).max(120),
  location: z.string().trim().min(1).max(200),
  imageUrl: z.string().url().max(2048).refine(
    (value) => new URL(value).protocol === "https:",
    "Event images must use HTTPS.",
  ),
  description: z.string().trim().min(1).max(10000),
}).strict();

export const idParamSchema = z.object({
  id: z.string().uuid(),
});
