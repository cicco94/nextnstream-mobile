import type { Href } from 'expo-router';
import type { MicroFrontend } from './registry';

export const WEB_APP_URL = 'https://nextnstream.web.app';

/**
 * Registry path → native screen (a file in src/app). When a micro-frontend gets its native version,
 * add its screen in src/app, declare it in src/app/_layout.tsx and add it here.
 */
const NATIVE_SCREENS: Record<string, Href> = {
  'score-manager': '/score-manager',
  observability: '/observability',
  cv: '/cv',
  contacts: '/contacts',
};

export type MenuItem = { label: string; icon: string } & ({ href: Href } | { webUrl: string });

/** Home, then the micro-frontends in the order of the registry. */
export function buildMenu(microFrontends: MicroFrontend[]): MenuItem[] {
  return [
    { label: 'Home', icon: '🏠', href: '/' },
    ...microFrontends.map(({ label, icon, path }): MenuItem => {
      const href = Object.hasOwn(NATIVE_SCREENS, path) ? NATIVE_SCREENS[path] : undefined;
      return href ? { label, icon, href } : { label, icon, webUrl: `${WEB_APP_URL}/${path}` };
    }),
  ];
}
