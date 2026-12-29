import fallback from './registry.fallback.json';

/**
 * The menu comes from the same registry the web shell reads: https://github.com/cicco94/nextnstream-registry.
 * On the web the registry says which code to download; a store app can't download native screens at runtime,
 * so here it decides which entries are in the menu, their order, label and icon.
 * An entry without a native screen opens its web page (see features.ts).
 */
export interface MicroFrontend {
  name: string;
  path: string;
  label: string;
  icon: string;
}

export const REGISTRY_URL = 'https://nextnstream-registry.web.app/registry.json';
export const REGISTRY_TIMEOUT_MS = 5_000;

const REQUIRED_FIELDS = ['name', 'path', 'label', 'icon'] as const;

/** Copy of the registry shipped with the app: used at startup and when offline. */
export const FALLBACK_REGISTRY: MicroFrontend[] = fallback.microFrontends;

/** Downloads the live registry. It never fails: null means "keep what you have". Invalid entries are skipped. */
export async function loadRegistry(
  url: string = REGISTRY_URL,
  fetchFn: typeof fetch = (input, init) => fetch(input, init),
  timeoutMs: number = REGISTRY_TIMEOUT_MS,
): Promise<MicroFrontend[] | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchFn(url, { cache: 'no-cache', signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const body = (await response.json()) as { microFrontends?: unknown };
    if (!Array.isArray(body.microFrontends)) throw new Error('"microFrontends" is missing');
    return body.microFrontends.filter(isMicroFrontend);
  } catch (err) {
    console.warn('[registry] not loaded, using the copy shipped with the app', err);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function isMicroFrontend(value: unknown): value is MicroFrontend {
  const entry = value as Record<string, unknown> | null;
  return (
    typeof entry === 'object' &&
    entry !== null &&
    REQUIRED_FIELDS.every((key) => typeof entry[key] === 'string') &&
    // it becomes part of a URL: only a plain path segment is accepted
    /^[a-z0-9][a-z0-9-]*$/.test(entry.path as string)
  );
}
