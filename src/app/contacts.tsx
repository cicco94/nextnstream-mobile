import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components/screen';
import { Button, Card, Eyebrow, Grid, Heading, monospace, T } from '@/components/ui';
import { COFFEE, CONTACTS, formatIban } from '@/contacts/contacts';
import { openLink } from '@/core/links';
import { colors, radius } from '@/core/theme';

export default function Contacts() {
  /** Label of what was just copied, to show "Copied!" for a moment */
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(null), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async (label: string, text: string) => {
    if (await Clipboard.setStringAsync(text)) setCopied(label);
  };

  return (
    <Screen>
      <Heading level={1}>✉️ Contacts</Heading>
      <T muted>Let&apos;s talk: about NextNStream, the technology behind it, or a job opportunity.</T>

      <Grid>
        {CONTACTS.map((contact) => (
          <Card key={contact.label} style={styles.contact}>
            <Text style={styles.icon}>{contact.icon}</Text>
            <Pressable accessibilityRole="link" onPress={() => openLink(contact.href)} style={styles.flex}>
              <Eyebrow>{contact.label}</Eyebrow>
              <T style={styles.value}>{contact.value}</T>
            </Pressable>
            <Button
              variant="ghost"
              title={copied === contact.label ? 'Copied!' : 'Copy'}
              accessibilityLabel={`Copy ${contact.label}`}
              onPress={() => copy(contact.label, contact.copy)}
            />
          </Card>
        ))}
      </Grid>

      <Coffee copied={copied === 'IBAN'} onCopyIban={() => copy('IBAN', COFFEE.bankTransfer.iban)} />
    </Screen>
  );
}

/** Payments happen entirely on PayPal, Revolut or in the bank's app: here there are only links and the IBAN. */
function Coffee({ copied, onCopyIban }: { copied: boolean; onCopyIban: () => void }) {
  const { amount, paypal, revolut, bankTransfer } = COFFEE;
  return (
    <View style={styles.coffee}>
      <Heading style={{ color: BROWN }}>☕ Buy me a coffee</Heading>
      <T>
        Enjoyed NextNStream? Buy me a coffee ☕ with PayPal, Revolut or a bank transfer: {amount} is plenty, and it helps keep the
        platform growing.
      </T>
      <Grid min={240} style={styles.options}>
        <Card style={styles.option}>
          <Eyebrow style={{ color: BROWN }}>PayPal</Eyebrow>
          <Button title={`Send ${amount} with PayPal →`} onPress={() => openLink(paypal.url)} style={[styles.pay, { backgroundColor: '#0070ba' }]} />
          <T muted style={styles.small}>{paypal.display}</T>
        </Card>
        <Card style={styles.option}>
          <Eyebrow style={{ color: BROWN }}>Revolut</Eyebrow>
          <Button title="Pay with Revolut →" onPress={() => openLink(revolut.url)} style={[styles.pay, { backgroundColor: '#191c1f' }]} />
          <T muted style={styles.small}>
            {revolut.display} · suggested {amount}, opens the Revolut app or pay by card
          </T>
        </Card>
        <Card style={styles.option}>
          <Eyebrow style={{ color: BROWN }}>Bank transfer (IBAN)</Eyebrow>
          <Detail label="Account holder" value={bankTransfer.holder} />
          <Detail label="IBAN" value={formatIban(bankTransfer.iban)} mono />
          <Detail label="Reference" value={bankTransfer.reference} />
          <Button variant="ghost" title={copied ? 'Copied!' : 'Copy IBAN'} onPress={onCopyIban} style={styles.copyIban} />
          <T muted style={styles.small}>
            Any SEPA bank transfer from your banking app works ({bankTransfer.bank} account).
          </T>
        </Card>
      </Grid>
    </View>
  );
}

function Detail({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <View>
      <T muted style={styles.small}>{label}</T>
      <T selectable style={[styles.detail, mono && { fontFamily: monospace }]}>{value}</T>
    </View>
  );
}

const BROWN = '#9a3412';

const styles = StyleSheet.create({
  flex: { flex: 1 },
  contact: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { fontSize: 28 },
  value: { fontWeight: '600', color: colors.primary },
  coffee: { gap: 10, padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#fed7aa', backgroundColor: '#fff7ed' },
  options: { gap: 14 },
  option: { gap: 8, borderColor: '#fed7aa' },
  pay: { borderRadius: radius.pill },
  small: { fontSize: 13, lineHeight: 18 },
  detail: { fontSize: 14, fontWeight: '600' },
  copyIban: { alignSelf: 'flex-start' },
});
