import { 
  RealtimeResponse, 
  DetectPayload, 
  DetectResponse, 
  PredictPayload, 
  PredictRunResponse, 
  CreateAlertPayload, 
  CreateAlertResponse 
} from '../types';

const BASE_URL = 'http://127.0.0.1:8000/api/v1/hazard';

/**
 * Centralized request handler to standardise error handling and JSON parsing.
 */
async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;
  
  try {
    const response = await fetch(url, options);

    if (!response.ok) {
      // Try to parse JSON error details from backend if available
      try {
        const errorJson = await response.json();
        // Prefer 'detail' which is FastAPI's default error key
        throw new Error(errorJson.detail || JSON.stringify(errorJson));
      } catch (jsonError) {
        // Fallback to text if JSON parsing fails
        const errorText = await response.text();
        throw new Error(`API Error ${response.status}: ${errorText || response.statusText}`);
      }
    }

    return await response.json();
  } catch (error: any) {
    console.error(`Request failed for ${url}:`, error);

    // Detect generic network errors (CORS, Offline, Connection Refused)
    if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
      throw new Error(
        "Network Error: Unable to reach backend.\n" +
        "1. Is the FastAPI server running at http://127.0.0.1:8000?\n" +
        "2. Is CORS enabled in FastAPI? (See CORSMiddleware)\n" +
        "3. Are you blocking mixed content (HTTP backend vs HTTPS frontend)?"
      );
    }

    throw error;
  }
}

export const HazardService = {
  // GET /alerts/realtime
  getRealtimeAlerts: () => request<RealtimeResponse>('/alerts/realtime'),

  // POST /detect
  detectHazard: (payload: DetectPayload) => request<DetectResponse>('/detect', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }),

  // POST /predict/run
  runPrediction: (payload: PredictPayload) => request<PredictRunResponse>('/predict/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }),

  // POST /alerts/create
  createAlert: (payload: CreateAlertPayload) => request<CreateAlertResponse>('/alerts/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
};