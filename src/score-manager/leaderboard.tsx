import { useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
import { Button, Card, ErrorText, Field, Heading, T } from '@/components/ui';
import { colors } from '@/core/theme';
import { getLeaderboard, parseInteger, type Score, scoreErrorMessage } from './api';
import { formStyles, GAME_ID_ERROR, REQUIRED_ERROR } from './form';

export function Leaderboard() {
  const [gameId, setGameId] = useState('1');
  const [username, setUsername] = useState('username');
  const [checked, setChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** The last result, with the username it was searched for: its row is highlighted */
  const [result, setResult] = useState<{ scores: Score[]; player: string } | null>(null);

  const game = parseInteger(gameId, 1);
  const player = username.trim();

  const search = async () => {
    setChecked(true);
    if (game === null || !player || loading) return;
    Keyboard.dismiss();
    setLoading(true);
    setError(null);
    try {
      setResult({ scores: await getLeaderboard(game, player), player });
    } catch (err) {
      setError(scoreErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <Heading level={3}>Leaderboard</Heading>
      <View style={formStyles.row}>
        <Field label="Game ID" value={gameId} onChangeText={setGameId} keyboardType="number-pad" error={checked && game === null ? GAME_ID_ERROR : null} />
        <Field label="Username" value={username} onChangeText={setUsername} placeholder="cicco94" returnKeyType="search" onSubmitEditing={search} error={checked && !player ? REQUIRED_ERROR : null} />
      </View>
      <Button title={loading ? 'Loading…' : 'Show'} disabled={loading} onPress={search} />
      <ErrorText>{error}</ErrorText>

      {result?.scores.length === 0 && <T muted>No scores for this game yet.</T>}
      {!!result?.scores.length && (
        <View>
          <Row cells={['#', 'Player', 'Score']} header />
          {result.scores.map((s, i) => (
            // the 11th entry is the player's best when it is outside the top 10
            <Row key={i} cells={[i < 10 ? `${i + 1}` : '…', s.username, `${s.score}`]} highlight={s.username === result.player} />
          ))}
        </View>
      )}
    </Card>
  );
}

function Row({ cells: [rank, player, score], header, highlight }: { cells: [string, string, string]; header?: boolean; highlight?: boolean }) {
  const text = [header && styles.headerText, highlight && styles.highlightText];
  return (
    <View accessible style={[styles.row, highlight && styles.highlight]}>
      <T style={[styles.rank, text]}>{rank}</T>
      <T style={[styles.player, text]}>{player}</T>
      <T style={[styles.score, text]}>{score}</T>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, paddingVertical: 8, paddingHorizontal: 6, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  highlight: { backgroundColor: colors.primarySoft },
  rank: { width: 28 },
  player: { flex: 1 },
  score: { textAlign: 'right', fontVariant: ['tabular-nums'] },
  headerText: { fontSize: 12, textTransform: 'uppercase', color: colors.muted },
  highlightText: { fontWeight: '600' },
});
