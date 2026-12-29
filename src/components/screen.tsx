import { Link } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/core/theme';
import { T } from './ui';

/** Every page: scrolls, stays clear of the keyboard and of the system bars, ends with the footer. */
export function Screen({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  return (
    <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={headerHeight} style={styles.page}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingLeft: insets.left, paddingRight: insets.right, paddingBottom: insets.bottom }}
      >
        <View style={styles.content}>{children}</View>
        <T muted style={styles.footer}>
          © {new Date().getFullYear()} NextNStream ·{' '}
          <Link href="/privacy" style={styles.link}>
            Privacy
          </Link>
        </T>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  content: { width: '100%', maxWidth: 1000, alignSelf: 'center', padding: 16, gap: 16 },
  footer: { padding: 16, fontSize: 12, textAlign: 'center' },
  link: { textDecorationLine: 'underline' },
});
