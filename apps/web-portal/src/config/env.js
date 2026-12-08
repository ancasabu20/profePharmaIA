/**
 * Centralized runtime configuration for Web Portal.
 */
export const ENV = {
  API_BASE_URL: import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1",
};
