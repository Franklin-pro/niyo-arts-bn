import { Sequelize } from "sequelize";

const databaseUrl = process.env.DATABASE_URL;

function readPositiveInt(name: string, fallback: number): number {
  const value = Number(process.env[name]);
  return Number.isInteger(value) && value > 0 ? value : fallback;
}

// Connection pool: the Sequelize default (max 5) queues requests under load.
// acquire is capped so a saturated pool fails fast instead of hanging requests.
const pool = {
  max: readPositiveInt("DB_POOL_MAX", 20),
  min: 0,
  acquire: readPositiveInt("DB_POOL_ACQUIRE_MS", 10_000),
  idle: 10_000,
};

export const sequelize = databaseUrl
  ? new Sequelize(databaseUrl, {
      dialect: "postgres",
      pool,
      logging: process.env.NODE_ENV === "development" ? console.log : false,
      dialectOptions:
        process.env.NODE_ENV === "production"
          ? { ssl: { require: true } }
          : {},
    })
  : new Sequelize(
      process.env.DB_NAME || "niyo_arts",
      process.env.DB_USER || "postgres",
      process.env.DB_PASSWORD || "",
      {
        host: process.env.DB_HOST || "localhost",
        port: Number(process.env.DB_PORT || 5432),
        dialect: "postgres",
        pool,
        logging: process.env.NODE_ENV === "development" ? console.log : false,
      }
    );
