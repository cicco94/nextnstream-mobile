import { ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { B, Card, T } from '@/components/ui';
import { colors, mix } from '@/core/theme';
import { Arrow, Box, Cylinder, Feature, Kicker, LinkLabel, Note, Packet, Title } from './diagram';

const WIDTH = 800;
const MODEL = '#db2777';

const DESCRIPTION =
  "The chat of Score Manager sends the question to score-agent (Spring AI). The agent asks a language model, calls score-manager's REST API to read the leaderboards from MongoDB, keeps the conversation in MongoDB Atlas and sends its metrics to Grafana Cloud. Locally the model runs on Ollama with Qwen3 4B from Hugging Face; on Cloud Run it is Claude Haiku 5.5 via the Anthropic API.";

/** Architecture of the leaderboard AI agent. Too wide for a phone: it scrolls sideways. */
export function AgentDiagram() {
  return (
    <Card>
      <ScrollView horizontal contentContainerStyle={styles.scroll}>
        <View accessible accessibilityRole="image" accessibilityLabel={DESCRIPTION}>
          <Svg width={WIDTH} height={(WIDTH * 440) / 900} viewBox="0 0 900 440">
            <Box x={10} y={40} width={180} height={150} color={colors.primary}>
              <Kicker x={100} y={72} color={colors.primary}>NEXT</Kicker>
              <Title x={100} y={100}>💬 Chat</Title>
              <Note x={100} y={124}>Angular micro-frontend</Note>
              <Rect x={40} y={138} width={120} height={16} rx={8} fill={mix(colors.primary, 25)} />
              <Rect x={40} y={160} width={90} height={16} rx={8} fill={mix(colors.stream, 25)} />
            </Box>

            <Box x={250} y={20} width={280} height={210} color={colors.stream}>
              <Kicker x={390} y={52} color={colors.stream}>STREAM · AI</Kicker>
              <Title x={390} y={80}>🤖 score-agent</Title>
              <Feature x={270} y={96} width={240} height={26} highlight>Spring AI · ChatClient</Feature>
              <Feature x={270} y={128} width={240} height={26}>@Tool get_leaderboard</Feature>
              <Feature x={270} y={160} width={240} height={26}>Conversation memory</Feature>
              <Feature x={270} y={192} width={240} height={26}>Rate limit · 1 message / 5 s</Feature>
            </Box>

            <Box x={600} y={55} width={150} height={120} color={colors.stream}>
              <Title x={675} y={90} size={15}>🏆 score-manager</Title>
              <Note x={675} y={116}>REST API</Note>
              <Note x={675} y={136}>Google Cloud Run</Note>
            </Box>

            <Cylinder cx={837} top={75} rx={52} ry={14} height={86}>
              <Title x={837} y={120} size={15}>MongoDB</Title>
              <Note x={837} y={140}>scores</Note>
            </Cylinder>

            <Box x={215} y={290} width={160} height={140} color={MODEL}>
              <Kicker x={295} y={314} color={MODEL} spacing={1}>LOCAL · dev</Kicker>
              <Title x={295} y={340} size={15}>🐳 Ollama</Title>
              <Note x={295} y={362} size={12}>in Docker, RTX 3060 GPU</Note>
              <Note x={295} y={388} size={12}>Qwen3 4B + nomic-embed</Note>
              <Note x={295} y={406} size={12}>🤗 from Hugging Face</Note>
            </Box>
            <Box x={405} y={290} width={160} height={140} color={MODEL}>
              <Kicker x={485} y={314} color={MODEL} spacing={1}>CLOUD RUN · cloud</Kicker>
              <Title x={485} y={340} size={15}>Anthropic API</Title>
              <Note x={485} y={366} size={12}>Claude Haiku 5.5</Note>
              <Note x={485} y={388} size={12}>fast, cheap,</Note>
              <Note x={485} y={406} size={12}>reliable at tool calling</Note>
            </Box>

            <Cylinder cx={705} top={310} rx={85} ry={16} height={88}>
              <Title x={705} y={356} size={15}>MongoDB Atlas</Title>
              <Note x={705} y={378}>memory · vectors</Note>
            </Cylinder>

            <Box x={10} y={300} width={170} height={90} color={colors.muted}>
              <Title x={95} y={334} size={15}>📈 Grafana Cloud</Title>
              <Note x={95} y={358}>tokens, latency,</Note>
              <Note x={95} y={376}>tool calls</Note>
            </Box>

            <Arrow points={[[191, 100], [248, 100]]} />
            <Arrow points={[[249, 150], [192, 150]]} dashed />
            <LinkLabel x={219} y={90}>HTTP</LinkLabel>
            <LinkLabel x={219} y={170}>answer</LinkLabel>

            <Arrow points={[[531, 100], [598, 100]]} />
            <Arrow points={[[599, 150], [532, 150]]} dashed />
            <LinkLabel x={565} y={90} size={11}>GET /scores</LinkLabel>
            <LinkLabel x={565} y={170}>JSON</LinkLabel>
            <Arrow points={[[751, 115], [784, 115]]} />

            <Arrow points={[[330, 231], [330, 288]]} />
            <Arrow points={[[450, 231], [450, 288]]} />
            <LinkLabel x={336} y={264} anchor="start">chat + embeddings</LinkLabel>
            <LinkLabel x={456} y={264} anchor="start">chat</LinkLabel>

            <Arrow points={[[531, 205], [705, 205], [705, 292]]} />
            <LinkLabel x={618} y={198}>conversations</LinkLabel>
            <Arrow points={[[270, 231], [270, 250], [95, 250], [95, 298]]} dashed />
            <LinkLabel x={150} y={244}>OTLP metrics</LinkLabel>

            <Packet from={[190, 100]} to={[248, 100]} />
            <Packet from={[330, 230]} to={[330, 288]} delay={400} />
            <Packet from={[450, 230]} to={[450, 288]} delay={400} />
            <Packet from={[530, 100]} to={[598, 100]} delay={800} />
            <Packet from={[598, 150]} to={[532, 150]} delay={1200} back />
            <Packet from={[248, 150]} to={[192, 150]} delay={200} back />
          </Svg>
        </View>
      </ScrollView>
      <T muted style={styles.caption}>
        Your question goes to <B>score-agent</B>, which lets a <B>language model</B> decide what to do: when it needs data it
        calls a <B>tool</B> that reads the live leaderboards from <B>score-manager</B>, then it writes the answer.
      </T>
    </Card>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, justifyContent: 'center' },
  caption: { fontSize: 13, lineHeight: 19, textAlign: 'center' },
});
