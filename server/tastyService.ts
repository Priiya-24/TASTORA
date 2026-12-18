import { GoogleGenAI } from '@google/genai';
import { RECIPES } from '../src/data/recipes.ts';
import type { Recipe } from '../src/types/recipe.ts';

export interface IncomingHistoryMessage {
  role: 'user' | 'assistant';
  content: string;
  isLocal?: boolean;
}

export interface ChatRequestBody {
  message: string;
  sessionId?: string;
  history?: IncomingHistoryMessage[];
  stream?: boolean;
}

export interface ChatSuccessResponse {
  reply: string;
  sessionId: string;
  matchedSlugs: string[];
}

export interface ChatErrorResponse {
  error: 'MISSING_API_KEY' | 'AUTH_ERROR' | 'RATE_LIMIT' | 'INVALID_REQUEST' | 'UPSTREAM_ERROR';
  message: string;
}

const FAST_GEMINI_MODEL = 'gemini-3.5-flash-lite';

let cachedApiKey: string | null = null;
let cachedAiClient: GoogleGenAI | null = null;

function getAiClient(apiKey: string): GoogleGenAI {
  if (cachedAiClient && cachedApiKey === apiKey) {
    return cachedAiClient;
  }
  cachedApiKey = apiKey;
  cachedAiClient = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
  return cachedAiClient;
}

function getApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY' || key === 'your_gemini_api_key_here') {
    return null;
  }
  return key;
}

