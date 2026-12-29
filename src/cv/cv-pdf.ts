import { Asset } from 'expo-asset';
import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { nomeFilePdf } from './cv-date';
import type { CvDoc } from './cv-doc';
import { cvHtml } from './cv-html';

/** A4 at 72 PPI, and the 12mm margin of the web CV in the same unit */
const A4 = { width: 595, height: 842 };
const MARGIN = 34;

/**
 * The web CV uses a padding repeated on every page, which phones don't support: here the page has real margins.
 * Android reads them from @page. iOS ignores @page (see `margins` below) and its page is 595 CSS pixels wide
 * instead of the 794 of a browser: the zoom gives the same proportions.
 */
const PAGE_STYLES = Platform.select({
  ios: '.cv-page { padding: 0; } body { zoom: 0.75; }',
  default: '.cv-page { padding: 0; } @page { margin: 12mm; }',
});

/** Creates the PDF on the device and opens the system sheet to save it, send it or print it. */
export async function esportaPdf(doc: CvDoc, foto: string | null): Promise<void> {
  const nome = nomeFilePdf(doc.nome);
  const { base64 } = await Print.printToFileAsync({
    html: cvHtml(doc, foto ?? (await fotoOriginale()), nome, PAGE_STYLES),
    ...A4,
    base64: true,
    ...(Platform.OS === 'ios' && { margins: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN } }),
  });

  // Our own copy: the one of expo-print has a random name, and Expo Go doesn't let the app read or move it
  const pdf = new File(Paths.cache, `${nome}.pdf`);
  pdf.create({ overwrite: true });
  await pdf.write(base64!, { encoding: 'base64' });
  await Sharing.shareAsync(pdf.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: nome });
}

/** The PDF engine can't read the app's files: the photo travels inside the HTML. */
async function fotoOriginale(): Promise<string> {
  const asset = await Asset.fromModule(require('@assets/images/photo.jpg')).downloadAsync();
  return `data:image/jpeg;base64,${await new File(asset.localUri ?? asset.uri).base64()}`;
}
