import dotenv from "dotenv";
dotenv.config();

import express from "express";
import http from "http";
import { Server as IOServer } from "socket.io";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import connectDB from "./config/db.js";
import admin from "./config/firebaseAdmin.js";
import guardShiftRoutes from "./routes/guard.js";
import assistanceRoutes from "./routes/assistanceRoutes.js";
import adminRoutes from "./routes/adminRequests.js";
import passwordRoutes from "./routes/passwordRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);

const frontendOrigin =
  process.env.FRONTEND_URL ||
  process.env.VITE_FRONTEND_URL ||
  "http://localhost:5173";

const io = new IOServer(server, {
  cors: {
    origin: frontendOrigin,
    credentials: true,
  },
});

app.use(express.json());
app.use(
  cors({
    origin: frontendOrigin,
    credentials: true,
  }),
);
app.use(express.static(path.join(process.cwd(), "public")));

// make io available to routes via app context
app.set("io", io);

// Mount routes
app.use("/api/password", passwordRoutes);
app.use("/api/assistance", assistanceRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/guardShift", guardShiftRoutes);

// Health check (includes DB readiness when available)
app.get("/health", (req, res) => {
  const mongoStates = ["disconnected", "connected", "connecting", "disconnecting"];
  // mongoose connection state is set after connectDB runs
  let db = "unknown";
  try {
    // lazy import avoided; routes may use mongoose globally after connect
    const mongoose = await_import_mongoose_state();
    db = mongoStates[mongoose] ?? "unknown";
  } catch {
    db = "unknown";
  }
  res.json({ ok: true, time: new Date().toISOString(), db });
});

function await_import_mongoose_state() {
  // read cached mongoose default connection if module already loaded by models
  // eslint-disable-next-line no-undef
  return globalThis.__syrenMongoState ?? 0;
}

// 404 fallback for /api
app.use("/api", (req, res) =>
  res.status(404).json({ message: "API route not found" }),
);

// socket auth middleware
io.use(async (socket, next) => {
  try {
    const token = socket.handshake?.auth?.token;
    if (!token) {
      return next();
    }
    if (!admin?.apps?.length && !admin?.auth) {
      return next();
    }
    const decoded = await admin.auth().verifyIdToken(token);
    socket.user = decoded;
    next();
  } catch (err) {
    console.warn("Socket auth failed:", err.message);
    next();
  }
});

io.on("connection", (socket) => {
  console.log(
    "Socket connected:",
    socket.id,
    "uid:",
    socket.user?.uid || "anon",
  );

  socket.on("joinSite", ({ siteId }) => {
    if (!siteId) return;
    socket.join(`site:${siteId}`);
    console.log(`Socket ${socket.id} joined room site:${siteId}`);
  });

  socket.on("leaveSite", ({ siteId }) => {
    if (!siteId) return;
    socket.leave(`site:${siteId}`);
    console.log(`Socket ${socket.id} left room site:${siteId}`);
  });

  socket.on("disconnect", (reason) => {
    console.log("Socket disconnect:", socket.id, reason);
  });
});

const PORT = process.env.PORT || 5000;

async function start() {
  if (process.env.MONGO_URI) {
    try {
      await connectDB();
      const mongoose = (await import("mongoose")).default;
      globalThis.__syrenMongoState = mongoose.connection.readyState;
      mongoose.connection.on("change", () => {
        globalThis.__syrenMongoState = mongoose.connection.readyState;
      });
      mongoose.connection.on("connected", () => {
        globalThis.__syrenMongoState = 1;
      });
      mongoose.connection.on("disconnected", () => {
        globalThis.__syrenMongoState = 0;
      });
    } catch (err) {
      console.error("MongoDB connection error:", err.message);
      process.exit(1);
    }
  } else {
    console.warn(
      "MONGO_URI not set — starting without MongoDB. Set MONGO_URI in .env for persistence.",
    );
  }

  server.listen(PORT, () =>
    console.log(`Server running on http://localhost:${PORT}`),
  );
}

start();
