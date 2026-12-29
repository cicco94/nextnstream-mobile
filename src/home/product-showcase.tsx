import { type Href, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { B, Bullets, Button, Card, Eyebrow, Grid, Heading, T } from '@/components/ui';
import { openInApp } from '@/core/links';
import { colors, radius } from '@/core/theme';
import type { Product, TechGroup } from './products';

const KIND_COLORS: Record<TechGroup['kind'], string> = { next: colors.primary, stream: colors.stream, cloud: colors.data };

/** Preview of one product on the home page: what it does and the technology behind it. */
export function ProductShowcase({ product: p }: { product: Product }) {
  const router = useRouter();
  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <T style={styles.icon}>{p.icon}</T>
        <View style={styles.flex}>
          <Heading>{p.name}</Heading>
          <T muted>{p.tagline}</T>
        </View>
      </View>

      <Grid>
        <View style={styles.column}>
          <T>{p.description}</T>
          <Bullets items={p.features} />
          {!!p.benefits?.length && (
            <>
              <Eyebrow style={styles.spaced}>Why it&apos;s useful</Eyebrow>
              {p.benefits.map((b) => (
                <T key={b.who} style={styles.benefit}>
                  <B>{b.who}</B> · {b.why}
                </T>
              ))}
            </>
          )}
        </View>
        <View>
          <Eyebrow style={styles.flowTitle}>{p.flowTitle ?? 'How the data flows'}</Eyebrow>
          {p.flow.map((step, i) => (
            <View key={step}>
              {i > 0 && (
                <T muted style={styles.down}>
                  ↓
                </T>
              )}
              <View style={styles.step}>
                <View style={styles.number}>
                  <T style={styles.numberText}>{i + 1}</T>
                </View>
                <T style={styles.flex}>{step}</T>
              </View>
            </View>
          ))}
        </View>
      </Grid>

      {p.stack.map((group) => (
        <View key={group.kind} style={[styles.group, { borderLeftColor: KIND_COLORS[group.kind] }]}>
          <Eyebrow style={{ color: KIND_COLORS[group.kind] }}>{group.title}</Eyebrow>
          <View style={styles.chips}>
            {group.items.map((item) => (
              <T key={item} style={styles.chip}>
                {item}
              </T>
            ))}
          </View>
        </View>
      ))}

      <View style={styles.actions}>
        <Button title={`Open ${p.name} →`} onPress={() => router.navigate(p.link as Href)} style={styles.action} />
        {p.apiDocs && <Button variant="secondary" title="API docs (Swagger)" onPress={() => openInApp(p.apiDocs!)} style={styles.action} />}
        {p.sourceCode && <Button variant="secondary" title="Source code (GitHub)" onPress={() => openInApp(p.sourceCode!)} style={styles.action} />}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  icon: { fontSize: 30, lineHeight: 38 },
  column: { gap: 10 },
  spaced: { marginTop: 6 },
  benefit: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, overflow: 'hidden', backgroundColor: colors.bg },
  flowTitle: { marginBottom: 8 },
  down: { textAlign: 'center', lineHeight: 20 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 10, backgroundColor: colors.bg },
  number: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.stream },
  numberText: { fontSize: 12, lineHeight: 16, color: '#fff' },
  group: { gap: 8, padding: 12, borderRadius: 10, borderLeftWidth: 4, backgroundColor: colors.bg },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    paddingVertical: 2,
    paddingHorizontal: 10,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    fontSize: 13,
    backgroundColor: colors.surface,
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  action: { flexGrow: 1 },
});