function getRelevantRecipes(query: string, history: IncomingHistoryMessage[]): Recipe[] {
  const combined = [query, ...history.slice(-2).map((h) => h.content)].join(' ').toLowerCase();
  const words = combined
    .split(/[^a-z0-9]+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 4);

  const scored = RECIPES.map((recipe) => {
    let score = 0;
    const nameLower = recipe.name.toLowerCase();
    const cuisineLower = recipe.cuisine.toLowerCase();
    const ingText = recipe.ingredients.map((i) => i.name.toLowerCase()).join(' ');

    if (combined.includes(nameLower)) score += 24;
    if (combined.includes(cuisineLower)) score += 8;

    for (const word of words) {
      if (nameLower.includes(word)) score += 6;
      else if (cuisineLower.includes(word)) score += 3;
      else if (ingText.includes(word)) score += 2;
    }

    return { recipe, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.filter((item) => item.score > 0).slice(0, 2).map((item) => item.recipe);
}

function buildFastContext(
  userMessage: string,
  recentHistory: IncomingHistoryMessage[]
): { systemInstruction: string; promptInput: string; matchedSlugs: string[] } {
  const relevant = getRelevantRecipes(userMessage, recentHistory);
  const matchedSlugs = relevant.map((r) => r.slug);
  const wantsSteps = /\b(step|steps|how to|how do i|prepare|method|instruction|cook|make)\b/i.test(
    userMessage
  );

  let recipeContext = '';
  if (relevant.length > 0) {
    recipeContext = relevant
      .map((r) => {
        const ingredients = r.ingredients
          .map((i) => `${i.amount !== null ? `${i.amount} ${i.unit} ` : ''}${i.name}`)
          .join(', ');
        const base = `[${r.name}](/recipe/${r.slug}) (${r.cuisine}, ${r.dietary}, ${r.totalTime}m) — Ingredients: ${ingredients}`;
        if (!wantsSteps) return base;
        const steps = r.instructions.map((s, idx) => `${idx + 1}. ${s}`).join(' ');
        return `${base}\nSteps: ${steps}`;
      })
      .join('\n');
  } else if (/\b(tastora|recipe|recipes|menu|cook|dish|dishes|eat|meal|food|cuisine)\b/i.test(userMessage)) {
    recipeContext = RECIPES.map((r) => `[${r.name}](/recipe/${r.slug}) (${r.cuisine}, ${r.dietary}, ${r.totalTime}m)`).join(
      ' | '
    );
  }

  const systemInstruction = [
    'You are TASTY, the warm, concise AI Cooking Companion for TASTORA and a general AI assistant.',
    'For TASTORA recipe questions, only cite recipes in the context below using Markdown links [Recipe Name](/recipe/slug). For general, cooking-science, or everyday questions, answer clearly and concisely.',
    recipeContext ? `TASTORA Recipes:\n${recipeContext}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const compactHistory =
    recentHistory.length > 0
      ? recentHistory
          .slice(-4)
          .map((m) => `${m.role === 'user' ? 'User' : 'TASTY'}: ${m.content.slice(0, 360)}`)
          .join('\n')
      : '';

  const promptInput = compactHistory
    ? `Conversation:\n${compactHistory}\nUser: ${userMessage}`
    : userMessage;

  return { systemInstruction, promptInput, matchedSlugs };
}

function classifyGeminiError(err: unknown): { status: number; body: ChatErrorResponse } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const lower = rawMessage.toLowerCase();

  if (
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied') ||
    lower.includes('401') ||
    lower.includes('403') ||
    lower.includes('api key')
  ) {
    return {
      status: 403,
      body: {
        error: 'AUTH_ERROR',
        message: 'Your Gemini API key appears invalid or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.',
      },
    };
  }

  if (
    lower.includes('resource_exhausted') ||
    lower.includes('429') ||
    lower.includes('quota') ||
    lower.includes('rate limit')
  ) {
    return {
      status: 429,
      body: {
        error: 'RATE_LIMIT',
        message: 'TASTY is momentarily busy due to Gemini API rate limits. Please wait a few seconds and try again.',
      },
    };
  }

  return {
    status: 502,
    body: {
      error: 'UPSTREAM_ERROR',
      message: 'TASTY could not reach the Gemini service right now. Please try again in a moment.',
    },
  };
}

function prepareRequest(payload: ChatRequestBody) {
  const message = typeof payload?.message === 'string' ? payload.message.trim() : '';
  if (!message) {
    return {
      error: {
        status: 400,
        body: {
          error: 'INVALID_REQUEST' as const,
          message: 'Please enter a message for TASTY.',
        },
      },
    };
  }

  const apiKey = getApiKey();
  if (!apiKey) {
    return {
      error: {
        status: 503,
        body: {
          error: 'MISSING_API_KEY' as const,
          message:
            'TASTY requires a configured GEMINI_API_KEY on the server. Add your Gemini API key in Settings > Secrets (or your local .env file) to activate TASTY.',
        },
      },
    };
  }

  const sessionId =
    typeof payload.sessionId === 'string' && payload.sessionId.trim().length > 0
      ? payload.sessionId.trim()
      : `tasty-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const recentHistory = Array.isArray(payload.history)
    ? payload.history
        .filter(
          (m): m is IncomingHistoryMessage =>
            Boolean(m) && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string'
        )
        .slice(-4)
    : [];

  const { systemInstruction, promptInput, matchedSlugs } = buildFastContext(message, recentHistory);

  return {
    apiKey,
    sessionId,
    systemInstruction,
    promptInput,
    matchedSlugs,
  };
}

export async function handleTastyChatStream(
  payload: ChatRequestBody,
  callbacks: {
    onReady: () => void;
    onChunk: (text: string) => void;
    onDone: (meta: { sessionId: string; matchedSlugs: string[] }) => void;
    onPreStreamError: (status: number, body: ChatErrorResponse) => void;
    onMidStreamError: (body: ChatErrorResponse) => void;
  },
  signal?: AbortSignal
): Promise<void> {
  const prep = prepareRequest(payload);
  if ('error' in prep && prep.error) {
    callbacks.onPreStreamError(prep.error.status, prep.error.body);
    return;
  }

  const { apiKey, sessionId, systemInstruction, promptInput, matchedSlugs } = prep;
  const ai = getAiClient(apiKey);
  let headersFlushed = false;

  try {
    const stream = await ai.interactions.create({
      model: FAST_GEMINI_MODEL,
      input: promptInput,
      system_instruction: systemInstruction,
      store: false,
      stream: true,
    });

    let sentAnyText = false;

    for await (const event of stream) {
      if (signal?.aborted) break;

      if (event.event_type === 'step.delta' && event.delta?.type === 'text' && event.delta.text) {
        if (!headersFlushed) {
          headersFlushed = true;
          callbacks.onReady();
        }
        sentAnyText = true;
        callbacks.onChunk(event.delta.text);
      }
    }

    if (!sentAnyText && !signal?.aborted) {
      throw new Error('EMPTY_GEMINI_STREAM');
    }

    if (!signal?.aborted) {
      if (!headersFlushed) {
        headersFlushed = true;
        callbacks.onReady();
      }
      callbacks.onDone({ sessionId, matchedSlugs });
    }
  } catch (err) {
    if (signal?.aborted) return;
    console.error('[TASTY Stream Error]', err);
    const classified = classifyGeminiError(err);
    if (!headersFlushed) {
      callbacks.onPreStreamError(classified.status, classified.body);
    } else {
      callbacks.onMidStreamError(classified.body);
    }
  }
}

export async function handleTastyChat(
  payload: ChatRequestBody
): Promise<{ status: number; body: ChatSuccessResponse | ChatErrorResponse }> {
  const prep = prepareRequest(payload);
  if ('error' in prep && prep.error) {
    return prep.error;
  }

  const { apiKey, sessionId, systemInstruction, promptInput, matchedSlugs } = prep;
  const ai = getAiClient(apiKey);

  try {
    const interaction = await ai.interactions.create({
      model: FAST_GEMINI_MODEL,
      input: promptInput,
      system_instruction: systemInstruction,
      store: false,
    });

    const replyText = interaction.output_text?.trim();
    if (!replyText) {
      return {
        status: 502,
        body: {
          error: 'UPSTREAM_ERROR',
          message: 'TASTY received an empty response from Gemini. Please try rephrasing your question.',
        },
      };
    }

    return {
      status: 200,
      body: {
        reply: replyText,
        sessionId,
        matchedSlugs,
      },
    };
  } catch (err) {
    console.error('[TASTY AI Error]', err);
    return classifyGeminiError(err);
  }
}
