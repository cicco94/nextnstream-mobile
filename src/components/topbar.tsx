import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/core/theme';

export const TOPBAR_HEIGHT = 56;

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  return (
    <LinearGradient
      colors={[colors.primaryDark, colors.primary]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={{ paddingTop: insets.top, paddingLeft: insets.left, paddingRight: insets.right }}
    >
      <View style={styles.bar}>
        <Pressable accessibilityRole="button" accessibilityLabel="Open menu" onPress={onMenu} style={styles.burger}>
          <Text style={styles.burgerText}>☰</Text>
        </Pressable>
        <Pressable accessibilityRole="link" accessibilityLabel="NextNStream, home" onPress={() => router.navigate('/')}>
          <Text style={styles.brand}>
            Next<Text style={styles.accent}>N</Text>Stream
          </Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bar: { height: TOPBAR_HEIGHT, flexDirection: 'row', alignItems: 'center' },
  burger: { width: 56, height: TOPBAR_HEIGHT, alignItems: 'center', justifyContent: 'center' },
  burgerText: { fontSize: 22, color: '#fff' },
  brand: { fontSize: 20, fontWeight: '700', letterSpacing: 0.5, color: '#fff' },
  accent: { color: colors.accent },
});
