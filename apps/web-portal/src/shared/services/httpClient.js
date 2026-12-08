import { ENV } from "../../config/env";

/**
 * Standardized HTTP client for communicating with Clinical Dispatch API v1.
 */
export async function httpRequest(endpoint, options = {}) {
  const response = await fetch(`${ENV.API_BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || "Unexpected API error");
  }
  return data;
}
