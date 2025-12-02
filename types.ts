// Shared Enums
export enum HazardType {
  AIR_QUALITY = 'air_quality',
  ENVIRONMENTAL = 'environmental',
  FLOOD = 'flood',
  FIRE = 'fire',
  UNKNOWN = 'unknown'
}

export enum Status {
  ACTIVE = 'ACTIVE',
  RESOLVED = 'RESOLVED',
  HAZARD_DETECTED = 'hazard_detected'
}

// Alert Structures
export interface Alert {
  alert_id: number;
  prediction_id: number;
  message: string;
  recommended_actions: string[];
  provenance: string[];
}

// Prediction Structures
export interface Prediction {
  prediction_id: number;
  timestamp: string;
  hazard_type: string;
  location: string;
  confidence_score: number;
  status: string;
  latest_alert?: Alert;
}

// API Response Wrappers
export interface RealtimeResponse {
  count: number;
  results: Prediction[];
}

export interface Enrichment {
  severity: string;
  risk_score: number;
}

export interface DetectResponse {
  sensor_id: string;
  status: string;
  exceeded: string[];
  metrics_snapshot: Record<string, number>;
  enrichment: Enrichment;
  prediction: Prediction;
  alert: Alert;
}

export interface PredictRunResponse {
  prediction: Prediction;
}

export interface CreateAlertResponse {
  alert: Alert;
}

// Form Payloads
export interface DetectPayload {
  sensor_id: string;
  thresholds: Record<string, number>;
}

export interface PredictPayload {
  fused_data: Record<string, any>;
}

export interface CreateAlertPayload {
  prediction_id: number;
  llm_output_text: string;
  recommended_actions?: string[];
  provenance_ids?: string[];
}