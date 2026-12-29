import { createContext, type ReactNode, use, useEffect, useState } from 'react';
import { Platform, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Ellipse, G, Path, Rect, Text } from 'react-native-svg';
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

/** Pixels per viewBox unit. */
const Scale = createContext(0);

interface DiagramProps {
  /** Size of the viewBox */
  width: number;
  height: number;
  /** Read by screen readers in place of the drawing */
  description: string;
  /** Must give the diagram the same aspect ratio as the viewBox */
  style: StyleProp<ViewStyle>;
  /** The moving `Packet`s */
  packets: ReactNode;
  /** The drawing: it must not change over time */
  children: ReactNode;
}

/**
 * A static SVG with the packets moving on a layer above it.
 * Never animate something inside the Svg: any change makes react-native-svg redraw the whole drawing, at every frame.
 */
export function Diagram({ width, height, description, style, packets, children }: DiagramProps) {
  const [scale, setScale] = useState(0);
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={description}
      onLayout={(e) => setScale(e.nativeEvent.layout.width / width)}
      style={style}
    >
      <Svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`}>
        {children}
      </Svg>
      <View style={styles.packets}>{scale > 0 && <Scale value={scale}>{packets}</Scale>}</View>
    </View>
  );
}

/** A data packet moving on a straight arrow. Hidden when the user prefers reduced motion. */
export function Packet({ from, to, delay = 0, back }: { from: Point; to: Point; delay?: number; back?: boolean }) {
  const reducedMotion = useReducedMotion();
  const scale = use(Scale);
  const progress = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;
    progress.set(0);
    progress.set(withDelay(delay, withRepeat(withTiming(1, { duration: 1600, easing: Easing.linear }), -1)));
    return () => cancelAnimation(progress);
  }, [delay, progress, reducedMotion]);

  const [dx, dy] = [(to[0] - from[0]) * scale, (to[1] - from[1]) * scale];
  // only transform: it moves the view without a new layout or a redraw
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: dx * progress.get() }, { translateY: dy * progress.get() }],
  }));

  if (reducedMotion) return null;
  const r = (back ? 4 : 5) * scale;
  return (
    <Animated.View
      style={[
        styles.packet,
        {
          left: from[0] * scale - r,
          top: from[1] * scale - r,
          width: r * 2,
          height: r * 2,
          borderRadius: r,
          backgroundColor: back ? colors.stream : colors.primary,
        },
        animatedStyle,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  packets: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, pointerEvents: 'none' },
  packet: { position: 'absolute' },
});
