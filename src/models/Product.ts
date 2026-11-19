import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
  NonAttribute,
} from "sequelize";
import { sequelize } from "../config/database.js";
import type { Artist } from "./Artist.js";

export interface ProductImages {
  front: string;
  // Any number of extra views; optional.
  others?: string[] | undefined;
  // Legacy views from before "others" existed.
  right?: string | undefined;
  left?: string | undefined;
}

export class Product extends Model<
  InferAttributes<Product>,
  InferCreationAttributes<Product>
> {
  declare id: CreationOptional<string>;
  declare slug: string;
  declare title: string;
  declare artistId: string;
  declare kind: CreationOptional<"physical" | "digital">;
  declare medium: string;
  declare category: CreationOptional<string | null>;
  declare size: CreationOptional<string | null>;
  declare price: string;
  declare currency: CreationOptional<string>;
  declare imageUrl: string;
  declare images: CreationOptional<ProductImages | null>;
  declare description: CreationOptional<string | null>;
  declare isActive: CreationOptional<boolean>;
  declare status: CreationOptional<"draft" | "published">;
  declare availability: CreationOptional<"available" | "sold">;
  declare artist?: NonAttribute<Artist>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

Product.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    slug: { type: DataTypes.STRING(160), allowNull: false, unique: true },
    title: { type: DataTypes.STRING(200), allowNull: false },
    artistId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "artists", key: "id" },
    },
    medium: { type: DataTypes.STRING(120), allowNull: false },
    kind: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: "physical",
    },
    category: { type: DataTypes.STRING(80), allowNull: true },
    size: { type: DataTypes.STRING(120), allowNull: true },
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    currency: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: "USD",
    },
    imageUrl: { type: DataTypes.TEXT, allowNull: false },
    images: { type: DataTypes.JSONB, allowNull: true },
    description: { type: DataTypes.TEXT, allowNull: true },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: "published" },
    availability: { type: DataTypes.STRING(20), allowNull: false, defaultValue: "available" },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  { sequelize, tableName: "products" },
);
