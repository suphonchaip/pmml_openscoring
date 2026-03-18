import cors from "cors";
import "dotenv/config";
import express from "express";
import path from "path";
import modelsRoute from "./routes/models.route";

const app = express();
const PORT = process.env.PORT ?? 3000;

// ─── Middleware ──────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "../public")));

// ─── API Routes ──────────────────────────────────────────────────
app.use("/api/models", modelsRoute);

// Health check
app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    openscoring:
      process.env.OPENSCORING_URL ?? "http://localhost:8080/openscoring",
  });
});

// ─── Serve UI ────────────────────────────────────────────────────
app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
  console.log(
    `🔗 Openscoring at: ${process.env.OPENSCORING_URL ?? "http://localhost:8080/openscoring"}`,
  );
});

export default app;
