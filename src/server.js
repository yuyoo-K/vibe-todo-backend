import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import { todoCreateRouter } from "./routes/todoCreateRouter.js";
import { todoDeleteRouter } from "./routes/todoDeleteRouter.js";
import { todoListRouter } from "./routes/todoListRouter.js";
import { todoUpdateRouter } from "./routes/todoUpdateRouter.js";

export const app = express();

const corsOrigins = (process.env.CORS_ORIGIN?.split(",") ?? [])
  .map((s) => s.trim())
  .filter(Boolean);

const corsOptions =
  corsOrigins.length > 0
    ? {
        origin: corsOrigins,
        methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
        optionsSuccessStatus: 204,
      }
    : {
        origin: "*",
        methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
        optionsSuccessStatus: 204,
      };

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));

app.use(express.json());

function requireMongoConnected(req, res, next) {
  if (req.method === "OPTIONS") {
    return next();
  }
  if (mongoose.connection.readyState === 1) {
    return next();
  }
  res.status(503).json({
    error: "database_unavailable",
    message:
      "MongoDB에 연결되지 않았습니다. mongod(또는 MongoDB 서비스)를 실행한 뒤 몇 초 기다렸다가 다시 시도하세요.",
  });
}

app.use("/todos", requireMongoConnected);
app.use("/todos", todoListRouter);
app.use("/todos", todoCreateRouter);
app.use("/todos", todoUpdateRouter);
app.use("/todos", todoDeleteRouter);

app.get("/health", (_req, res) => {
  const uri = process.env.MONGODB_URI;
  const mongoConfigured =
    typeof uri === "string" && uri.trim().replace(/^["']|["']$/g, "").length > 0;
  res.json({
    ok: true,
    mongo: {
      configured: mongoConfigured,
      readyState: mongoose.connection.readyState,
    },
  });
});
