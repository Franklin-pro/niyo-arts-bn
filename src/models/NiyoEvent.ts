import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
} from "sequelize";
import { sequelize } from "../config/database.js";

export class NiyoEvent extends Model<
  InferAttributes<NiyoEvent>,
  InferCreationAttributes<NiyoEvent>
> {
  declare id: CreationOptional<string>;
  declare title: string;
  declare date: string | null;
  declare location: string | null;
  declare imageUrl: string;
  declare galleryImages: CreationOptional<string[]>;
  declare description: string;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

NiyoEvent.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    title: { type: DataTypes.STRING(200), allowNull: false },
    date: { type: DataTypes.STRING(120), allowNull: true },
    location: { type: DataTypes.STRING(200), allowNull: true },
    imageUrl: { type: DataTypes.TEXT, allowNull: false },
    galleryImages: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    description: { type: DataTypes.TEXT, allowNull: false },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  { sequelize, tableName: "niyo_events" },
);
