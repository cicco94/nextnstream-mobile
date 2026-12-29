import { afterEach, describe, expect, it, vi } from 'vitest';
import { HttpError } from '@/core/http';
import { chatErrorMessage, getLeaderboard, parseInteger, scoreErrorMessage, sendChatMessage, submitScore, warmUpBackend } from '@/score-manager/api';
import { parseMarkdown } from '@/score-manager/markdown';

const mockFetch = (body: string, status = 200) => {
  const fetchFn = vi.fn(async (_url: string, _init?: RequestInit) => new Response(body, { status }));
  vi.stubGlobal('fetch', fetchFn);
  return fetchFn;
};
afterEach(() => vi.unstubAllGlobals());

describe('API', () => {
  it('encodes the username in the leaderboard URL', async () => {
    const fetchFn = mockFetch('[]');
    await getLeaderboard(1, 'a&b c');
    expect(fetchFn.mock.calls[0][0]).toMatch(/\/scores\?gameId=1&username=a%26b%20c$/);
  });

  it('submits a score as JSON and returns the id', async () => {
    const fetchFn = mockFetch('abc123');
    expect(await submitScore({ gameId: 1, username: 'me', score: -5 })).toBe('abc123');
    expect(fetchFn.mock.calls[0][1]).toMatchObject({ method: 'POST', body: '{"gameId":1,"username":"me","score":-5}' });
  });

  it('sends the conversation id only when there is one', async () => {
    const fetchFn = mockFetch('{"conversationId":"c1","answer":"hi"}');
    await sendChatMessage('hello', null);
    await sendChatMessage('again', 'c1');
    expect(fetchFn.mock.calls.map((c) => c[1]?.body)).toEqual(['{"message":"hello"}', '{"message":"again","conversationId":"c1"}']);
  });

  it('explains the errors', async () => {
    mockFetch('', 429);
    const err = await getLeaderboard(1, 'x').catch((e) => e);
    expect(scoreErrorMessage(err)).toContain('wait a second');
    expect(chatErrorMessage(err)).toContain('wait 5 seconds');
    expect(scoreErrorMessage(new HttpError(503))).toContain('not reachable');
    expect(scoreErrorMessage(new TypeError('Network request failed'))).toContain('check your connection');
    expect(scoreErrorMessage(new HttpError(418))).toContain('Unexpected');
  });

  it('wakes up the backend at most once every 5 seconds', () => {
    const fetchFn = mockFetch('true');
    [10_000, 14_999, 15_000].forEach((now) => warmUpBackend(now));
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });
});

it('parses whole numbers only', () => {
  expect(['12', ' 7 ', '-3', '', '1.5', '1e3', 'abc'].map((t) => parseInteger(t))).toEqual([12, 7, -3, null, null, null, null]);
  expect(parseInteger('0', 1)).toBeNull();
});

describe('markdown', () => {
  it('formats bold, italic and code', () => {
    expect(parseMarkdown('**MELO_** is *first* in `game 1`')).toEqual([
      {
        type: 'paragraph',
        spans: [{ text: 'MELO_', style: 'bold' }, { text: ' is ' }, { text: 'first', style: 'italic' }, { text: ' in ' }, { text: 'game 1', style: 'code' }],
      },
    ]);
  });

  it('separates lists and paragraphs', () => {
    const blocks = parseMarkdown('Top:\n1. a\n2. b\n\n- c\nend');
    expect(blocks.map((b) => [b.type === 'item' ? b.marker : 'p', b.spans[0].text])).toEqual([['p', 'Top:'], ['1.', 'a'], ['2.', 'b'], ['•', 'c'], ['p', 'end']]);
  });

  it('leaves usernames with underscores and lone asterisks alone', () => {
    expect(parseMarkdown('MELO_MELONE_X 2 * 3 * 4')[0].spans).toEqual([{ text: 'MELO_MELONE_X 2 * 3 * 4' }]);
  });
});
