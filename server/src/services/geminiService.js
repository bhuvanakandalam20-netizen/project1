import {
  geminiClient,
  GEMINI_MODEL,
  isGeminiConfigured,
  isDemoModeEnabled,
} from '../config/gemini.js';
import {
  aiBusinessPlanOutputSchema,
  pitchDeckSchema,
  REQUIRED_SLIDE_TOPICS,
} from '../validators/planSchemas.js';
import {
  SYSTEM_INSTRUCTION,
  buildBusinessPlanPrompt,
  buildPitchDeckRegeneratePrompt,
} from './promptBuilder.js';
import { buildDemoBusinessPlan, buildDemoPitchDeck } from './demoDataService.js';

/**
 * Strip accidental markdown code fences (```json ... ```) before JSON.parse.
 */
export function stripMarkdownFences(rawText) {
  if (!rawText || typeof rawText !== 'string') return '';
  let cleaned = rawText.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '');
    cleaned = cleaned.replace(/\s*```$/, '');
  }
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }
  return cleaned.trim();
}

function normalizePitchDeck(deck) {
  if (!deck || !Array.isArray(deck.slides)) return deck;
  return {
    deckTitle: deck.deckTitle || 'Investor Pitch Deck',
    slides: deck.slides.map((s, idx) => ({
      ...s,
      slideNumber: idx + 1,
      sectionType: s.sectionType || REQUIRED_SLIDE_TOPICS[idx] || `Slide ${idx + 1}`,
    })),
  };
}

async function callGeminiJson(prompt, retryHint = '') {
  const fullPrompt = retryHint ? `${prompt}\n\nIMPORTANT CORRECTION FROM PREVIOUS ATTEMPT:\n${retryHint}` : prompt;

  const response = await geminiClient.models.generateContent({
    model: GEMINI_MODEL,
    contents: fullPrompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: 'application/json',
      temperature: 0.4,
    },
  });

  const text = response?.text;
  if (!text) {
    throw new Error('Gemini returned an empty response.');
  }

  return stripMarkdownFences(text);
}

/**
 * Generate and strictly validate a full business plan + 12-slide pitch deck.
 * Retries once automatically on malformed JSON or Zod validation failure.
 */
export async function generateBusinessPlan(input) {
  const startedAt = Date.now();

  if (!isGeminiConfigured || !geminiClient) {
    if (isDemoModeEnabled) {
      return {
        data: buildDemoBusinessPlan(input),
        modelUsed: 'demo-fallback',
        status: 'demo_fallback',
        latencyMs: Date.now() - startedAt,
        isDemo: true,
      };
    }
    const err = new Error(
      'GEMINI_API_KEY is not configured on the server. Add it to server/.env (or set ENABLE_DEMO_MODE=true for local preview).'
    );
    err.statusCode = 503;
    err.code = 'GEMINI_NOT_CONFIGURED';
    throw err;
  }

  const prompt = buildBusinessPlanPrompt(input);
  let lastError = null;

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const retryHint =
        attempt === 2 && lastError
          ? `Your previous JSON failed validation: ${lastError.message}. Return strictly valid JSON with ALL required fields and EXACTLY 12 slides in pitchDeck.slides.`
          : '';

      const rawJson = await callGeminiJson(prompt, retryHint);
      const parsed = JSON.parse(rawJson);

      if (parsed?.pitchDeck) {
        parsed.pitchDeck = normalizePitchDeck(parsed.pitchDeck);
      }

      const validated = aiBusinessPlanOutputSchema.parse(parsed);

      if (validated.pitchDeck.slides.length !== 12) {
        throw new Error(`Expected exactly 12 pitch deck slides, got ${validated.pitchDeck.slides.length}.`);
      }

      return {
        data: validated,
        modelUsed: GEMINI_MODEL,
        status: attempt === 1 ? 'success' : 'retry_success',
        latencyMs: Date.now() - startedAt,
        isDemo: false,
      };
    } catch (err) {
      lastError = err;
      if (attempt === 2) {
        const wrapped = new Error(
          `AI response could not be validated after retry: ${err.message}`
        );
        wrapped.statusCode = 502;
        wrapped.code = 'AI_VALIDATION_FAILED';
        wrapped.latencyMs = Date.now() - startedAt;
        throw wrapped;
      }
    }
  }
}

/**
 * Regenerate only the 12-slide pitch deck for an existing plan.
 */
export async function regeneratePitchDeck(plan) {
  const startedAt = Date.now();

  if (!isGeminiConfigured || !geminiClient) {
    if (isDemoModeEnabled) {
      return {
        deck: buildDemoPitchDeck(plan),
        modelUsed: 'demo-fallback',
        status: 'demo_fallback',
        latencyMs: Date.now() - startedAt,
        isDemo: true,
      };
    }
    const err = new Error(
      'GEMINI_API_KEY is not configured on the server. Add it to server/.env to regenerate pitch decks.'
    );
    err.statusCode = 503;
    err.code = 'GEMINI_NOT_CONFIGURED';
    throw err;
  }

  const prompt = buildPitchDeckRegeneratePrompt(plan);
  let lastError = null;

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const retryHint =
        attempt === 2 && lastError
          ? `Validation failed: ${lastError.message}. Output EXACTLY 12 slides numbered 1 to 12.`
          : '';
      const rawJson = await callGeminiJson(prompt, retryHint);
      const parsed = normalizePitchDeck(JSON.parse(rawJson));
      const validated = pitchDeckSchema.parse(parsed);

      return {
        deck: validated,
        modelUsed: GEMINI_MODEL,
        status: attempt === 1 ? 'success' : 'retry_success',
        latencyMs: Date.now() - startedAt,
        isDemo: false,
      };
    } catch (err) {
      lastError = err;
      if (attempt === 2) {
        const wrapped = new Error(
          `Pitch deck regeneration failed validation: ${err.message}`
        );
        wrapped.statusCode = 502;
        wrapped.code = 'PITCH_DECK_VALIDATION_FAILED';
        wrapped.latencyMs = Date.now() - startedAt;
        throw wrapped;
      }
    }
  }
}
