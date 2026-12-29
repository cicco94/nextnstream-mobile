import { CV, type Contatto, type Paese, type Simbolo, type Voce } from './cv';
import { EMOJI } from './emoji';

/*
 * The editable copy of cv.ts. Edit mode changes it, the page and the PDF show it.
 * Every list item has a stable id, so moving or removing one doesn't disturb the others.
 */

type ConId<T> = T & { id: number };
export type Testo = ConId<{ testo: string }>;

/** An experience or a personal interest */
export interface Esperienza {
  id: number;
  ruolo: string;
  periodo?: string;
  luogo?: { testo: string; paesi: Paese[] };
  link?: { testo: string; href: string };
  descrizione?: string;
  punti: Testo[];
  tecnologie: Testo[];
}

/** Degree, period and grade are one text, like on the page */
export type Formazione = ConId<{ ente: string; dettagli: string; paesi: Paese[]; simbolo: Simbolo }>;
export type Lingua = ConId<{ lingua: string; livello: string; paese: Paese }>;
export type Hobby = ConId<{ categoria: string; simbolo: Simbolo; paesi: Paese[]; voci: Testo[] }>;

export interface CvDoc {
  nome: string;
  titolo: Testo[];
  luogo: { testo: string; paesi: Paese[] };
  contatti: ConId<Contatto>[];
  banner: { titolo: string; sottotitolo: string };
  titoli: Record<'profilo' | 'esperienze' | 'interessi' | 'formazione' | 'lingue' | 'hobby', string>;
  profilo: Testo[];
  /** null = removed */
  citazione: string | null;
  esperienze: Esperienza[];
  interessi: Esperienza[];
  formazione: Formazione[];
  lingue: Lingua[];
  hobby: Hobby[];
}

export type Sezione = 'contatti' | 'esperienze' | 'interessi' | 'formazione' | 'lingue' | 'hobby';

let prossimoId = 0;
const conId = <T extends object>(valore: T): ConId<T> => ({ ...valore, id: prossimoId++ });
export const nuovoTesto = (testo: string): Testo => conId({ testo });
export const citazioneOriginale = `“${CV.citazione}”`;

const simbolo = (emoji: string): Simbolo => EMOJI.find((e) => e.emoji === emoji) ?? EMOJI[0];

const copiaVoce = (e: Voce): Esperienza =>
  conId({
    ruolo: e.ruolo,
    periodo: e.periodo,
    luogo: e.luogo && { testo: e.luogo.testo, paesi: [...e.luogo.paesi] },
    link: e.link,
    descrizione: e.descrizione,
    punti: (e.punti ?? []).map(nuovoTesto),
    tecnologie: (e.tecnologie ?? []).map(nuovoTesto),
  });

/** A fresh copy of cv.ts */
export function creaDoc(): CvDoc {
  return {
    nome: CV.nome,
    titolo: CV.titolo.map(nuovoTesto),
    luogo: { testo: CV.luogo.testo, paesi: [...CV.luogo.paesi] },
    contatti: CV.contatti.map(conId),
    banner: { ...CV.banner },
    titoli: {
      profilo: 'Professional profile',
      esperienze: 'Professional experience',
      interessi: 'Personal interests',
      formazione: 'Education',
      lingue: 'Languages',
      hobby: 'Hobbies & interests',
    },
    profilo: CV.profilo.map(nuovoTesto),
    citazione: citazioneOriginale,
    esperienze: CV.esperienze.map(copiaVoce),
    interessi: CV.interessi.map(copiaVoce),
    formazione: CV.formazione.map((f) =>
      conId({
        ente: f.ente,
        dettagli: [f.titolo, f.periodo, f.voto && `Final grade: ${f.voto}`].filter(Boolean).join(' · '),
        paesi: [...f.paesi],
        simbolo: f.simbolo,
      }),
    ),
    lingue: CV.lingue.map(conId),
    hobby: CV.hobby.map((h) => conId({ ...h, paesi: [...h.paesi], voci: h.voci.map(nuovoTesto) })),
  };
}

/** Applies a change to a copy: the original stays as it is, as React needs. */
export function modificaDoc(doc: CvDoc, cambia: (copia: CvDoc) => void): CvDoc {
  const copia = JSON.parse(JSON.stringify(doc)) as CvDoc;
  cambia(copia);
  return copia;
}

/** delta -1 = up, +1 = down. Out of range: nothing happens. */
export function sposta(lista: unknown[], indice: number, delta: -1 | 1): void {
  const a = indice + delta;
  if (a < 0 || a >= lista.length) return;
  [lista[indice], lista[a]] = [lista[a], lista[indice]];
}

/** Adds an item with placeholder texts. The latest goes on top; contacts go at the end. */
export function aggiungi(doc: CvDoc, sezione: Sezione, anno: number = new Date().getFullYear()): void {
  switch (sezione) {
    case 'contatti':
      doc.contatti.push(conId({ etichetta: 'Label', valore: 'Value' }));
      break;
    case 'esperienze':
      doc.esperienze.unshift(
        conId({
          ruolo: 'Role at Company - Product or sector',
          periodo: `${anno} – present`,
          luogo: { testo: 'City, Country', paesi: ['IT' as const] },
          descrizione: 'What you built, the decisions you made and the results.',
          punti: [],
          tecnologie: [nuovoTesto('Technology')],
        }),
      );
      break;
    case 'interessi':
      doc.interessi.unshift(
        conId({
          ruolo: 'Interest - Project or topic',
          descrizione: 'What you explore and what you built with it.',
          punti: [],
          tecnologie: [nuovoTesto('Technology')],
        }),
      );
      break;
    case 'formazione':
      doc.formazione.unshift(
        conId({ ente: 'Institution', dettagli: `Degree or certification · ${anno}`, paesi: ['IT' as const], simbolo: simbolo('🎓') }),
      );
      break;
    case 'lingue':
      doc.lingue.unshift(conId({ lingua: 'Language', livello: 'Level', paese: 'GB' as const }));
      break;
    case 'hobby':
      doc.hobby.unshift(conId({ categoria: 'Category', simbolo: simbolo('⭐'), paesi: [], voci: [nuovoTesto('Hobby or interest')] }));
      break;
  }
}
