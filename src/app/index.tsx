import { LinearGradient } from 'expo-linear-gradient';
import { type Href, useRouter } from 'expo-router';
import { Fragment, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components/screen';
import { B, Bullets, Card, Eyebrow, Grid, Heading, monospace, T } from '@/components/ui';
import { colors, mix, radius } from '@/core/theme';
import { AgentDiagram } from '@/home/agent-diagram';
import { FlowDiagram } from '@/home/flow-diagram';
import { ProductShowcase } from '@/home/product-showcase';
import { PRODUCTS } from '@/home/products';

export default function Home() {
  return (
    <Screen>
      <View style={styles.section}>
        <Eyebrow>Two halves, one platform</Eyebrow>
        <Text accessibilityRole="header" style={styles.logo}>
          <Text style={{ color: colors.primary }}>Next</Text>
          <Text style={{ color: colors.muted }}>N</Text>
          <Text style={{ color: colors.stream }}>Stream</Text>
        </Text>
        <T style={styles.lead}>
          A product platform built from two halves: an experience <B>generated with Generative AI</B>, powered by{' '}
          <B>live data streamed from the cloud</B> by services engineered by hand.
        </T>
        <Pill href="/contacts">👋 Explore the code & get in touch →</Pill>
      </View>
      <FlowDiagram />

      <Grid min={300}>
        <Pillar
          color={colors.primary}
          badge="✨ Made with Generative AI"
          title="Next"
          subtitle="the experience"
          items={[
            'Angular 22 + TypeScript 6',
            'Micro-frontends with Native Federation v4',
            'Signals and zoneless change detection',
            'Vitest unit tests, GitHub Actions CI',
            'This app: React Native + Expo',
          ]}
        >
          This home and the frontend of every product are generated with Generative AI (Claude): architecture, components,
          tests, CI and documentation, all reviewed by a human.
        </Pillar>
        <Pillar
          color={colors.stream}
          badge="☁️ Cloud · Big Data · Hand-crafted"
          title="Stream"
          subtitle="the data"
          items={[
            'Java 27 + Spring Boot 4.2',
            'Scalable cloud database: every event is kept',
            'Docker containers autoscaled by Google Cloud Run, with built-in logs and metrics',
            'Integration tests on a real database with Testcontainers',
          ]}
        >
          Live data served from the cloud by Java / Spring services whose core is designed and written by hand. Every event is
          stored and ranked in real time, on infrastructure built to scale out.
        </Pillar>
      </Grid>

      <Heading>Products</Heading>
      {PRODUCTS.map((product) => (
        <Fragment key={product.link}>
          <ProductShowcase product={product} />
          {product.link === '/score-manager' && (
            <>
              <Agent />
              <Automation />
            </>
          )}
        </Fragment>
      ))}
      <T muted style={styles.comingSoon}>
        ➕ More products are on the way: each one is a new micro-frontend, with its own repository and deploy, plugged into the
        platform.
      </T>

      <ContactInvitation />
    </Screen>
  );
}

function Pill({ href, children }: { href: Href; children: string }) {
  const router = useRouter();
  return (
    <Pressable accessibilityRole="link" onPress={() => router.navigate(href)} style={({ pressed }) => [styles.pill, pressed && styles.pillPressed]}>
      <Text style={styles.pillText}>{children}</Text>
    </Pressable>
  );
}

interface PillarProps {
  color: string;
  badge: string;
  title: string;
  subtitle: string;
  items: string[];
  children: ReactNode;
}

function Pillar({ color, badge, title, subtitle, items, children }: PillarProps) {
  return (
    <Card style={{ borderTopWidth: 4, borderTopColor: color }}>
      <Text style={[styles.badge, { color, backgroundColor: mix(color, 10) }]}>{badge}</Text>
      <Heading style={{ color }}>
        {title} <Text style={styles.subtitle}>{subtitle}</Text>
      </Heading>
      <T>{children}</T>
      <Bullets items={items} />
    </Card>
  );
}

/** The AI agent belongs to Score Manager: explained right after it. */
function Agent() {
  return (
    <View style={styles.section}>
      <Eyebrow>New · AI agent</Eyebrow>
      <Heading>🤖 Ask the leaderboards in plain language</Heading>
      <T>
        Score Manager now has a chat: ask <I>“Who is first in game 1?”</I> or <I>“How far is cicco94 from the top 10?”</I> and an
        AI agent answers with the live data. All the AI lives in a separate Java service, <B>score-agent</B>: score-manager stays
        a plain REST API that knows nothing about AI, and the agent is just one more client of it, like the frontend.
      </T>
      <AgentDiagram />
      <Grid min={240}>
        <AgentPoint title="🧰 Tools, not guesses">
          The model never touches the database: it asks to call a read-only <Code>@Tool</Code>, which reads{' '}
          <Code>GET /scores</Code> from score-manager and adds the ranks. No data, no answer: it never invents.
        </AgentPoint>
        <AgentPoint title="🔀 One agent, two models">
          On my PC it runs <B>Qwen3 4B</B> on <B>Ollama</B> (Docker, RTX 3060 GPU), pulled from Hugging Face. On Google Cloud Run a
          Spring profile switches to <B>Claude Haiku 5.5</B> via the Anthropic API.
        </AgentPoint>
        <AgentPoint title="🧠 It remembers">
          Every conversation has an id and is stored in <B>MongoDB Atlas</B>, so follow-up questions like <I>“and second?”</I> just
          work. The same database will hold the vectors for RAG.
        </AgentPoint>
        <AgentPoint title="📈 Measured, and capped">
          Tokens, latency and tool calls go to <B>Grafana Cloud</B> over OTLP. One message every 5 seconds per caller keeps the
          model bill under control.
        </AgentPoint>
      </Grid>
      <Pill href="/score-manager">💬 Try the chat in Score Manager →</Pill>
    </View>
  );
}

function AgentPoint({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card style={styles.point}>
      <T style={styles.pointTitle}>{title}</T>
      <T style={styles.pointText}>{children}</T>
    </Card>
  );
}

/** The n8n automation reads the same REST API. */
function Automation() {
  return (
    <View style={styles.section}>
      <Eyebrow>New · Automation</Eyebrow>
      <Heading>📬 The top 10, in your inbox every morning</Heading>
      <T>
        Every day at 09:00 an <B>n8n</B> workflow reads the scores of games 1 to 10 and emails the top 10 of each one. Like the
        frontend and the AI agent, it is just one more client of the score-manager REST API.
      </T>
      <Pill href="/score-manager">📄 See the workflow JSON in Score Manager →</Pill>
    </View>
  );
}

function ContactInvitation() {
  const router = useRouter();
  return (
    <LinearGradient colors={[colors.primaryDark, colors.primary]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.invitation}>
      <Heading style={styles.white}>Curious how it&apos;s built? Let&apos;s talk.</Heading>
      <T style={styles.white}>
        The whole platform is open: frontend and backend, down to the last line of code. Head to <B>Contacts</B> to find:
      </T>
      <InvitationItem icon="🐙" title="GitHub">
        All the source code of NextNStream: micro-frontends, Spring Boot API, Docker and CI
      </InvitationItem>
      <InvitationItem icon="💼" title="LinkedIn">
        Get in touch with me about the platform, the technology or a job opportunity
      </InvitationItem>
      <Pressable accessibilityRole="link" onPress={() => router.navigate('/contacts')} style={styles.invitationButton}>
        <Text style={styles.invitationButtonText}>Go to Contacts →</Text>
      </Pressable>
    </LinearGradient>
  );
}

function InvitationItem({ icon, title, children }: { icon: string; title: string; children: string }) {
  return (
    <View style={styles.invitationItem}>
      <Text style={styles.invitationIcon}>{icon}</Text>
      <View style={styles.flex}>
        <T style={[styles.white, styles.bold]}>{title}</T>
        <T style={styles.white}>{children}</T>
      </View>
    </View>
  );
}

const I = ({ children }: { children: string }) => <Text style={styles.italic}>{children}</Text>;
const Code = ({ children }: { children: string }) => <Text style={styles.code}>{children}</Text>;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bold: { fontWeight: '700' },
  italic: { fontStyle: 'italic' },
  code: { fontFamily: monospace, fontSize: 13 },
  white: { color: '#fff' },
  section: { gap: 10 },
  logo: { fontSize: 38, fontWeight: '700', letterSpacing: -1 },
  lead: { fontSize: 16, lineHeight: 24 },
  pill: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 22, backgroundColor: mix(colors.primary, 10) },
  pillPressed: { backgroundColor: mix(colors.primary, 18) },
  pillText: { fontSize: 15, fontWeight: '600', color: colors.primary },
  badge: { alignSelf: 'flex-start', paddingVertical: 3, paddingHorizontal: 10, borderRadius: 11, overflow: 'hidden', fontSize: 12, fontWeight: '600' },
  subtitle: { fontSize: 14, fontWeight: '400', color: colors.muted },
  point: { gap: 4 },
  pointTitle: { fontWeight: '700' },
  pointText: { fontSize: 14, lineHeight: 21 },
  comingSoon: { padding: 16, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.inputBorder, borderRadius: radius.lg, textAlign: 'center' },
  invitation: { gap: 12, padding: 18, borderRadius: 16 },
  invitationItem: { flexDirection: 'row', gap: 12, padding: 12, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.12)' },
  invitationIcon: { fontSize: 24 },
  invitationButton: { minHeight: 44, justifyContent: 'center', borderRadius: radius.sm, backgroundColor: colors.accent },
  invitationButtonText: { fontSize: 15, fontWeight: '700', textAlign: 'center', color: colors.primaryDark },
});
