import type { Paese } from './cv';
import type { CvDoc, Esperienza, Testo } from './cv-doc';
import { CV_PDF_STYLES } from './cv-pdf-styles';
import { flagSvg } from './flags';

/** Every text can be written by the user in edit mode: it must be escaped before it becomes HTML. */
function esc(testo: string): string {
  return testo
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/\n/g, '<br>');
}

const bandiere = (paesi: Paese[]) => paesi.map((p) => `<span class="cv-flag">${flagSvg(p)}</span>`).join('');
const link = (href: string, testo: string) => `<a href="${esc(href)}">${esc(testo)}</a>`;
const paragrafi = (testi: Testo[]) => testi.map((t) => `<p>${esc(t.testo)}</p>`).join('');

function voce(e: Esperienza): string {
  const meta = [
    e.luogo && `<span class="cv-luogo">${bandiere(e.luogo.paesi)}</span>`,
    e.periodo && `<span>${esc(e.periodo)}</span>`,
    e.periodo && e.luogo && '<span>•</span>',
    e.luogo && `<span>${esc(e.luogo.testo)}</span>`,
    e.link && link(e.link.href, e.link.testo),
  ];
  return `<div class="cv-voce">
    <h3>${esc(e.ruolo)}</h3>
    <div class="cv-meta">${meta.filter(Boolean).join('')}</div>
    ${e.descrizione ? `<p>${esc(e.descrizione)}</p>` : ''}
    ${e.punti.length ? `<ul>${e.punti.map((p) => `<li>${esc(p.testo)}</li>`).join('')}</ul>` : ''}
    ${e.tecnologie.length ? `<ul class="cv-tag">${e.tecnologie.map((t) => `<li>${esc(t.testo)}</li>`).join('')}</ul>` : ''}
  </div>`;
}

const riga = (paesi: Paese[], emoji: string, titolo: string, contenuto: string) =>
  `<tr><td><span class="cv-luogo">${bandiere(paesi)}${emoji && `<span class="cv-simbolo">${emoji}</span>`}<span>${esc(titolo)}</span></span></td><td>${contenuto}</td></tr>`;

const sezione = (titolo: string, contenuto: string) => `<section><h2>${esc(titolo)}</h2>${contenuto}</section>`;
const tabella = (righe: string[]) => `<table class="cv-tabella">${righe.join('')}</table>`;

/** The CV as a printable page: same markup and look as the PDF of the web CV. */
export function cvHtml(doc: CvDoc, foto: string, nomeFile: string, stiliExtra = ''): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(nomeFile)}</title>
<style>${CV_PDF_STYLES}${stiliExtra}</style></head><body><article class="cv-page">
<header class="cv-intestazione">
  <div>
    <h1>${esc(doc.nome)}</h1>
    <p class="cv-titolo">${doc.titolo.map((t) => `<span class="cv-riga">${esc(t.testo)}</span>`).join('')}</p>
    <ul class="cv-contatti">
      <li class="cv-luogo">${bandiere(doc.luogo.paesi)}<span>${esc(doc.luogo.testo)}</span></li>
      ${doc.contatti.map((c) => `<li>${esc(c.etichetta)}: ${c.href ? link(c.href, c.valore) : esc(c.valore)}</li>`).join('')}
    </ul>
  </div>
  <div class="cv-foto-box">
    <img class="cv-foto" src="${esc(foto)}" alt="">
    <div class="cv-banner"><strong>${esc(doc.banner.titolo)}</strong><span>${esc(doc.banner.sottotitolo)}</span></div>
  </div>
</header>
${sezione(doc.titoli.profilo, paragrafi(doc.profilo) + (doc.citazione === null ? '' : `<blockquote class="cv-citazione">${esc(doc.citazione)}</blockquote>`))}
${sezione(doc.titoli.esperienze, doc.esperienze.map(voce).join(''))}
${sezione(doc.titoli.interessi, doc.interessi.map(voce).join(''))}
${sezione(doc.titoli.formazione, tabella(doc.formazione.map((f) => riga(f.paesi, f.simbolo.emoji, f.ente, esc(f.dettagli)))))}
${sezione(doc.titoli.lingue, tabella(doc.lingue.map((l) => riga([l.paese], '', l.lingua, esc(l.livello)))))}
${sezione(doc.titoli.hobby, tabella(doc.hobby.map((h) => riga(h.paesi, h.simbolo.emoji, h.categoria, h.voci.map((v) => `<div>${esc(v.testo)}</div>`).join('')))))}
</article></body></html>`;
}
