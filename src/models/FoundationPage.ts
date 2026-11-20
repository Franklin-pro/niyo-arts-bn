import { CreationOptional, DataTypes, InferAttributes, InferCreationAttributes, Model } from "sequelize";
import { sequelize } from "../config/database.js";

export class FoundationPage extends Model<InferAttributes<FoundationPage>, InferCreationAttributes<FoundationPage>> {
  declare id: CreationOptional<string>;
  declare title: string;
  declare donateUrl: string | null;
  declare heroTitle: string | null;
  declare introTitle: string | null;
  declare introImageUrl: string | null;
  declare description: string | null;
  declare yearEstablished: number | null;
  declare activitiesDescription: string | null;
  declare impactDescription: string | null;
  declare contributionPercentage: number | null;
  declare donationButtonText: string | null;
  declare heroImageUrl: string | null;
  declare heroAltText: string | null;
  declare heroCaption: string | null;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

FoundationPage.init({
  id: { type: DataTypes.STRING(40), primaryKey: true, defaultValue: "1" },
  title: { type: DataTypes.STRING(240), allowNull: false },
  donateUrl: { type: DataTypes.TEXT, allowNull: true },
  heroTitle: { type: DataTypes.STRING(240), allowNull: true },
  introTitle: { type: DataTypes.STRING(240), allowNull: true },
  introImageUrl: { type: DataTypes.TEXT, allowNull: true },
  description: { type: DataTypes.TEXT, allowNull: true },
  yearEstablished: { type: DataTypes.INTEGER, allowNull: true },
  activitiesDescription: { type: DataTypes.TEXT, allowNull: true },
  impactDescription: { type: DataTypes.TEXT, allowNull: true },
  contributionPercentage: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
  donationButtonText: { type: DataTypes.STRING(120), allowNull: true },
  heroImageUrl: { type: DataTypes.TEXT, allowNull: true },
  heroAltText: { type: DataTypes.STRING(500), allowNull: true },
  heroCaption: { type: DataTypes.TEXT, allowNull: true },
  createdAt: DataTypes.DATE,
  updatedAt: DataTypes.DATE,
}, { sequelize, tableName: "foundation_pages" });
