import { describe, expect, it } from 'vitest';
import type { Paese } from '@/cv/cv';
import { calcolaEta, nomeFilePdf } from '@/cv/cv-date';
import { aggiungi, creaDoc, modificaDoc, type Sezione, sposta } from '@/cv/cv-doc';
import { cvHtml } from '@/cv/cv-html';
import { flagSvg, NOMI_PAESI } from '@/cv/flags';

it('computes age and file name from today', () => {
  expect(calcolaEta(new Date(1994, 0, 17), new Date(2026, 0, 16))).toBe(31);
  expect(calcolaEta(new Date(1994, 0, 17), new Date(2026, 0, 17))).toBe(32);
  expect(nomeFilePdf('Ciccotta / Andrea', new Date(2026, 11, 1))).toBe('Ciccotta_Andrea_CV_2026_December');
});

it('has a drawing for every country', () => {
  for (const paese of Object.keys(NOMI_PAESI) as Paese[]) expect(flagSvg(paese)).toMatch(/<(rect|path|polygon)/);
});

describe('editing', () => {
  it('changes a copy, never the original', () => {
    const doc = creaDoc();
    const changed = modificaDoc(doc, (d) => (d.esperienze[0].tecnologie[0].testo = 'COBOL'));
    expect(changed.esperienze[0].tecnologie[0].testo).toBe('COBOL');
    expect(doc.esperienze[0].tecnologie[0].testo).not.toBe('COBOL');
    expect(creaDoc().esperienze[0].tecnologie[0].testo).not.toBe('COBOL');
  });

  it('moves rows and ignores moves out of the list', () => {
    const list = ['a', 'b', 'c'];
    sposta(list, 0, 1);
    sposta(list, 0, -1);
    sposta(list, 2, 1);
    expect(list).toEqual(['b', 'a', 'c']);
  });

  it.each<Sezione>(['contatti', 'esperienze', 'interessi', 'formazione', 'lingue', 'hobby'])('adds a row to %s with a new id', (sezione) => {
    const doc = creaDoc();
    const before = doc[sezione].length;
    aggiungi(doc, sezione);
    expect(doc[sezione]).toHaveLength(before + 1);
    expect(new Set(doc[sezione].map((x) => x.id)).size).toBe(before + 1);
  });
});

describe('PDF page', () => {
  it('contains the edited texts, escaped', () => {
    const doc = modificaDoc(creaDoc(), (d) => {
      d.nome = '<script>alert(1)</script>';
      d.citazione = null;
    });
    const html = cvHtml(doc, 'data:image/jpeg;base64,AAAA', 'My_CV');
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('class="cv-citazione"');
    expect(html).toContain('data:image/jpeg;base64,AAAA');
  });

  it('shows every section', () => {
    const html = cvHtml(creaDoc(), '', 'CV');
    for (const text of ['BVGroup', 'score-agent', 'MSc in Data Science', 'Italian', 'Jiu-Jitsu']) expect(html).toContain(text);
  });
});
