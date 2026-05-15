import morgan from "morgan";
import express from "express";

export const setupLogging = (app: express.Application) => {
  // Use morgan for HTTP request logging
  app.use(morgan(':method :url :status :res[content-length] - :response-time ms'));
  
  console.log("[LOG] Logging system initialized with Morgan protocol");
};
