import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { buildMenu } from '@/core/features';
import { FALLBACK_REGISTRY, loadRegistry } from '@/core/registry';

const entry = { name: 'x', path: 'x', label: 'X', icon: '❌' };
const answer = (body: unknown, status = 200) => vi.fn(async () => new Response(JSON.stringify(body), { status }));

beforeEach(() => vi.spyOn(console, 'warn').mockImplementation(() => {}));
afterEach(() => vi.restoreAllMocks());

it('reads the live registry and skips invalid entries', async () => {
  const live = [entry, { ...entry, path: undefined }, { ...entry, path: '../evil' }, null];
  expect(await loadRegistry('url', answer({ microFrontends: live }))).toEqual([entry]);
});

it.each([
  ['HTTP error', answer({}, 500)],
  ['wrong shape', answer({ other: [] })],
  ['offline', vi.fn(async () => Promise.reject(new TypeError('offline')))],
])('returns null when the registry is not usable: %s', async (_, fetchFn) => {
  expect(await loadRegistry('url', fetchFn)).toBeNull();
});

it('gives up after the timeout', async () => {
  const never = (_: unknown, init?: RequestInit) =>
    new Promise<Response>((_ok, fail) => init?.signal?.addEventListener('abort', () => fail(new Error('aborted'))));
  expect(await loadRegistry('url', never as typeof fetch, 10)).toBeNull();
});

it('every micro-frontend shipped with the app has a native screen', () => {
  const menu = buildMenu(FALLBACK_REGISTRY);
  expect(menu.map((m) => m.label)).toEqual(['Home', 'Score Manager', 'Observability', 'CV', 'Contacts']);
  expect(menu.every((m) => 'href' in m)).toBe(true);
});

it('a micro-frontend without a native screen opens its web page', () => {
  expect(buildMenu([entry])[1]).toEqual({ label: 'X', icon: '❌', webUrl: 'https://nextnstream.web.app/x' });
  expect(buildMenu([{ ...entry, path: 'constructor' }])[1]).toHaveProperty('webUrl');
});
