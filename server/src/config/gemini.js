import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const apiKey = process.env.GEMINI_API_KEY;

export const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

export const isGeminiConfigured = Boolean(
  apiKey && apiKey.trim().length > 10 && !apiKey.includes('your_gemini_api_key')
);

export const isDemoModeEnabled =
  String(process.env.ENABLE_DEMO_MODE || 'false').toLowerCase() === 'true';

/**
 * Official @google/genai SDK client.
 * Initialized strictly server-side inside server/src/config/gemini.js.
 */
export const geminiClient = isGeminiConfigured
  ? new GoogleGenAI({ apiKey })
  : null;
