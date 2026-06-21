// Single source of truth for the API URL
// In development, it defaults to localhost.
// In production, Vercel will inject NEXT_PUBLIC_API_URL.
export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
