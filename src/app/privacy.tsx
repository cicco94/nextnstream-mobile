import { Link } from 'expo-router';
import { Text } from 'react-native';
import { Screen } from '@/components/screen';
import { Heading, T } from '@/components/ui';
import { openLink } from '@/core/links';
import { colors } from '@/core/theme';

const link = { color: colors.primary };

/** Privacy policy of the app. Unlike the website, the app shows no ads and sets no cookies. Not legal advice. */
export default function Privacy() {
  return (
    <Screen>
      <Heading level={1}>Privacy policy</Heading>
      <T muted>Last updated: December 29, 2026</T>

      <Heading level={3}>Who is responsible</Heading>
      <T>
        NextNStream is a personal project by Andrea Ciccotta. For any question about your data, write to{' '}
        <Text accessibilityRole="link" style={link} onPress={() => openLink('mailto:ciccottandrea@gmail.com')}>
          ciccottandrea@gmail.com
        </Text>{' '}
        or see{' '}
        <Link href="/contacts" style={link}>
          Contacts
        </Link>
        .
      </T>

      <Heading level={3}>Advertising and tracking</Heading>
      <T>This app shows no ads and contains no tracking. Web pages opened from the app follow their own policies.</T>

      <Heading level={3}>Data you send</Heading>
      <T>
        Score Manager stores the scores you submit (game ID, username and score) to build the leaderboards. Do not use
        your real name as a username if you don&apos;t want it to be public.
      </T>
      <T>
        The messages you write in the chat are stored with a conversation id, so the agent remembers the conversation,
        and are processed by an AI model through the Anthropic API. Do not write personal data in the chat.
      </T>

      <Heading level={3}>Data that stays on your device</Heading>
      <T>What you change in the CV, including the photo you choose, is never sent to NextNStream.</T>

      <Heading level={3}>Hosting and logs</Heading>
      <T>
        The services run on Google Cloud (Firebase Hosting and Cloud Run), which keep technical logs (such as IP address
        and time of the request) for security and to keep the service running.
      </T>

      <Heading level={3}>Payments</Heading>
      <T>
        &quot;Buy me a coffee&quot; payments happen entirely on PayPal, Revolut or through your bank: NextNStream never
        sees or stores your payment details.
      </T>
    </Screen>
  );
}
