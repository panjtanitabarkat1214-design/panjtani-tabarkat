/* --- Universal API Proxy Connection --- */

// API base URL for standard server routing
export const API_BASE_URL = "/api";

/**
 * Dynamic API path resolver to connect local development or production builds
 * flawlessly to either local relative proxy or live servers.
 */
export const getApiUrl = (endpoint: string): string => {
  // Standardize the base URL by trimming trailing slashes
  const cleanBase = API_BASE_URL.endsWith("/") ? API_BASE_URL.slice(0, -1) : API_BASE_URL;
  
  // Strip "/api" from leading endpoint segment to avoid "/api/api" duplications
  const cleanEndpoint = endpoint.startsWith("/api/") ? endpoint.substring(4) : endpoint;
  const formattedEndpoint = cleanEndpoint.startsWith("/") ? cleanEndpoint : `/${cleanEndpoint}`;
  
  return `${cleanBase}${formattedEndpoint}`;
};
