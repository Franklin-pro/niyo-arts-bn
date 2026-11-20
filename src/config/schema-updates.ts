import { DataTypes } from "sequelize";
import { sequelize } from "./database.js";

export async function applySchemaUpdates(): Promise<void> {
  const queryInterface = sequelize.getQueryInterface();
  const cartColumns = await queryInterface.describeTable("carts");
  if (!cartColumns.userId) {
    await queryInterface.addColumn("carts", "userId", {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: "users", key: "id" },
      onDelete: "CASCADE",
    });
  }

  const orderColumns = await queryInterface.describeTable("orders");
  if (!orderColumns.userId) {
    await queryInterface.addColumn("orders", "userId", {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: "users", key: "id" },
      onDelete: "SET NULL",
    });
  }

  const userColumns = await queryInterface.describeTable("users");
  if (!userColumns.tokenVersion) {
    await queryInterface.addColumn("users", "tokenVersion", {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    });
  }
  if (!userColumns.phone) {
    await queryInterface.addColumn("users", "phone", {
      type: DataTypes.STRING(40),
      allowNull: true,
    });
  }

  const updatedOrderColumns = await queryInterface.describeTable("orders");
  if (!updatedOrderColumns.paymentReference) {
    await queryInterface.addColumn("orders", "paymentReference", {
      type: DataTypes.STRING(80),
      allowNull: true,
    });
  }
  if (!updatedOrderColumns.paymentUrl) {
    await queryInterface.addColumn("orders", "paymentUrl", {
      type: DataTypes.TEXT,
      allowNull: true,
    });
  }

  const productColumns = await queryInterface.describeTable("products");
  if (!productColumns.kind) {
    await queryInterface.addColumn("products", "kind", {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: "physical",
    });
  }

  const extendedOrderColumns = await queryInterface.describeTable("orders");
  if (!extendedOrderColumns.subtotal) {
    await queryInterface.addColumn("orders", "subtotal", {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    });
  }
  if (!extendedOrderColumns.shippingCost) {
    await queryInterface.addColumn("orders", "shippingCost", {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    });
  }
  if (!extendedOrderColumns.checkoutKey) {
    await queryInterface.addColumn("orders", "checkoutKey", {
      type: DataTypes.STRING(160),
      allowNull: true,
      unique: true,
    });
  }
  if (extendedOrderColumns.shippingAddress?.allowNull === false) {
    await queryInterface.changeColumn("orders", "shippingAddress", {
      type: DataTypes.JSONB,
      allowNull: true,
    });
  }
  for (const [column, definition] of [
    ["trackingNumber", { type: DataTypes.STRING(120), allowNull: true }],
    ["trackingUrl", { type: DataTypes.TEXT, allowNull: true }],
    ["shippedAt", { type: DataTypes.DATE, allowNull: true }],
    ["shippingNotes", { type: DataTypes.TEXT, allowNull: true }],
  ] as const) {
    if (!extendedOrderColumns[column]) {
      await queryInterface.addColumn("orders", column, definition);
    }
  }

  const orderItemColumns = await queryInterface.describeTable("order_items");
  if (!orderItemColumns.productKind) {
    await queryInterface.addColumn("order_items", "productKind", {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: "physical",
    });
  }
  if (!orderItemColumns.digitalDeliveryStatus) {
    await queryInterface.addColumn("order_items", "digitalDeliveryStatus", {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: "pending",
    });
  }
  if (!orderItemColumns.digitalDeliveryUrl) {
    await queryInterface.addColumn("order_items", "digitalDeliveryUrl", {
      type: DataTypes.TEXT,
      allowNull: true,
    });
  }
}

export async function makeArtistImageUrlNullable(): Promise<void> {
  const queryInterface = sequelize.getQueryInterface();
  const artistColumns = await queryInterface.describeTable("artists");
  if (artistColumns.imageUrl?.allowNull === false) {
    await queryInterface.changeColumn("artists", "imageUrl", {
      type: DataTypes.TEXT,
      allowNull: true,
    });
  }
}

export async function makeArtistMediumNullable(): Promise<void> {
  const queryInterface = sequelize.getQueryInterface();
  const artistColumns = await queryInterface.describeTable("artists");
  if (artistColumns.medium?.allowNull === false) {
    await queryInterface.changeColumn("artists", "medium", {
      type: DataTypes.STRING(200),
      allowNull: true,
    });
  }
}

export async function makeArtistBioNullable(): Promise<void> {
  const queryInterface = sequelize.getQueryInterface();
  const artistColumns = await queryInterface.describeTable("artists");
  if (artistColumns.bio?.allowNull === false) {
    await queryInterface.changeColumn("artists", "bio", {
      type: DataTypes.TEXT,
      allowNull: true,
    });
  }
}

export async function makeProductDescriptionNullable(): Promise<void> {
  const queryInterface = sequelize.getQueryInterface();
  const productColumns = await queryInterface.describeTable("products");
  if (productColumns.description?.allowNull === false) {
    await queryInterface.changeColumn("products", "description", {
      type: DataTypes.TEXT,
      allowNull: true,
    });
  }
}

