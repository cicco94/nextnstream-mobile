import { Children, type ReactNode } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type PressableProps,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type TextStyle,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import { colors, radius } from '@/core/theme';

/*
 * The NextNStream design library for React Native: same components as @cicco94/nextnstream-ui
 * (card, eyebrow, button, grid) plus the few text and form pieces every page needs.
 */

/** Body text. Nested texts inherit the style of the outer one. */
export function T({ style, muted, ...props }: TextProps & { muted?: boolean }) {
  return <Text {...props} style={[styles.text, muted && styles.muted, style]} />;
}

/** Bold (or any other style) inside a text: it keeps the size and colour of the text around it. */
export function B({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.bold, style]}>{children}</Text>;
}

export function Heading({ level = 2, style, ...props }: TextProps & { level?: 1 | 2 | 3 }) {
  return <Text accessibilityRole="header" {...props} style={[styles.heading, headingSizes[level], style]} />;
}

/** The small uppercase label above a title or a value. */
export function Eyebrow({ style, ...props }: TextProps) {
  return <Text {...props} style={[styles.eyebrow, style]} />;
}

export function Card({ tone = 'surface', style, ...props }: ViewProps & { tone?: 'surface' | 'muted' }) {
  return <View {...props} style={[styles.card, tone === 'muted' && styles.cardMuted, style]} />;
}

/** As many columns as fit, each at least `min` wide: one column on phones, more on tablets. */
export function Grid({ min = 280, style, children }: { min?: number; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  return (
    <View style={[styles.grid, style]}>
      {Children.map(children, (child) => child && <View style={[styles.gridItem, { flexBasis: min }]}>{child}</View>)}
    </View>
  );
}

export function Bullets({ items, style }: { items: string[]; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.bullets, style]}>
      {items.map((item) => (
        <View key={item} style={styles.bullet}>
          <T>•</T>
          <T style={styles.flex}>{item}</T>
        </View>
      ))}
    </View>
  );
}

interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  title: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export function Button({ title, variant = 'primary', disabled, style, textStyle, ...props }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      hitSlop={variant === 'ghost' ? 6 : undefined}
      {...props}
      style={({ pressed }) => [styles.button, buttonVariants[variant], pressed && styles.pressed, disabled && styles.disabled, style]}
    >
      <Text style={[styles.buttonText, buttonTexts[variant], textStyle]}>{title}</Text>
    </Pressable>
  );
}

interface FieldProps extends TextInputProps {
  label: string;
  /** Shown under the field, which gets a red border */
  error?: string | null;
}

export function Field({ label, error, style, ...props }: FieldProps) {
  return (
    <View style={styles.field}>
      <T muted style={styles.small}>
        {label}
      </T>
      <TextInput
        accessibilityLabel={label}
        autoCapitalize="none"
        autoCorrect={false}
        placeholderTextColor={colors.muted}
        {...props}
        style={[styles.input, !!error && styles.inputError, style]}
      />
      {!!error && <T style={[styles.small, styles.error]}>{error}</T>}
    </View>
  );
}

export function ErrorText({ children }: { children: string | null }) {
  return children ? (
    <T accessibilityRole="alert" style={styles.error}>
      {children}
    </T>
  ) : null;
}

export const monospace = Platform.select({ ios: 'Menlo', default: 'monospace' });

const headingSizes = StyleSheet.create({
  1: { fontSize: 28 },
  2: { fontSize: 20 },
  3: { fontSize: 18 },
});

const buttonVariants = StyleSheet.create({
  primary: { backgroundColor: colors.primary },
  secondary: { borderColor: colors.primary },
  ghost: { minHeight: 34, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6, backgroundColor: colors.bg, borderColor: colors.border },
});

const buttonTexts = StyleSheet.create({
  primary: { color: '#fff' },
  secondary: { color: colors.primary },
  ghost: { fontSize: 13, fontWeight: '400', color: colors.text },
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  text: { fontSize: 15, lineHeight: 22, color: colors.text },
  muted: { color: colors.muted },
  small: { fontSize: 13, lineHeight: 18 },
  bold: { fontWeight: '700' },
  heading: { fontWeight: '700', color: colors.text },
  eyebrow: { fontSize: 12, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', color: colors.muted },
  card: {
    padding: 16,
    gap: 10,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  cardMuted: { padding: 14, borderRadius: radius.md, backgroundColor: colors.bg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  gridItem: { flexGrow: 1, flexShrink: 1, maxWidth: '100%' },
  bullets: { gap: 4 },
  bullet: { flexDirection: 'row', gap: 8 },
  button: {
    minHeight: 44,
    justifyContent: 'center',
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  buttonText: { fontSize: 15, fontWeight: '600', textAlign: 'center' },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.6 },
  field: { flexGrow: 1, flexBasis: 120, gap: 4 },
  input: {
    minHeight: 44,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 6,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  inputError: { borderColor: colors.danger },
  error: { color: colors.danger },
});
