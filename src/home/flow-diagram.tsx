import { StyleSheet, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { B, Card, T } from '@/components/ui';
import { colors, mix } from '@/core/theme';
import { Arrow, Box, Cylinder, Feature, Kicker, LinkLabel, Note, Packet, Title } from './diagram';

const DESCRIPTION =
  'The frontend sends data to the cloud backend, which validates it, records logs and metrics, and writes it to the database. Live results go back to the frontend.';

/** How data moves in NextNStream: frontend (Next) → cloud backend (Stream) → database. */
export function FlowDiagram() {
  return (
    <Card>
      <View accessible accessibilityRole="image" accessibilityLabel={DESCRIPTION} style={styles.diagram}>
        <Svg width="100%" height="100%" viewBox="0 0 360 640">
          <Box x={20} y={10} width={320} height={130} color={colors.primary}>
            <Kicker x={180} y={40} color={colors.primary}>NEXT</Kicker>
            <Title x={180} y={66}>Frontend</Title>
            <Rect x={105} y={80} width={150} height={26} rx={5} fill={colors.surface} stroke={colors.border} strokeWidth={1.5} />
            <Rect x={117} y={89} width={100} height={8} rx={4} fill={mix(colors.primary, 25)} />
            <Note x={180} y={126}>✨ made with Generative AI</Note>
          </Box>

          <Box x={20} y={200} width={320} height={236} color={colors.stream}>
            <Kicker x={180} y={230} color={colors.stream}>STREAM</Kicker>
            <Title x={180} y={258}>☁️ Cloud · Backend</Title>
            <Feature x={45} y={274} width={270}>REST API · validation</Feature>
            <Feature x={45} y={312} width={270}>Rate limiting · security</Feature>
            <Feature x={45} y={350} width={270} highlight>📈 Logs & metrics</Feature>
            <Feature x={45} y={388} width={270}>Autoscaling containers</Feature>
          </Box>

          <Cylinder cx={180} top={512} rx={110} ry={20} height={96}>
            <Title x={180} y={560}>Database</Title>
            <Note x={180} y={583}>scalable storage</Note>
            <Note x={180} y={601}>every event kept</Note>
          </Cylinder>

          <Arrow points={[[130, 141], [130, 198]]} />
          <Arrow points={[[230, 199], [230, 142]]} dashed />
          <LinkLabel x={118} y={174} anchor="end">send</LinkLabel>
          <LinkLabel x={242} y={174} anchor="start">live results</LinkLabel>
          <Arrow points={[[130, 437], [130, 492]]} />
          <Arrow points={[[230, 491], [230, 438]]} dashed />
          <LinkLabel x={118} y={467} anchor="end">write</LinkLabel>
          <LinkLabel x={242} y={467} anchor="start">read</LinkLabel>

          <Packet from={[130, 140]} to={[130, 198]} />
          <Packet from={[130, 436]} to={[130, 490]} delay={800} />
          <Packet from={[230, 490]} to={[230, 438]} delay={400} back />
          <Packet from={[230, 198]} to={[230, 142]} delay={1200} back />
        </Svg>
      </View>
      <T muted style={styles.caption}>
        The <B>frontend</B> sends data to the <B>cloud backend</B>, which validates it and records <B>logs and metrics</B>, then
        writes it to the <B>database</B>. Results come back live.
      </T>
    </Card>
  );
}

const styles = StyleSheet.create({
  diagram: { width: '100%', maxWidth: 400, aspectRatio: 360 / 640, alignSelf: 'center' },
  caption: { fontSize: 13, lineHeight: 19, textAlign: 'center' },
});
