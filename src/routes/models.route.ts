import { Request, Response, Router } from "express";
import multer from "multer";
import {
  OpenScoringService,
  formatAxiosError,
} from "../services/openscoring.service";

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// Lazy init — อ่าน env หลัง dotenv load แล้ว ไม่ใช่ตอน module load
let _os: OpenScoringService | null = null;
const os = (): OpenScoringService => {
  if (!_os) _os = new OpenScoringService(process.env.OPENSCORING_URL);
  return _os;
};

// GET /api/models — list all models
router.get("/", async (_req: Request, res: Response) => {
  try {
    const models = await os().listModels();
    res.json({ models });
  } catch (err) {
    const e = formatAxiosError(err);
    res.status(e.status).json({ error: e.message });
  }
});

// GET /api/models/:id — get single model info + schema
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const model = await os().getModel(req.params.id);
    res.json(model);
  } catch (err) {
    const e = formatAxiosError(err);
    res.status(e.status).json({ error: e.message });
  }
});

// PUT /api/models/:id — deploy a PMML model (upload file)
router.put(
  "/:id",
  upload.single("pmml"),
  async (req: Request, res: Response) => {
    if (!req.file) {
      res.status(400).json({ error: "No PMML file uploaded (field: pmml)" });
      return;
    }
    try {
      const result = await os().deployModelBuffer(
        req.params.id,
        req.file.buffer,
      );
      res.json({ message: "Model deployed successfully", model: result });
    } catch (err) {
      const e = formatAxiosError(err);
      res.status(e.status).json({ error: e.message });
    }
  },
);

// DELETE /api/models/:id — undeploy model
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    await os().undeployModel(req.params.id);
    res.json({ message: `Model '${req.params.id}' undeployed` });
  } catch (err) {
    const e = formatAxiosError(err);
    res.status(e.status).json({ error: e.message });
  }
});

// POST /api/models/:id/predict — single prediction
router.post("/:id/predict", async (req: Request, res: Response) => {
  try {
    // Support both formats: {arguments: {...}} or direct {...}
    const body = "arguments" in req.body
      ? req.body
      : { arguments: req.body };
    const result = await os().predict(req.params.id, body);
    res.json(result);
  } catch (err) {
    const e = formatAxiosError(err);
    res.status(e.status).json({ error: e.message });
  }
});

// POST /api/models/:id/batch — batch prediction
router.post("/:id/batch", async (req: Request, res: Response) => {
  try {
    const result = await os().predictBatch(req.params.id, req.body);
    res.json(result);
  } catch (err) {
    const e = formatAxiosError(err);
    res.status(e.status).json({ error: e.message });
  }
});

// GET /api/models/:id/metrics — model metrics
router.get("/:id/metrics", async (req: Request, res: Response) => {
  try {
    const metrics = await os().getMetrics(req.params.id);
    res.json(metrics);
  } catch (err) {
    const e = formatAxiosError(err);
    res.status(e.status).json({ error: e.message });
  }
});

export default router;
