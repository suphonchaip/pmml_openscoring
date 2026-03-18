// ===== Openscoring API Types =====

export interface EvaluationRequest {
  id?: string;
  arguments: Record<string, unknown>;
}

export interface EvaluationResponse {
  id?: string;
  results: Record<string, unknown>;
}

export interface BatchEvaluationRequest {
  id?: string;
  requests: EvaluationRequest[];
}

export interface BatchEvaluationResponse {
  id?: string;
  responses: EvaluationResponse[];
}

export interface FieldInfo {
  name: string;
  dataType: string;
  opType: string;
  values?: string[];
}

export interface SchemaResponse {
  activeFields: FieldInfo[];
  groupFields: FieldInfo[];
  targetFields: FieldInfo[];
  outputFields: FieldInfo[];
}

export interface ModelResponse {
  id: string;
  miningFunction: string;
  summary: string;
  properties: Record<string, unknown>;
  schema: SchemaResponse;
}

export interface MetricsResponse {
  version: string;
  gauges: Record<string, unknown>;
  counters: Record<string, { count: number }>;
  histograms: Record<string, unknown>;
  meters: Record<string, unknown>;
  timers: Record<string, TimerMetric>;
}

export interface TimerMetric {
  count: number;
  max: number;
  mean: number;
  min: number;
  p50: number;
  p75: number;
  p95: number;
  p99: number;
  stddev: number;
  m1_rate: number;
  m5_rate: number;
  m15_rate: number;
  mean_rate: number;
  duration_units: string;
  rate_units: string;
}

export interface ApiError {
  code: number;
  message: string;
}
