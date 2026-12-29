import { type Href, usePathname, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { buildMenu, type MenuItem } from '@/core/features';
import { openInApp } from '@/core/links';
import type { MicroFrontend } from '@/core/registry';
import { colors, mix, radius } from '@/core/theme';

/** The side menu, built from the registry like in the web shell. */
export function Menu({ microFrontends, onClose }: { microFrontends: MicroFrontend[]; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();

  const open = (item: MenuItem) => {
    onClose();
    if ('href' in item) router.navigate(item.href as Href);
    else void openInApp(item.webUrl);
  };

  return (
    <ScrollView
      contentContainerStyle={[styles.menu, { paddingTop: insets.top + 12, paddingLeft: insets.left + 8, paddingBottom: insets.bottom + 12 }]}
    >
      {buildMenu(microFrontends).map((item) => {
        const active = 'href' in item && item.href === pathname;
        return (
          <Pressable
            key={item.label}
            accessibilityRole="link"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: active }}
            onPress={() => open(item)}
            style={({ pressed }) => [styles.item, pressed && styles.pressed, active && styles.active]}
          >
            <Text style={styles.icon}>{item.icon}</Text>
            <Text style={[styles.label, active && styles.activeLabel]}>{item.label}</Text>
            {'webUrl' in item && <Text style={styles.web}>↗</Text>}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  menu: { gap: 4, paddingRight: 8 },
  item: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, borderRadius: radius.sm },
  pressed: { backgroundColor: colors.bg },
  active: { backgroundColor: mix(colors.primary, 12) },
  icon: { fontSize: 18 },
  label: { flex: 1, fontSize: 16, color: colors.text },
  activeLabel: { fontWeight: '600', color: colors.primary },
  web: { color: colors.muted },
});
