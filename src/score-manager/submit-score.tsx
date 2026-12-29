import { useState } from 'react';
import { Keyboard, Platform, View } from 'react-native';
import { Button, Card, ErrorText, Field, Heading, monospace, T } from '@/components/ui';
import { colors } from '@/core/theme';
import { parseInteger, scoreErrorMessage, submitScore } from './api';
import { formStyles, GAME_ID_ERROR, REQUIRED_ERROR } from './form';

export function SubmitScore() {
  const [gameId, setGameId] = useState('1');
  const [username, setUsername] = useState('username');
  const [score, setScore] = useState('0');
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const game = parseInteger(gameId, 1);
  const points = parseInteger(score);
  const player = username.trim();

  const submit = async () => {
    setChecked(true);
    if (game === null || points === null || !player || saving) return;
    Keyboard.dismiss();
    setSaving(true);
    setSavedId(null);
    setError(null);
    try {
      setSavedId(await submitScore({ gameId: game, username: player, score: points }));
      setScore('');
      setChecked(false);
    } catch (err) {
      setError(scoreErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <Heading level={3}>Submit a score</Heading>
      <View style={formStyles.row}>
        <Field label="Game ID" value={gameId} onChangeText={setGameId} keyboardType="number-pad" error={checked && game === null ? GAME_ID_ERROR : null} />
        <Field label="Username" value={username} onChangeText={setUsername} error={checked && !player ? REQUIRED_ERROR : null} />
        <Field
          label="Score"
          value={score}
          onChangeText={setScore}
          // iOS "numeric" has no minus sign
          keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'numeric'}
          error={checked && points === null ? 'A whole number' : null}
        />
      </View>
      <Button title={saving ? 'Saving…' : 'Submit'} disabled={saving} onPress={submit} />
      {savedId !== null && (
        <T style={{ color: colors.success }}>
          ✅ Score saved (id <T style={{ fontFamily: monospace, fontSize: 13, color: colors.success }}>{savedId}</T>).
        </T>
      )}
      <ErrorText>{error}</ErrorText>
    </Card>
  );
}
