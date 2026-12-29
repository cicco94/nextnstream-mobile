import { createContext, type ReactNode, useContext, useState } from 'react';
import { FlatList, Modal, Pressable, type StyleProp, StyleSheet, Text, TextInput, type TextStyle, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { Heading, T } from '@/components/ui';
import { colors, radius } from '@/core/theme';
import type { Paese, Simbolo } from './cv';
import { EMOJI } from './emoji';
import { flagSvg, NOMI_PAESI } from './flags';

/** True while the CV is in edit mode */
export const EditMode = createContext(false);

interface EditableProps {
  value: string;
  onChange: (value: string) => void;
  style?: StyleProp<TextStyle>;
  /** What a tap does outside edit mode */
  onPress?: () => void;
}

/** A text of the CV: plain in the page, a text field in edit mode. */
export function Editable({ value, onChange, style, onPress }: EditableProps) {
  const editing = useContext(EditMode);
  return editing ? (
    <TextInput multiline scrollEnabled={false} value={value} onChangeText={onChange} style={[fieldStyle(style), styles.input]} />
  ) : (
    <Text selectable={!onPress} accessibilityRole={onPress ? 'link' : undefined} onPress={onPress} style={[styles.text, style]}>
      {value}
    </Text>
  );
}

/**
 * The style of the text, for its field. On Android a lineHeight clips or collapses a field that grows while typing
 * (even when it is undefined, so it must not be there at all), and textTransform changes the text that is saved.
 */
function fieldStyle(style: StyleProp<TextStyle>): TextStyle {
  const flat: Record<string, unknown> = { ...StyleSheet.flatten([styles.text, style]) };
  delete flat.lineHeight;
  delete flat.textTransform;
  return flat;
}

export function EditOnly({ children }: { children: ReactNode }) {
  return useContext(EditMode) ? children : null;
}

export function AddButton({ title, onPress, centered }: { title: string; onPress: () => void; centered?: boolean }) {
  return (
    <EditOnly>
      <Pressable accessibilityRole="button" hitSlop={6} onPress={onPress} style={[styles.add, centered && styles.centered]}>
        <Text style={styles.addText}>{title}</Text>
      </Pressable>
    </EditOnly>
  );
}

export function RemoveButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <EditOnly>
      <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${label}`} hitSlop={8} onPress={onPress} style={styles.remove}>
        <Text style={styles.removeText}>×</Text>
      </Pressable>
    </EditOnly>
  );
}

interface RowControlsProps {
  name: string;
  first: boolean;
  last: boolean;
  onMove: (delta: -1 | 1) => void;
  onRemove: () => void;
}

/** Arrows and × of a row */
export function RowControls({ name, first, last, onMove, onRemove }: RowControlsProps) {
  return (
    <EditOnly>
      <View style={styles.controls}>
        <Arrow label={`Move ${name} up`} disabled={first} onPress={() => onMove(-1)}>↑</Arrow>
        <Arrow label={`Move ${name} down`} disabled={last} onPress={() => onMove(1)}>↓</Arrow>
        <RemoveButton label={name} onPress={onRemove} />
      </View>
    </EditOnly>
  );
}

function Arrow({ label, disabled, onPress, children }: { label: string; disabled: boolean; onPress: () => void; children: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} hitSlop={4} onPress={onPress} style={[styles.arrow, disabled && styles.disabled]}>
      <Text>{children}</Text>
    </Pressable>
  );
}

export function Flag({ paese }: { paese: Paese }) {
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={NOMI_PAESI[paese]} style={styles.flag}>
      <SvgXml xml={flagSvg(paese, 21, 14)} width={21} height={14} />
    </View>
  );
}

const PAESI = (Object.keys(NOMI_PAESI) as Paese[]).sort((a, b) => NOMI_PAESI[a].localeCompare(NOMI_PAESI[b], 'en'));

/** A list of flags: in edit mode a tap on one removes it, "+ flag" adds another. */
export function Flags({ paesi, onChange }: { paesi: Paese[]; onChange: (paesi: Paese[]) => void }) {
  return (
    <>
      {paesi.map((paese, i) => (
        <View key={i} style={styles.inline}>
          <Flag paese={paese} />
          <RemoveButton label={`flag ${NOMI_PAESI[paese]}`} onPress={() => onChange(paesi.filter((_, j) => j !== i))} />
        </View>
      ))}
      <FlagPicker title="+ flag" onPick={(paese) => onChange([...paesi, paese])} />
    </>
  );
}

export function FlagPicker({ title, onPick }: { title: string; onPick: (paese: Paese) => void }) {
  return (
    <Picker
      title={title}
      heading="Choose a flag"
      options={PAESI}
      keyOf={(p) => p}
      onPick={onPick}
      render={(p) => (
        <>
          <Flag paese={p} />
          <T>{NOMI_PAESI[p]}</T>
        </>
      )}
    />
  );
}

/** The emoji of a row, with the button to change it in edit mode. */
export function Symbol({ simbolo, onChange }: { simbolo: Simbolo; onChange: (simbolo: Simbolo) => void }) {
  return (
    <>
      <Text accessibilityLabel={simbolo.significato}>{simbolo.emoji}</Text>
      <Picker
        title="icon"
        heading="Choose an icon"
        options={EMOJI}
        keyOf={(e) => e.emoji}
        onPick={onChange}
        render={(e) => (
          <T>
            {e.emoji} {e.significato}
          </T>
        )}
      />
    </>
  );
}

interface PickerProps<O> {
  title: string;
  heading: string;
  options: O[];
  keyOf: (option: O) => string;
  render: (option: O) => ReactNode;
  onPick: (option: O) => void;
}

function Picker<O>({ title, heading, options, keyOf, render, onPick }: PickerProps<O>) {
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const close = () => setOpen(false);
  return (
    <>
      <AddButton title={title} onPress={() => setOpen(true)} />
      <Modal visible={open} transparent animationType="slide" onRequestClose={close}>
        <Pressable accessibilityLabel="Close" style={styles.backdrop} onPress={close} />
        <View style={[styles.sheet, { paddingBottom: insets.bottom }]}>
          <Heading level={3} style={styles.sheetTitle}>
            {heading}
          </Heading>
          <FlatList
            data={options}
            keyExtractor={keyOf}
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                style={styles.option}
                onPress={() => {
                  close();
                  onPick(item);
                }}
              >
                {render(item)}
              </Pressable>
            )}
          />
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 14, lineHeight: 21, color: '#1e293b' },
  // no flexShrink here: in a column it would shrink the height
  input: { maxWidth: '100%', minWidth: 60, paddingVertical: 4, paddingHorizontal: 6, borderWidth: 1, borderStyle: 'dashed', borderColor: '#7dd3fc', borderRadius: 4, backgroundColor: '#f0f9ff' },
  add: { alignSelf: 'flex-start', paddingVertical: 4, paddingHorizontal: 10, borderWidth: 1, borderStyle: 'dashed', borderColor: '#0ea5e9', borderRadius: radius.pill, backgroundColor: '#f0f9ff' },
  centered: { alignSelf: 'center' },
  addText: { fontSize: 12, color: '#0369a1' },
  remove: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: '#fee2e2' },
  removeText: { fontSize: 15, lineHeight: 18, color: colors.danger },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  arrow: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 6, backgroundColor: '#fff' },
  disabled: { opacity: 0.35 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  flag: { borderRadius: 2, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(0,0,0,.2)' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { maxHeight: '65%', borderTopLeftRadius: 16, borderTopRightRadius: 16, backgroundColor: colors.surface },
  sheetTitle: { padding: 16 },
  option: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16 },
});
