import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";
import { createRequire } from 'module';
import { db } from "../core/db";
import { settings } from "../core/settings";
import { runComplianceWorkflow } from "../services/agents";
import { embedText, getModel } from "../services/ai";
import { searchChunks } from "../services/rag";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

const require = createRequire(import.meta.url);
const pdf = require('pdf-parse');

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

interface MulterRequest extends express.Request {
  file?: any;
}

// --- AUTH ---
router.post("/auth/register", async (req, res) => {
  const { email, password, role, name } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  
  db.run("INSERT INTO users (email, password, role, name) VALUES (?, ?, ?, ?)", 
    [email, hashedPassword, role, name], 
    function(err) {
      if (err) return res.status(400).json({ error: "Email already exists" });
      res.json({ id: this.lastID });
    }
  );
});

router.post("/auth/login", (req, res) => {
  const { email, password } = req.body;
  db.get("SELECT * FROM users WHERE email = ?", [email], async (err, user: any) => {
    if (err || !user) return res.status(401).json({ error: "Invalid credentials" });
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: "Invalid credentials" });
    
    const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, settings.JWT_SECRET);
    res.json({ token, user: { id: user.id, role: user.role, name: user.name, email: user.email } });
  });
});

// --- REGULATIONS ---
router.post("/regulations/upload", upload.single("file"), async (req: MulterRequest, res) => {
  if (!req.file) return res.status(400).send("No file uploaded");
  
  const { title, description, userId } = req.body;
  try {
    const data: any = await pdf(req.file.buffer);
    
    db.run("INSERT INTO regulations (title, description, uploadDate, uploadedBy, status) VALUES (?, ?, ?, ?, ?)",
      [title, description, new Date().toISOString(), userId, 'processing'],
      function(err) {
        if (err) return res.status(500).json({ error: err.message });
        const regulationId = this.lastID;
        
        const text = data.text;
        const chunks = text.split(/\n\s*\n/).filter((c: string) => c.trim().length > 50);
        
        const stmt = db.prepare("INSERT INTO chunks (regulationId, content, embedding) VALUES (?, ?, ?)");
        
        // Background task for embeddings
        processChunks(regulationId, chunks, stmt);
        
        res.json({ id: regulationId, message: "PDF uploaded and processing started" });
      }
    );
  } catch (error) {
    res.status(500).json({ error: "Failed to parse PDF" });
  }
});

router.post("/regulations/:id/chat", async (req, res) => {
  const { query } = req.body;
  const regulationId = Number(req.params.id);
  
  try {
    const relevantChunks = await searchChunks(regulationId, query);
    const context = relevantChunks.map(c => c.content).join("\n\n");
    
    const model = getModel("gemini-1.5-flash");
    const response = await model.invoke([
      new SystemMessage(`You are a Regulatory Compliance Expert. Answer questions based ONLY on the provided context from a regulation.
      
      CONTEXT:
      ${context}`),
      new HumanMessage(query)
    ]);
    
    res.json({ 
      answer: response.content,
      sources: relevantChunks.map(c => ({ id: c.id, score: c.score }))
    });
  } catch (error: any) {
    res.status(500).json({ error: "RAG chat failed: " + error.message });
  }
});

async function processChunks(regulationId: number, chunks: string[], stmt: any) {
  for (const chunk of chunks) {
    try {
      const vector = await embedText(chunk);
      await new Promise((resolve, reject) => {
        stmt.run(regulationId, chunk, JSON.stringify(vector), (err: any) => {
          if (err) reject(err);
          else resolve(null);
        });
      });
    } catch (e) {
      console.error("Embedding failed for chunk", e);
      stmt.run(regulationId, chunk, null);
    }
  }
  stmt.finalize();
  db.run("UPDATE regulations SET status = 'ready' WHERE id = ?", [regulationId]);
}

router.get("/regulations", (req, res) => {
  db.all("SELECT * FROM regulations", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

router.get("/regulations/:id/chunks", (req, res) => {
  db.all("SELECT * FROM chunks WHERE regulationId = ?", [req.params.id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

router.post("/regulations/:id/analyze", async (req, res) => {
  const regulationId = req.params.id;
  
  db.all("SELECT content FROM chunks WHERE regulationId = ?", [regulationId], async (err, rows: any[]) => {
    if (err) return res.status(500).json({ error: err.message });
    
    const fullText = rows.map(r => r.content).join("\n\n");
    
    try {
      const results: any = await runComplianceWorkflow(fullText);
      const { maps, riskReport, auditSummary } = results;
      
      // Save MAPs
      const stmt = db.prepare("INSERT INTO action_points (regulationId, title, description, department, priority, deadline, evidenceRequired) VALUES (?, ?, ?, ?, ?, ?, ?)");
      if (maps && Array.isArray(maps)) {
        maps.forEach((m: any) => {
          stmt.run(regulationId, m.title, m.description, m.department, m.priority, m.deadline, m.evidenceRequired);
        });
      }
      stmt.finalize();
      
      // Save Risk Report
      if (riskReport) {
        db.run("INSERT INTO risk_reports (regulationId, overallScore, topRisks, mitigationStrategy, auditSummary, reasoning, impactAnalysis) VALUES (?, ?, ?, ?, ?, ?, ?)",
          [regulationId, riskReport.overallScore, JSON.stringify(riskReport.topRisks), riskReport.mitigationStrategy, auditSummary, riskReport.reasoning, riskReport.impactAnalysis]
        );
      }
      
      // Update Status
      db.run("UPDATE regulations SET status = 'complete' WHERE id = ?", [regulationId]);
      
      res.json({ success: true, results });
    } catch (error: any) {
      res.status(500).json({ error: "Agentic workflow failed: " + error.message });
    }
  });
});

router.get("/regulations/:id/risk-report", (req, res) => {
  db.get("SELECT * FROM risk_reports WHERE regulationId = ?", [req.params.id], (err, row: any) => {
    if (err) return res.status(500).json({ error: err.message });
    if (row) {
      try {
        row.topRisks = JSON.parse(row.topRisks);
      } catch (e) {
        row.topRisks = [];
      }
    }
    res.json(row);
  });
});

// --- ACTION POINTS ---
router.post("/action-points", (req, res) => {
  const { regulationId, title, description, department, priority, deadline, evidenceRequired } = req.body;
  db.run("INSERT INTO action_points (regulationId, title, description, department, priority, deadline, evidenceRequired) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [regulationId, title, description, department, priority, deadline, evidenceRequired],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID });
    }
  );
});

router.get("/action-points", (req, res) => {
  db.all("SELECT * FROM action_points", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// --- STATS ---
router.get("/stats", (req, res) => {
  db.get(`SELECT 
    (SELECT COUNT(*) FROM regulations) as regCount,
    (SELECT COUNT(*) FROM action_points) as actionCount,
    (SELECT COUNT(*) FROM action_points WHERE status = 'pending') as pendingCount
  `, (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(row);
  });
});

export default router;
