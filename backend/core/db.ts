import sqlite3 from "sqlite3";
import bcrypt from "bcryptjs";
import { settings } from "./settings";

// Initializing Database
export const db = new sqlite3.Database("regintel.db");

export const initDb = () => {
  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE,
      password TEXT,
      role TEXT,
      name TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS regulations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      description TEXT,
      uploadDate TEXT,
      uploadedBy INTEGER,
      status TEXT DEFAULT 'pending'
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS chunks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      regulationId INTEGER,
      content TEXT,
      embedding TEXT, -- JSON string of the vector
      FOREIGN KEY(regulationId) REFERENCES regulations(id)
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS action_points (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      regulationId INTEGER,
      title TEXT,
      description TEXT,
      department TEXT,
      priority TEXT,
      deadline TEXT,
      evidenceRequired TEXT,
      status TEXT DEFAULT 'pending',
      FOREIGN KEY(regulationId) REFERENCES regulations(id)
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER,
      action TEXT,
      timestamp TEXT,
      details TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS risk_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      regulationId INTEGER UNIQUE,
      overallScore INTEGER,
      topRisks TEXT, -- JSON string
      mitigationStrategy TEXT,
      auditSummary TEXT,
      reasoning TEXT,
      impactAnalysis TEXT,
      FOREIGN KEY(regulationId) REFERENCES regulations(id)
    )`);

    // Seed Admin User
    db.get("SELECT count(*) as count FROM users", async (err, row: any) => {
      if (!err && row.count === 0) {
        const hashedPassword = await bcrypt.hash("password123", 10);
        db.run(
          "INSERT INTO users (email, password, role, name) VALUES (?, ?, ?, ?)",
          ["admin@regintel.ai", hashedPassword, "Admin", "Chief Compliance Officer"],
          (err) => {
            if (!err) console.log("[DB] Default admin user seeded: admin@regintel.ai / password123");
          }
        );
      }
    });
  });
  
  console.log("[DB] SQLite database initialized");
};
