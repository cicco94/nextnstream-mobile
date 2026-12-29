import { Link } from 'expo-router';
import { Screen } from '@/components/screen';
import { Heading, T } from '@/components/ui';
import { colors } from '@/core/theme';

export default function NotFound() {
  return (
    <Screen>
      <Heading level={1}>Page not found</Heading>
      <T>
        There is nothing at this address.{' '}
        <Link href="/" style={{ color: colors.primary }}>
          Go to the home page
        </Link>
        .
      </T>
    </Screen>
  );
}
