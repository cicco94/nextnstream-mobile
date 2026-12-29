import * as ImagePicker from 'expo-image-picker';
import { type ReactNode, useState } from 'react';
import { Alert, Image, StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components/screen';
import { Button, Card, ErrorText, T } from '@/components/ui';
import { openLink } from '@/core/links';
import { radius } from '@/core/theme';
import { aggiungi, citazioneOriginale, creaDoc, type CvDoc, type Esperienza, modificaDoc, nuovoTesto, type Sezione, sposta } from '@/cv/cv-doc';
import { esportaPdf } from '@/cv/cv-pdf';
import { AddButton, Editable, EditMode, Flag, FlagPicker, Flags, RemoveButton, RowControls, Symbol } from '@/cv/editing';

const BLU = '#0f1f3d';
const AZZURRO = '#0ea5e9';
const GRIGIO = '#64748b';
const BORDO = '#e2e8f0';

type Modifica = (cambia: (doc: CvDoc) => void) => void;

/** The CV: its content comes from src/cv/cv.ts; in edit mode it can be changed before exporting the PDF. */
export default function Cv() {
  const [doc, setDoc] = useState(creaDoc);
  /** The photo chosen by the user, as a data: URL. null = the original one */
  const [foto, setFoto] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [modificato, setModificato] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const modifica: Modifica = (cambia) => {
    setDoc((d) => modificaDoc(d, cambia));
    setModificato(true);
  };

  const ripristina = () =>
    Alert.alert('Reset changes?', 'The original CV comes back and your changes are lost.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: () => {
          setDoc(creaDoc());
          setFoto(null);
          setModificato(false);
        },
      },
    ]);

  const cambiaFoto = async () => {
    const scelta = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7, base64: true });
    const immagine = scelta.assets?.[0];
    if (!immagine?.base64) return;
    setFoto(`data:image/jpeg;base64,${immagine.base64}`);
    setModificato(true);
  };

  const esporta = async () => {
    setExporting(true);
    setError(null);
    try {
      await esportaPdf(doc, foto);
    } catch (err) {
      console.error('PDF export failed', err);
      setError('The PDF could not be created. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  /** Move and remove, for a row of a section */
  const controlli = (sezione: Sezione, i: number, name: string) => (
    <RowControls
      name={name}
      first={i === 0}
      last={i === doc[sezione].length - 1}
      onMove={(delta) => modifica((d) => sposta(d[sezione], i, delta))}
      onRemove={() => modifica((d) => d[sezione].splice(i, 1))}
    />
  );

  return (
    <EditMode.Provider value={editing}>
      <Screen>
        <View style={styles.actions}>
          <Button variant="secondary" title={editing ? '✓ Done' : '✏️ Edit'} onPress={() => setEditing(!editing)} style={styles.action} />
          {modificato && <Button variant="secondary" title="↺ Reset" onPress={ripristina} style={styles.action} />}
          <Button title={exporting ? 'Creating…' : '⬇ PDF'} accessibilityLabel="Download PDF" disabled={exporting} onPress={esporta} style={styles.action} />
        </View>
        <ErrorText>{error}</ErrorText>
        {editing && (
          <T muted style={styles.small}>
            Tap any text to change it, then export the PDF. Changes are not saved: closing the app brings back the original CV.
          </T>
        )}

        <Card style={styles.header}>
          <Image source={foto ? { uri: foto } : require('@assets/images/photo.jpg')} accessibilityLabel={doc.nome} style={styles.photo} />
          <AddButton centered title="📷 Change photo" onPress={cambiaFoto} />
          <Editable value={doc.nome} onChange={(v) => modifica((d) => (d.nome = v))} style={styles.name} />
          {doc.titolo.map((t, i) => (
            <Editable key={t.id} value={t.testo} onChange={(v) => modifica((d) => (d.titolo[i].testo = v))} style={styles.role} />
          ))}
          <View style={styles.wrap}>
            <Flags paesi={doc.luogo.paesi} onChange={(p) => modifica((d) => (d.luogo.paesi = p))} />
            <Editable value={doc.luogo.testo} onChange={(v) => modifica((d) => (d.luogo.testo = v))} style={styles.meta} />
          </View>
          {doc.contatti.map((c, i) => (
            <View key={c.id} style={styles.wrap}>
              <Editable value={c.etichetta} onChange={(v) => modifica((d) => (d.contatti[i].etichetta = v))} style={styles.meta} />
              <Text style={[styles.meta, styles.colon]}>:</Text>
              <Editable
                value={c.valore}
                onChange={(v) => modifica((d) => (d.contatti[i].valore = v))}
                onPress={c.href ? () => openLink(c.href!) : undefined}
                style={[styles.meta, !!c.href && styles.link]}
              />
              <RemoveButton label={c.etichetta} onPress={() => modifica((d) => d.contatti.splice(i, 1))} />
            </View>
          ))}
          <AddButton centered title="+ Add contact" onPress={() => modifica((d) => aggiungi(d, 'contatti'))} />
          <View style={styles.banner}>
            <Editable value={doc.banner.titolo} onChange={(v) => modifica((d) => (d.banner.titolo = v))} style={editing ? styles.centered : styles.bannerTitle} />
            <Editable value={doc.banner.sottotitolo} onChange={(v) => modifica((d) => (d.banner.sottotitolo = v))} style={editing ? styles.centered : styles.bannerText} />
          </View>
        </Card>

        <Section doc={doc} modifica={modifica} nome="profilo">
          {doc.profilo.map((p, i) => (
            <Editable key={p.id} value={p.testo} onChange={(v) => modifica((d) => (d.profilo[i].testo = v))} />
          ))}
          {doc.citazione === null ? (
            <AddButton title="+ Add quote" onPress={() => modifica((d) => (d.citazione = citazioneOriginale))} />
          ) : (
            <View style={styles.quote}>
              <View style={styles.flex}>
                <Editable value={doc.citazione} onChange={(v) => modifica((d) => (d.citazione = v))} style={styles.italic} />
              </View>
              <RemoveButton label="quote" onPress={() => modifica((d) => (d.citazione = null))} />
            </View>
          )}
        </Section>

        {(['esperienze', 'interessi'] as const).map((sezione) => {
          const name = sezione === 'esperienze' ? 'experience' : 'interest';
          return (
            <Section key={sezione} doc={doc} modifica={modifica} nome={sezione} add={`+ Add ${name}`}>
              {doc[sezione].map((e, i) => (
                <Entry key={e.id} voce={e} modifica={(cambia) => modifica((d) => cambia(d[sezione][i]))} controls={controlli(sezione, i, name)} />
              ))}
            </Section>
          );
        })}

        <Section doc={doc} modifica={modifica} nome="formazione" add="+ Add education">
          {doc.formazione.map((f, i) => (
            <View key={f.id} style={styles.row}>
              <View style={styles.wrap}>
                <Flags paesi={f.paesi} onChange={(p) => modifica((d) => (d.formazione[i].paesi = p))} />
                <Symbol simbolo={f.simbolo} onChange={(s) => modifica((d) => (d.formazione[i].simbolo = s))} />
                <Editable value={f.ente} onChange={(v) => modifica((d) => (d.formazione[i].ente = v))} style={styles.strong} />
              </View>
              <Editable value={f.dettagli} onChange={(v) => modifica((d) => (d.formazione[i].dettagli = v))} />
              {controlli('formazione', i, 'education')}
            </View>
          ))}
        </Section>

        <Section doc={doc} modifica={modifica} nome="lingue" add="+ Add language">
          {doc.lingue.map((l, i) => (
            <View key={l.id} style={styles.row}>
              <View style={styles.wrap}>
                <Flag paese={l.paese} />
                <FlagPicker title="change" onPick={(p) => modifica((d) => (d.lingue[i].paese = p))} />
                <Editable value={l.lingua} onChange={(v) => modifica((d) => (d.lingue[i].lingua = v))} style={styles.strong} />
              </View>
              <Editable value={l.livello} onChange={(v) => modifica((d) => (d.lingue[i].livello = v))} />
              {controlli('lingue', i, 'language')}
            </View>
          ))}
        </Section>

        <Section doc={doc} modifica={modifica} nome="hobby" add="+ Add hobby">
          {doc.hobby.map((h, i) => (
            <View key={h.id} style={styles.row}>
              <View style={styles.wrap}>
                <Flags paesi={h.paesi} onChange={(p) => modifica((d) => (d.hobby[i].paesi = p))} />
                <Symbol simbolo={h.simbolo} onChange={(s) => modifica((d) => (d.hobby[i].simbolo = s))} />
                <Editable value={h.categoria} onChange={(v) => modifica((d) => (d.hobby[i].categoria = v))} style={styles.strong} />
              </View>
              {h.voci.map((voce, j) => (
                <View key={voce.id} style={styles.line}>
                  <Editable value={voce.testo} onChange={(v) => modifica((d) => (d.hobby[i].voci[j].testo = v))} style={styles.shrink} />
                  <RemoveButton label="line" onPress={() => modifica((d) => d.hobby[i].voci.splice(j, 1))} />
                </View>
              ))}
              <AddButton title="+ Add line" onPress={() => modifica((d) => d.hobby[i].voci.push(nuovoTesto('New line')))} />
              {controlli('hobby', i, 'hobby')}
            </View>
          ))}
        </Section>
      </Screen>
    </EditMode.Provider>
  );
}

interface SectionProps {
  doc: CvDoc;
  modifica: Modifica;
  nome: keyof CvDoc['titoli'];
  /** Label of the button that adds a row */
  add?: string;
  children: ReactNode;
}

function Section({ doc, modifica, nome, add, children }: SectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionTitle}>
        <Editable value={doc.titoli[nome]} onChange={(v) => modifica((d) => (d.titoli[nome] = v))} style={styles.h2} />
      </View>
      {add && nome !== 'profilo' && <AddButton title={add} onPress={() => modifica((d) => aggiungi(d, nome))} />}
      {children}
    </View>
  );
}

