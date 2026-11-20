import { QueryTypes } from "sequelize";
import {
  applySchemaUpdates,
  addProductImages,
  addForeignKeyIndexes,
  addNiyoEventDateAndLocation,
  addNiyoEventGalleryImages,
  addProductSize,
  addProductStatus,
  addProductAvailability,
  renameProductTypeToMedium,
  addCafeGalleryStatus,
  splitCafeMenuByType,
  makeArtistMediumNullable,
  makeProductCategoryNullable,
  makeArtistImageUrlNullable,
  makeArtistBioNullable,
  makeProductDescriptionNullable,
  addFoundationPageContentFields,
} from "../config/schema-updates.js";
import { sequelize } from "../config/database.js";

const migrations = [
  {
    version: "202611030001_order_fulfillment",
    up: applySchemaUpdates,
  },
  {
    version: "202611050001_artist_image_nullable",
    up: makeArtistImageUrlNullable,
  },
  {
    version: "202611060001_product_images",
    up: addProductImages,
  },
  {
    version: "202611060002_product_size",
    up: addProductSize,
  },
  {
    version: "202611090001_foreign_key_indexes",
    up: addForeignKeyIndexes,
  },
  {
    version: "202611100001_niyo_event_date_location",
    up: addNiyoEventDateAndLocation,
  },
  {
    version: "202611100002_niyo_event_gallery_images",
    up: addNiyoEventGalleryImages,
  },
  {
    version: "202611100003_cafe_menu_types",
    up: splitCafeMenuByType,
  },
  {
    version: "202611100004_cafe_gallery_status",
    up: addCafeGalleryStatus,
  },
  {
    version: "202611100005_product_status",
    up: addProductStatus,
  },
  {
    version: "202611100006_product_availability",
    up: addProductAvailability,
  },
  {
    version: "202611100007_product_type_to_medium",
    up: renameProductTypeToMedium,
  },
  {
    version: "202611100008_artist_medium_nullable",
    up: makeArtistMediumNullable,
  },
  {
    version: "202611100009_product_category_nullable",
    up: makeProductCategoryNullable,
  },
  {
    version: "202611190001_artist_bio_product_description_nullable",
    up: async () => {
      await makeArtistBioNullable();
      await makeProductDescriptionNullable();
    },
  },
  {
    version: "202611200001_foundation_page_content_fields",
    up: addFoundationPageContentFields,
  },
] as const;

export async function runMigrations(): Promise<void> {
  await sequelize.query(`
    CREATE TABLE IF NOT EXISTS "schema_migrations" (
      "version" VARCHAR(80) PRIMARY KEY,
      "appliedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  for (const migration of migrations) {
    const applied = await sequelize.query<{ version: string }>(
      'SELECT "version" FROM "schema_migrations" WHERE "version" = :version',
      { replacements: { version: migration.version }, type: QueryTypes.SELECT },
    );
    if (applied.length > 0) continue;
    await migration.up();
    await sequelize.query(
      'INSERT INTO "schema_migrations" ("version") VALUES (:version)',
      { replacements: { version: migration.version } },
    );
    console.log(`Applied database migration ${migration.version}.`);
  }
}
