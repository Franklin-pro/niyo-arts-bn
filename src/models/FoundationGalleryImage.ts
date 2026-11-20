import { CreationOptional, DataTypes, InferAttributes, InferCreationAttributes, Model } from "sequelize";
import { sequelize } from "../config/database.js";

export class FoundationGalleryImage extends Model<InferAttributes<FoundationGalleryImage>, InferCreationAttributes<FoundationGalleryImage>> {
  declare id: CreationOptional<string>;
  declare imageUrl: string;
  declare altText: string | null;
  declare caption: string | null;
  declare displayOrder: CreationOptional<number>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

FoundationGalleryImage.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  imageUrl: { type: DataTypes.TEXT, allowNull: false },
  altText: { type: DataTypes.STRING(500), allowNull: true },
  caption: { type: DataTypes.TEXT, allowNull: true },
  displayOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  createdAt: DataTypes.DATE,
  updatedAt: DataTypes.DATE,
}, { sequelize, tableName: "foundation_gallery_images" });
