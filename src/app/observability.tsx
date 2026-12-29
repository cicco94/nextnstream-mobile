import { Pressable, StyleSheet } from 'react-native';
import { Screen } from '@/components/screen';
import { Bullets, Card, Eyebrow, Grid, Heading, T } from '@/components/ui';
import { openInApp, openLink } from '@/core/links';
import { colors } from '@/core/theme';
import { MONITORED_PRODUCTS, type MonitoringLink } from '@/observability/products';

const TOOL_COLORS: Record<string, string> = { Grafana: '#f46800', Telegram: '#229ed9' };

/** What is monitored and the links to the live dashboards. */
export default function Observability() {
  return (
    <Screen>
      <Heading level={1}>📈 Observability</Heading>
      <T muted>
        Every NextNStream service sends its own metrics to Grafana Cloud. This page collects the live dashboards (Grafana and
        similar tools), so you can see how each service is doing right now.
      </T>

      <Card style={styles.inside}>
        <Eyebrow>🔬 Inside the services</Eyebrow>
        <Heading>Application metrics</Heading>
        <T>
          The Spring Boot services push their own metrics every 30 seconds, with Micrometer over OpenTelemetry (OTLP), to Grafana
          Cloud.
        </T>
        <Bullets
          items={[
            'Requests, errors and latency per endpoint',
            'Database connection pool and query duration',
            'JVM memory, CPU and garbage collection',
          ]}
        />
      </Card>

      <Heading>Products</Heading>
      {MONITORED_PRODUCTS.map((product) => (
        <Card key={product.name}>
          <Heading>
            {product.icon} {product.name}
          </Heading>
          <T>{product.description}</T>
          <Bullets items={product.signals} />
          <Grid style={styles.links}>
            {product.links.map((link) => (
              <DashboardLink key={link.url} link={link} />
            ))}
          </Grid>
        </Card>
      ))}
    </Screen>
  );
}

function DashboardLink({ link }: { link: MonitoringLink }) {
  // Telegram has its own app; dashboards open on top of this one
  const open = () => (link.tool === 'Telegram' ? openLink(link.url) : openInApp(link.url));
  return (
    <Pressable accessibilityRole="link" onPress={open} style={({ pressed }) => pressed && styles.pressed}>
      <Card tone="muted" style={styles.link}>
        <Eyebrow style={{ color: TOOL_COLORS[link.tool] ?? colors.muted }}>{link.tool}</Eyebrow>
        <T style={styles.label}>{link.label} →</T>
        <T muted style={styles.small}>
          {link.description}
        </T>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  inside: { borderTopWidth: 4, borderTopColor: '#f97316' },
  links: { gap: 12, marginTop: 6 },
  link: { gap: 4 },
  label: { fontWeight: '700', color: colors.primary },
  small: { fontSize: 13, lineHeight: 18 },
  pressed: { opacity: 0.7 },
});
