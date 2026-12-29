import { type ReactNode, useEffect } from 'react';
import { Platform } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { Circle, Ellipse, G, Path, Rect, Text } from 'react-native-svg';
import { colors, mix } from '@/core/theme';

/* The pieces shared by the diagrams of the home page. */

type Point = [x: number, y: number];

/** SVG texts don't inherit the page font in a browser; phones already use the system one */
const FONT = Platform.select({ web: 'system-ui, sans-serif' });

interface LabelProps {
  x: number;
  y: number;
  children: string;
  size?: number;
  bold?: boolean;
  color?: string;
  anchor?: 'start' | 'middle' | 'end';
  spacing?: number;
}

export function Label({ x, y, children, size = 14, bold, color = colors.text, anchor = 'middle', spacing }: LabelProps) {
  return (
    <Text x={x} y={y} fontFamily={FONT} fontSize={size} fontWeight={bold ? '700' : '400'} fill={color} textAnchor={anchor} letterSpacing={spacing}>
      {children}
    </Text>
  );
}

export const Title = (props: LabelProps) => <Label size={18} bold {...props} />;
export const Kicker = (props: LabelProps) => <Label size={12} bold spacing={3} {...props} />;
export const Note = (props: LabelProps) => <Label size={13} color={colors.muted} {...props} />;
export const LinkLabel = (props: LabelProps) => <Label size={12} color={colors.muted} {...props} />;

interface BoxProps {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  children: ReactNode;
}

export function Box({ x, y, width, height, color, children }: BoxProps) {
  return (
    <G>
      <Rect x={x} y={y} width={width} height={height} rx={16} fill={mix(color, 8)} stroke={color} strokeWidth={2} />
      {children}
    </G>
  );
}

/** A row inside a box. */
export function Feature({ x, y, width, height = 30, children, highlight }: Omit<BoxProps, 'color' | 'height' | 'children'> & { height?: number; children: string; highlight?: boolean }) {
  const c = colors.stream;
  return (
    <G>
      <Rect x={x} y={y} width={width} height={height} rx={8} fill={highlight ? mix(c, 15) : colors.surface} stroke={highlight ? c : mix(c, 40)} />
      <Label x={x + width / 2} y={y + height / 2 + 5} size={13} bold={highlight}>
        {children}
      </Label>
    </G>
  );
}

/** The classic database cylinder: cx/top are the centre of its upper ellipse. */
export function Cylinder({ cx, top, rx, ry, height, children }: { cx: number; top: number; rx: number; ry: number; height: number; children: ReactNode }) {
  const c = colors.data;
  return (
    <G>
      <Path
        d={`M${cx - rx} ${top} a${rx} ${ry} 0 0 1 ${rx * 2} 0 v${height} a${rx} ${ry} 0 0 1 ${-rx * 2} 0 z`}
        fill={mix(c, 8)}
        stroke={c}
        strokeWidth={2}
      />
      <Ellipse cx={cx} cy={top} rx={rx} ry={ry} fill={mix(c, 18)} stroke={c} strokeWidth={2} />
      {children}
    </G>
  );
}

/** A line through the points, with the head on the last one. */
export function Arrow({ points, dashed }: { points: Point[]; dashed?: boolean }) {
  const [tip, before] = [points[points.length - 1], points[points.length - 2]];
  const [dx, dy] = [Math.sign(tip[0] - before[0]), Math.sign(tip[1] - before[1])];
  const base: Point = [tip[0] - dx * 12, tip[1] - dy * 12];
  return (
    <G>
      <Path
        d={`M${[...points.slice(0, -1), base].map((p) => p.join(' ')).join(' L')}`}
        fill="none"
        stroke={colors.muted}
        strokeWidth={2}
        strokeDasharray={dashed ? '6 5' : undefined}
      />
      <Path d={`M${tip.join(' ')} L${base[0] - dy * 6} ${base[1] - dx * 6} L${base[0] + dy * 6} ${base[1] + dx * 6} z`} fill={colors.muted} />
    </G>
  );
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** A data packet moving on a straight arrow. Hidden when the user prefers reduced motion. */
export function Packet({ from, to, delay = 0, back }: { from: Point; to: Point; delay?: number; back?: boolean }) {
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;
    progress.set(0);
    progress.set(withDelay(delay, withRepeat(withTiming(1, { duration: 1600, easing: Easing.linear }), -1)));
    return () => cancelAnimation(progress);
  }, [delay, progress, reducedMotion]);

  const animatedProps = useAnimatedProps(() => ({
    cx: from[0] + (to[0] - from[0]) * progress.get(),
    cy: from[1] + (to[1] - from[1]) * progress.get(),
  }));

  return reducedMotion ? null : (
    <AnimatedCircle animatedProps={animatedProps} r={back ? 4 : 5} fill={back ? colors.stream : colors.primary} />
  );
}
