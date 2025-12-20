/**
 * API Configuration
 * 
 * This file centralizes API configuration, reading from environment variables
 * with fallback to default values.
 */

/**
 * Backend API base URL
 * Reads from NEXT_PUBLIC_API_BASE_URL environment variable if available,
 * otherwise falls back to the default ngrok URL
 */
export const API_BASE_URL = 
  process.env.NEXT_PUBLIC_API_BASE_URL || 
  'https://urogenous-uninfused-janis.ngrok-free.dev/api/v1'

/**
 * Helper function to construct backend API URLs
 * @param endpoint - The API endpoint path (e.g., '/ocr-report-reading/medical-report')
 * @returns The full URL
 */
export function getApiUrl(endpoint: string): string {
  // Remove leading slash if present to avoid double slashes
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint
  return `${API_BASE_URL}/${cleanEndpoint}`
}