interface EntryProps {
  voce: Esperienza;
  modifica: (cambia: (voce: Esperienza) => void) => void;
  controls: ReactNode;
}

/** An experience or an interest: title, place and period, description, bullet points, technologies. */
function Entry({ voce: e, modifica, controls }: EntryProps) {
  return (
    <View style={styles.entry}>
      <Editable value={e.ruolo} onChange={(v) => modifica((x) => (x.ruolo = v))} style={styles.h3} />
      <View style={styles.wrap}>
        {e.luogo && <Flags paesi={e.luogo.paesi} onChange={(p) => modifica((x) => (x.luogo!.paesi = p))} />}
        {e.periodo !== undefined && <Editable value={e.periodo} onChange={(v) => modifica((x) => (x.periodo = v))} style={styles.meta} />}
        {e.periodo !== undefined && e.luogo && <Text style={styles.meta}>•</Text>}
        {e.luogo && <Editable value={e.luogo.testo} onChange={(v) => modifica((x) => (x.luogo!.testo = v))} style={styles.meta} />}
        {e.link && (
          <Editable
            value={e.link.testo}
            onChange={(v) => modifica((x) => (x.link!.testo = v))}
            onPress={() => openLink(e.link!.href)}
            style={[styles.meta, styles.link]}
          />
        )}
      </View>
      {e.descrizione !== undefined && <Editable value={e.descrizione} onChange={(v) => modifica((x) => (x.descrizione = v))} />}
      {e.punti.map((p, i) => (
        <View key={p.id} style={styles.line}>
          <Text>•</Text>
          <Editable value={p.testo} onChange={(v) => modifica((x) => (x.punti[i].testo = v))} style={styles.shrink} />
          <RemoveButton label="line" onPress={() => modifica((x) => x.punti.splice(i, 1))} />
        </View>
      ))}
      <View style={styles.wrap}>
        {e.tecnologie.map((t, i) => (
          <View key={t.id} style={styles.tag}>
            <Editable value={t.testo} onChange={(v) => modifica((x) => (x.tecnologie[i].testo = v))} style={styles.tagText} />
            <RemoveButton label={t.testo} onPress={() => modifica((x) => x.tecnologie.splice(i, 1))} />
          </View>
        ))}
        <AddButton title="+ Add" onPress={() => modifica((x) => x.tecnologie.push(nuovoTesto('New technology')))} />
      </View>
      {controls}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  shrink: { flexShrink: 1 },
  small: { fontSize: 13, lineHeight: 18 },
  actions: { flexDirection: 'row', gap: 8 },
  action: { flex: 1, paddingHorizontal: 6, borderRadius: radius.pill },
  header: { alignItems: 'center', gap: 4, backgroundColor: '#f1f5f9' },
  photo: { width: 120, height: 120, marginBottom: 6, borderRadius: 8 },
  name: { fontSize: 24, lineHeight: 32, fontWeight: '500', letterSpacing: 1, textTransform: 'uppercase', textAlign: 'center', color: BLU },
  role: { fontSize: 17, lineHeight: 24, fontWeight: '700', textAlign: 'center', color: AZZURRO },
  meta: { fontSize: 13, lineHeight: 19, color: GRIGIO },
  colon: { marginLeft: -5 },
  link: { textDecorationLine: 'underline' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  banner: { alignSelf: 'stretch', marginTop: 10, gap: 2, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, backgroundColor: BLU },
  bannerTitle: { fontSize: 13, fontWeight: '700', letterSpacing: 1, textAlign: 'center', color: '#fff' },
  bannerText: { fontSize: 12, lineHeight: 18, textAlign: 'center', color: 'rgba(255,255,255,0.85)' },
  centered: { textAlign: 'center' },
  section: { gap: 12, marginTop: 8 },
  sectionTitle: { borderBottomWidth: 3, borderBottomColor: AZZURRO, paddingBottom: 4 },
  h2: { fontSize: 17, lineHeight: 24, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', color: BLU },
  h3: { fontSize: 16, lineHeight: 22, fontWeight: '700', color: BLU },
  strong: { fontWeight: '600' },
  italic: { fontStyle: 'italic' },
  quote: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, paddingHorizontal: 14, borderLeftWidth: 4, borderLeftColor: AZZURRO, backgroundColor: '#f0f9ff' },
  entry: { gap: 6, marginBottom: 8 },
  row: { gap: 4, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: BORDO },
  tag: { maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 2, paddingHorizontal: 8, borderWidth: 1, borderColor: BORDO, borderRadius: 14, backgroundColor: '#f8fafc' },
  tagText: { flexShrink: 1, fontSize: 12, lineHeight: 18 },
});