export async function makeProductCategoryNullable(): Promise<void> {
  const queryInterface = sequelize.getQueryInterface();
  const productColumns = await queryInterface.describeTable("products");
  if (productColumns.category?.allowNull === false) {
    await queryInterface.changeColumn("products", "category", {
      type: DataTypes.STRING(80),
      allowNull: true,
    });
  }
}

export async function addProductImages(): Promise<void> {
  const queryInterface = sequelize.getQueryInterface();
  const productColumns = await queryInterface.describeTable("products");
  if (!productColumns.images) {
    await queryInterface.addColumn("products", "images", {
      type: DataTypes.JSONB,
      allowNull: true,
    });
  }
}

export async function addProductSize(): Promise<void> {
  const queryInterface = sequelize.getQueryInterface();
  const productColumns = await queryInterface.describeTable("products");
  if (!productColumns.size) {
    await queryInterface.addColumn("products", "size", {
      type: DataTypes.STRING(120),
      allowNull: true,
    });
  }

  const orderItemColumns = await queryInterface.describeTable("order_items");
  if (!orderItemColumns.size) {
    await queryInterface.addColumn("order_items", "size", {
      type: DataTypes.STRING(120),
      allowNull: true,
    });
  }
}

// Foreign-key columns are not indexed automatically by PostgreSQL; without these,
// joins and per-order/per-artist lookups scan whole tables as data grows.
export async function addForeignKeyIndexes(): Promise<void> {
  const indexes = [
    ["products", "artistId"],
    ["carts", "userId"],
    ["cart_items", "cartId"],
    ["cart_items", "productSlug"],
    ["orders", "userId"],
    ["order_items", "orderId"],
    ["payment_attempts", "orderId"],
    ["order_status_history", "orderId"],
    ["order_notes", "orderId"],
    ["email_notification_logs", "orderId"],
  ] as const;
  for (const [table, column] of indexes) {
    await sequelize.query(
      `CREATE INDEX IF NOT EXISTS "idx_${table}_${column}" ON "${table}" ("${column}")`,
    );
  }
}

export async function addNiyoEventDateAndLocation(): Promise<void> {
  const queryInterface = sequelize.getQueryInterface();
  const eventColumns = await queryInterface.describeTable("niyo_events");
  if (!eventColumns.date) {
    await queryInterface.addColumn("niyo_events", "date", {
      type: DataTypes.STRING(120),
      allowNull: true,
    });
  }
  if (!eventColumns.location) {
    await queryInterface.addColumn("niyo_events", "location", {
      type: DataTypes.STRING(200),
      allowNull: true,
    });
  }
}

// Menus are now stored per type ("food" / "drinks"); the old single menu becomes the food menu.
export async function splitCafeMenuByType(): Promise<void> {
  await sequelize.query(`UPDATE "cafe_menu" SET "id" = 'food' WHERE "id" = 'current'`);
}

// Gallery images need a draft/approved state. Existing images were already public, so they stay approved.
export async function addCafeGalleryStatus(): Promise<void> {
  const queryInterface = sequelize.getQueryInterface();
  const columns = await queryInterface.describeTable("cafe_gallery_images");
  if (!columns.status) {
    await queryInterface.addColumn("cafe_gallery_images", "status", {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: "approved",
    });
    await sequelize.query(
      `ALTER TABLE "cafe_gallery_images" ALTER COLUMN "status" SET DEFAULT 'draft'`,
    );
  }
}

// Existing products are already live, so they stay published.
export async function addProductStatus(): Promise<void> {
  const queryInterface = sequelize.getQueryInterface();
  const columns = await queryInterface.describeTable("products");
  if (!columns.status) {
    await queryInterface.addColumn("products", "status", {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: "published",
    });
  }
}

// The product's "type" (e.g. Painting) is really its medium; keep existing values.
export async function renameProductTypeToMedium(): Promise<void> {
  const queryInterface = sequelize.getQueryInterface();
  const columns = await queryInterface.describeTable("products");
  if (columns.type && !columns.medium) {
    await queryInterface.renameColumn("products", "type", "medium");
  }
}

export async function addProductAvailability(): Promise<void> {
  const queryInterface = sequelize.getQueryInterface();
  const columns = await queryInterface.describeTable("products");
  if (!columns.availability) {
    await queryInterface.addColumn("products", "availability", {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: "available",
    });
  }
}

export async function addNiyoEventGalleryImages(): Promise<void> {
  const queryInterface = sequelize.getQueryInterface();
  const eventColumns = await queryInterface.describeTable("niyo_events");
  if (!eventColumns.galleryImages) {
    await queryInterface.addColumn("niyo_events", "galleryImages", {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    });
  }
}

export async function addFoundationPageContentFields(): Promise<void> {
  const queryInterface = sequelize.getQueryInterface();
  const columns = await queryInterface.describeTable("foundation_pages");
  const additions = [
    ["donateUrl", { type: DataTypes.TEXT, allowNull: true }],
    ["heroTitle", { type: DataTypes.STRING(240), allowNull: true }],
    ["introTitle", { type: DataTypes.STRING(240), allowNull: true }],
    ["introImageUrl", { type: DataTypes.TEXT, allowNull: true }],
  ] as const;
  for (const [column, definition] of additions) {
    if (!columns[column]) await queryInterface.addColumn("foundation_pages", column, definition);
  }
}
