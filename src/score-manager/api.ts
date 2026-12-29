import { errorMessage, postJson, request } from '@/core/http';

/** The score-manager backend and the leaderboard agent, both on Cloud Run. */
export const SCORE_API_URL = 'https://score-manager-791045478622.europe-west1.run.app';
export const CHAT_API_URL = 'https://score-agent-791045478622.europe-west1.run.app';

/** Same shape as com.academy.scoremanager.dto.Score in the Spring backend. */
export interface Score {
  gameId: number;
  username: string;
  score: number;
}

/** GET /scores → top 10 (+ the player's best as 11th entry if outside the top 10). */
export async function getLeaderboard(gameId: number, username: string): Promise<Score[]> {
  const response = await request(`${SCORE_API_URL}/scores?gameId=${gameId}&username=${encodeURIComponent(username)}`);
  return response.json();
}

/** POST /scores → id of the stored document (plain text). */
export async function submitScore(score: Score): Promise<string> {
  return (await postJson(`${SCORE_API_URL}/scores`, score)).text();
}

export function scoreErrorMessage(err: unknown): string {
  return errorMessage(err, 'The score-manager backend', {
    400: 'Invalid input: please check the fields.',
    429: 'Too many requests: wait a second and try again.',
  });
}

/** Max length of a message accepted by POST /chat. */
export const CHAT_MESSAGE_MAX_LENGTH = 2000;

export interface ChatAnswer {
  conversationId: string;
  answer: string;
}

/** POST /chat → the agent's answer and the conversation id to send back next time (null = new conversation). */
export async function sendChatMessage(message: string, conversationId: string | null): Promise<ChatAnswer> {
  return (await postJson(`${CHAT_API_URL}/chat`, conversationId ? { message, conversationId } : { message })).json();
}

export function chatErrorMessage(err: unknown): string {
  return errorMessage(err, 'The agent', {
    400: `Invalid message: it must not be blank or longer than ${CHAT_MESSAGE_MAX_LENGTH} characters.`,
    429: 'Too many messages: wait 5 seconds and try again.',
  });
}

const MIN_WARM_UP_INTERVAL_MS = 5_000;
let lastWarmUp = -Infinity;

/**
 * Wakes up the backend and its database before the user needs them (they sleep when nobody uses them).
 * Fire-and-forget: an error here must never be visible.
 */
export function warmUpBackend(now: number = Date.now()): void {
  if (now - lastWarmUp < MIN_WARM_UP_INTERVAL_MS) return;
  lastWarmUp = now;
  request(`${SCORE_API_URL}/status`).catch(() => {});
}

/** '12' → 12. Null when the text is not a whole number (or is below min). */
export function parseInteger(text: string, min = -Infinity): number | null {
  const value = /^-?\d+$/.test(text.trim()) ? Number(text) : NaN;
  return Number.isSafeInteger(value) && value >= min ? value : null;
}
