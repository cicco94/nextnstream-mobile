/** Design tokens, same values as @cicco94/nextnstream-ui (styles/tokens.css). */
export const colors = {
  primary: '#6d28d9',
  primaryDark: '#4c1d95',
  primarySoft: '#ede9fe',
  accent: '#22d3ee',
  /** "Stream": the cloud and backend half of the brand */
  stream: '#0891b2',
  /** Databases and cloud services */
  data: '#f59e0b',

  bg: '#f5f5f7',
  surface: '#ffffff',
  text: '#1f2937',
  muted: '#6b7280',
  border: '#e5e7eb',
  inputBorder: '#d1d5db',

  success: '#15803d',
  danger: '#b91c1c',
} as const;

export const radius = { sm: 8, md: 12, lg: 14, pill: 999 } as const;

/** Like CSS color-mix(in srgb, color percent%, base): a soft tint of a colour. */
export function mix(color: string, percent: number, base: string = colors.surface): string {
  const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const mixed = [0, 1, 2].map((i) => Math.round((channel(color, i) * percent + channel(base, i) * (100 - percent)) / 100));
  return `#${mixed.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}
