// Centralized API configuration
// This file exports the API base URL from environment variables
import dotenv from "dotenv";
dotenv.config();
export const API_BASE_URL = import.meta.env.VITE_API_URL || "https://priyankas-collection.onrender.com";

// Helper function to construct full API URLs
export const getApiUrl = (endpoint) => {
  // Remove leading slash if present to avoid double slashes
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${API_BASE_URL}${cleanEndpoint}`;
};

export default API_BASE_URL;
