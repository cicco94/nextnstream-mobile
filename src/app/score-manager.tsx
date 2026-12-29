import { useEffect } from 'react';
import { Screen } from '@/components/screen';
import { Grid, Heading } from '@/components/ui';
import { warmUpBackend } from '@/score-manager/api';
import { Chat } from '@/score-manager/chat';
import { Leaderboard } from '@/score-manager/leaderboard';
import { SubmitScore } from '@/score-manager/submit-score';
import { Workflow } from '@/score-manager/workflow';

export default function ScoreManager() {
  useEffect(() => warmUpBackend(), []);
  return (
    <Screen>
      <Heading level={1}>🏆 Score Manager</Heading>
      <Grid min={320}>
        <Leaderboard />
        <SubmitScore />
      </Grid>
      <Chat />
      <Workflow />
    </Screen>
  );
}
