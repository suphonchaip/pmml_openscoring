import axios, { AxiosError, AxiosInstance } from "axios";
import * as fs from "fs";
import {
  BatchEvaluationRequest,
  BatchEvaluationResponse,
  EvaluationRequest,
  EvaluationResponse,
  MetricsResponse,
  ModelResponse,
  SchemaResponse,
} from "../types/openscoring";

export class OpenScoringService {
  private client: AxiosInstance;
  private baseUrl: string;

  constructor(baseUrl = "http://localhost:8080/openscoring") {
    this.baseUrl = baseUrl;
    this.client = axios.create({
      baseURL: baseUrl,
      timeout: 15000,
      headers: { "Content-Type": "application/json" },
    });
  }

  // ─── Model Management ───────────────────────────────────────────

  /** List all deployed models */
  async listModels(): Promise<ModelResponse[]> {
    const res = await this.client.get<{ responses: ModelResponse[] }>("/model");
    return res.data.responses ?? [];
  }

  /** Get summary/schema of a single model */
  async getModel(modelId: string): Promise<ModelResponse> {
    const res = await this.client.get<ModelResponse>(`/model/${modelId}`);
    return res.data;
  }

  /** Deploy (upload) a PMML file to openscoring */
  async deployModel(modelId: string, pmmlFilePath: string): Promise<ModelResponse> {
    const fileContent = fs.readFileSync(pmmlFilePath);
    const res = await this.client.put<ModelResponse>(
      `/model/${modelId}`,
      fileContent,
      {
        headers: { "Content-Type": "text/xml" },
      }
    );
    return res.data;
  }

  /** Deploy from a Buffer (e.g. uploaded via multipart form) */
  async deployModelBuffer(modelId: string, buffer: Buffer): Promise<ModelResponse> {
    const res = await this.client.put(
      `/model/${modelId}`,
      buffer,
      {
        headers: { "Content-Type": "text/xml" },
        // Openscoring may return empty body on success — don't force JSON parse
        responseType: "text",
        validateStatus: (s) => s < 400,
      }
    );
    // Try to parse response as JSON; if empty/XML just fetch model info instead
    try {
      if (res.data && typeof res.data === "string" && res.data.trim().startsWith("{")) {
        return JSON.parse(res.data) as ModelResponse;
      }
    } catch { /* fall through */ }
    // Fetch fresh model info after successful deploy
    return this.getModel(modelId);
  }

  /** Undeploy (delete) a model */
  async undeployModel(modelId: string): Promise<void> {
    await this.client.delete(`/model/${modelId}`);
  }

  // ─── Prediction ──────────────────────────────────────────────────

  /** Single record prediction */
  async predict(
    modelId: string,
    request: EvaluationRequest
  ): Promise<EvaluationResponse> {
    const res = await this.client.post<EvaluationResponse>(
      `/model/${modelId}`,
      request
    );
    return res.data;
  }

  /** Batch prediction (multiple records at once) */
  async predictBatch(
    modelId: string,
    request: BatchEvaluationRequest
  ): Promise<BatchEvaluationResponse> {
    const res = await this.client.post<BatchEvaluationResponse>(
      `/model/${modelId}/batch`,
      request
    );
    return res.data;
  }

  // ─── Metrics & Schema ────────────────────────────────────────────

  /** Get model metrics (call counts, latency percentiles, etc.) */
  async getMetrics(modelId: string): Promise<MetricsResponse> {
    const res = await this.client.get<MetricsResponse>(
      `/model/${modelId}/metrics`
    );
    return res.data;
  }

  /** Convenience: extract schema from model summary */
  async getSchema(modelId: string): Promise<SchemaResponse> {
    const model = await this.getModel(modelId);
    return model.schema;
  }
}

/** Formats AxiosError into a readable message */
export function formatAxiosError(err: unknown): { status: number; message: string } {
  if (axios.isAxiosError(err)) {
    const axErr = err as AxiosError<{ code: number; message: string }>;
    const status = axErr.response?.status ?? 500;
    const message =
      axErr.response?.data?.message ?? axErr.message ?? "Openscoring error";
    return { status, message };
  }
  return { status: 500, message: String(err) };
}