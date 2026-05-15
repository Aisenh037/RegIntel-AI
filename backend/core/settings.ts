import dotenv from "dotenv";

dotenv.config();

export interface Config {
  PORT: number;
  NODE_ENV: string;
  JWT_SECRET: string;
  GEMINI_API_KEY: string;
  DATABASE_URL: string;
}

class Settings implements Config {
  public PORT = Number(process.env.PORT) || 3000;
  public NODE_ENV = process.env.NODE_ENV || "development";
  public JWT_SECRET = process.env.JWT_SECRET || "super-secret-key-change-it";
  public GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
  public DATABASE_URL = process.env.DATABASE_URL || "sqlite:./reg_intel.db";

  constructor() {
    this.validate();
  }

  private validate() {
    if (this.NODE_ENV === "production" && this.JWT_SECRET === "super-secret-key-change-it") {
      console.warn("WARNING: JWT_SECRET is using default value in production!");
    }
  }
}

export const settings = new Settings();
