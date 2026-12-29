import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Card, Heading, monospace, T } from '@/components/ui';
import { colors, radius } from '@/core/theme';
import workflow from './daily-scores-workflow.json';

/** Public copy of the n8n export: no recipient address, credential or instance ids. */
const JSON_TEXT = JSON.stringify(workflow, null, 2);

/** The n8n workflow behind the daily scores email: what it does, its diagram and its JSON. */
export function Workflow() {
  const [open, setOpen] = useState(false);
  return (
    <Card>
      <Heading level={3}>Daily scores email</Heading>
      <T>
        An n8n workflow that emails the top 10 scores of each game every day at 09:00. It reads the scores of games 1 to 10 from
        the Score Manager API, builds a leaderboard for each one and sends them all in a single email.
      </T>
      <Image
        source={require('@assets/images/score-report-n8n.png')}
        resizeMode="contain"
        style={styles.image}
        accessibilityLabel="n8n workflow: Every Day at 09:00, Game IDs, One Item per Game, Get Top Scores, Format Leaderboard, Combine All Games, Send Scores Email"
      />
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen(!open)} style={styles.summary}>
        <T style={styles.summaryText}>{open ? '▾' : '▸'} Workflow JSON</T>
      </Pressable>
      {open && (
        <ScrollView nestedScrollEnabled style={styles.json}>
          <ScrollView horizontal nestedScrollEnabled contentContainerStyle={styles.jsonContent}>
            <T selectable style={styles.code}>
              {JSON_TEXT}
            </T>
          </ScrollView>
        </ScrollView>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', maxWidth: 731, height: undefined, aspectRatio: 731 / 715, alignSelf: 'center' },
  summary: { minHeight: 44, justifyContent: 'center' },
  summaryText: { fontWeight: '600' },
  json: { maxHeight: 360, borderRadius: radius.sm, backgroundColor: colors.bg },
  jsonContent: { padding: 12 },
  code: { fontFamily: monospace, fontSize: 12, lineHeight: 17 },
});
