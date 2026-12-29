import { type ComponentRef, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button, Card, ErrorText, Heading, monospace, T } from '@/components/ui';
import { colors, radius } from '@/core/theme';
import { CHAT_MESSAGE_MAX_LENGTH, chatErrorMessage, sendChatMessage } from './api';
import { type Block, parseMarkdown } from './markdown';
import { Robot } from './robot';

interface Message {
  role: 'user' | 'agent';
  text: string;
}

/** Chat with the leaderboard agent (POST /chat). */
export function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Sent back with each message so the agent remembers the conversation. */
  const conversationId = useRef<string | null>(null);
  const log = useRef<ComponentRef<typeof ScrollView>>(null);

  const send = async () => {
    const text = draft.trim();
    if (!text || sending) return;
    setMessages((m) => [...m, { role: 'user', text }]);
    setDraft('');
    setError(null);
    setSending(true);
    try {
      const answer = await sendChatMessage(text, conversationId.current);
      conversationId.current = answer.conversationId;
      setMessages((m) => [...m, { role: 'agent', text: answer.answer }]);
    } catch (err) {
      setError(chatErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  const reset = () => {
    conversationId.current = null;
    setMessages([]);
    setError(null);
  };

  return (
    <Card>
      <View style={styles.header}>
        <Heading level={3}>Ask the agent</Heading>
        {messages.length > 0 && (
          <Pressable accessibilityRole="button" disabled={sending} hitSlop={12} onPress={reset}>
            <T muted style={[styles.newChat, sending && styles.disabled]}>
              New chat
            </T>
          </Pressable>
        )}
      </View>

      <Robot thinking={sending} />

      <ScrollView
        ref={log}
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        accessibilityLiveRegion="polite"
        style={styles.log}
        contentContainerStyle={styles.logContent}
        // keep the latest message visible
        onContentSizeChange={() => log.current?.scrollToEnd({ animated: true })}
      >
        {messages.length === 0 && (
          <T muted style={styles.empty}>
            Ask something about the leaderboards, e.g. “Who is first in game 1?”
          </T>
        )}
        {messages.map((m, i) => (
          <View key={i} style={[styles.message, m.role === 'user' ? styles.user : styles.agent]}>
            {m.role === 'user' ? <T selectable>{m.text}</T> : parseMarkdown(m.text).map((block, j) => <MarkdownBlock key={j} block={block} />)}
          </View>
        ))}
        {sending && (
          <View style={[styles.message, styles.agent]}>
            <T muted>…</T>
          </View>
        )}
      </ScrollView>

      <ErrorText>{error}</ErrorText>

      <View style={styles.form}>
        <TextInput
          accessibilityLabel="Message"
          multiline
          maxLength={CHAT_MESSAGE_MAX_LENGTH}
          placeholder="Type a message"
          placeholderTextColor={colors.muted}
          value={draft}
          onChangeText={setDraft}
          style={styles.input}
        />
        <Button title={sending ? 'Sending…' : 'Send'} disabled={sending || !draft.trim()} onPress={send} />
      </View>
    </Card>
  );
}

function MarkdownBlock({ block }: { block: Block }) {
  const text = (
    <T selectable style={styles.shrink}>
      {block.spans.map((span, i) => (
        <Text key={i} style={span.style && styles[span.style]}>
          {span.text}
        </Text>
      ))}
    </T>
  );
  return block.type === 'paragraph' ? (
    text
  ) : (
    <View style={styles.item}>
      <T>{block.marker}</T>
      {text}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  newChat: { fontSize: 13, textDecorationLine: 'underline' },
  disabled: { opacity: 0.5 },
  log: { height: 280, borderWidth: 1, borderColor: '#f3f4f6', borderRadius: radius.sm },
  logContent: { flexGrow: 1, gap: 8, padding: 8 },
  empty: { marginVertical: 'auto', textAlign: 'center' },
  message: { maxWidth: '85%', gap: 6, paddingVertical: 8, paddingHorizontal: 12, borderRadius: radius.md },
  user: { alignSelf: 'flex-end', backgroundColor: colors.primarySoft },
  agent: { alignSelf: 'flex-start', backgroundColor: '#f3f4f6' },
  shrink: { flexShrink: 1 },
  item: { flexDirection: 'row', gap: 6 },
  bold: { fontWeight: '700' },
  italic: { fontStyle: 'italic' },
  code: { fontFamily: monospace, fontSize: 13, backgroundColor: colors.border },
  form: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 6,
    fontSize: 16,
    color: colors.text,
  },
});
