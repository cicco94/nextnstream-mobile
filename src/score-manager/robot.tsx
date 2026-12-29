import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

const WIDTH = 120;
/** The drawing is 250×300 units */
const SCALE = WIDTH / 250;
const FLOAT_MS = 3200;

const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** 0 → 1 forever: every movement is computed from it. It stays at 0 when `active` is false. */
function useLoop(duration: number, active: boolean): SharedValue<number> {
  const value = useSharedValue(0);
  useEffect(() => {
    if (!active) return;
    value.set(0);
    value.set(withRepeat(withTiming(1, { duration, easing: Easing.linear }), -1));
    return () => {
      cancelAnimation(value);
      value.set(0);
    };
  }, [active, duration, value]);
  return value;
}

/** 0 at the ends of the loop, 1 in the middle, smooth. */
function wave(t: number): number {
  'worklet';
  return (1 - Math.cos(2 * Math.PI * t)) / 2;
}

/** Floating robot mascot of the chat. While `thinking` the dots in its speech bubble bounce. */
export function Robot({ thinking }: { thinking: boolean }) {
  const moving = !useReducedMotion();
  const float = useLoop(FLOAT_MS, moving);
  const blink = useLoop(4500, moving);
  const bounce = useLoop(900, moving && thinking);

  const body = useAnimatedStyle(() => ({ transform: [{ translateY: -12 * SCALE * wave(float.get()) }] }));
  const bubble = useAnimatedStyle(() => ({ transform: [{ translateY: -12 * SCALE * wave((float.get() + 0.3) % 1) }] }));
  const shadow = useAnimatedProps(() => ({ rx: 42 - 10 * wave(float.get()), opacity: 0.25 - 0.1 * wave(float.get()) }));
  const eyes = useAnimatedProps(() => ({ ry: blink.get() > 0.92 ? 8 * (0.1 + 0.9 * Math.abs(blink.get() - 0.96) * 25) : 8 }));

  return (
    <View style={styles.robot} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Layer>
        <AnimatedEllipse animatedProps={shadow} cx={160} cy={288} ry={6} fill="#7c5cd6" />
      </Layer>

      <Animated.View style={[StyleSheet.absoluteFill, bubble]}>
        <Layer>
          <Defs>{shellGradient('bubble')}</Defs>
          <G transform="translate(6 34) rotate(-14)">
            <Path
              d="M12 0h56a12 12 0 0 1 12 12v30a12 12 0 0 1-12 12H58l2 10-14-10H12A12 12 0 0 1 0 42V12A12 12 0 0 1 12 0z"
              fill="url(#bubble)"
            />
            {[0, 1, 2].map((i) => (
              <Dot key={i} index={i} bounce={bounce} />
            ))}
          </G>
        </Layer>
      </Animated.View>

      <Animated.View style={[StyleSheet.absoluteFill, body]}>
        <Layer>
          <Defs>
            {shellGradient('shell')}
            <RadialGradient id="visor" cx="0.4" cy="0.35" r="0.8">
              <Stop offset="0" stopColor="#3d2a78" />
              <Stop offset="1" stopColor="#140d2b" />
            </RadialGradient>
          </Defs>
          <G transform="translate(60 20)">
            <Rect x={52} y={158} width={10} height={8} rx={2} fill="#4b4566" />
            <Ellipse cx={46} cy={186} rx={9} ry={27} fill="url(#shell)" />
            <Rect x={138} y={158} width={10} height={8} rx={2} fill="#4b4566" />
            <Ellipse cx={154} cy={186} rx={9} ry={27} fill="url(#shell)" />
            <Path d="M62 152C62 140 138 140 138 152C138 190 120 232 100 236C80 232 62 190 62 152Z" fill="url(#shell)" />
            <Rect x={80} y={134} width={40} height={9} rx={4} fill="#6b6385" />
            <Ellipse cx={100} cy={80} rx={62} ry={57} fill="url(#shell)" />
            <Ellipse cx={100} cy={85} rx={48} ry={40} fill="url(#visor)" />
            <AnimatedEllipse animatedProps={eyes} cx={80} cy={80} rx={8} fill="#f1e6ff" />
            <AnimatedEllipse animatedProps={eyes} cx={120} cy={80} rx={8} fill="#f1e6ff" />
            <Path d="M93 96h14a7 7 0 0 1-14 0z" fill="#f1e6ff" />
          </G>
        </Layer>
      </Animated.View>
    </View>
  );
}

function Layer({ children }: { children: React.ReactNode }) {
  return (
    <Svg width={WIDTH} height={300 * SCALE} viewBox="0 0 250 300" style={StyleSheet.absoluteFill}>
      {children}
    </Svg>
  );
}

function Dot({ index, bounce }: { index: number; bounce: SharedValue<number> }) {
  const animatedProps = useAnimatedProps(() => ({ cy: 27 - 6 * wave(Math.max(0, bounce.get() - index * 0.15) % 1) }));
  return <AnimatedCircle animatedProps={animatedProps} cx={22 + index * 18} r={6} fill="#1c1338" />;
}

function shellGradient(id: string) {
  return (
    <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <Stop offset="0" stopColor="#ffffff" />
      <Stop offset="1" stopColor="#ddd2f5" />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  robot: { width: WIDTH, height: 300 * SCALE, alignSelf: 'center' },
});
