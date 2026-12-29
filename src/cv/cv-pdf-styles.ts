/** CSS of the exported PDF: same look as the web CV (nextnstream-mfe-cv, cv.styles.ts), without the edit-mode rules. */
export const CV_PDF_STYLES = `
.cv-page { --cv-blu: #0f1f3d; --cv-azzurro: #0ea5e9; --cv-grigio: #64748b; --cv-bordo: #e2e8f0;
  max-width: 900px; margin: 0 auto; color: #1e293b; font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  line-height: 1.5; }
.cv-page .cv-tag .cv-tag-aggiungi { padding: 0; border: 0; background: none; }
.cv-page .cv-riga-titolo { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.cv-page .cv-intestazione { display: grid; grid-template-columns: 1fr auto; gap: 24px; align-items: center;
  padding: 24px; border-radius: 12px; background: #f1f5f9; }
.cv-page h1 { margin: 0; font-size: clamp(24px, 6vw, 32px); font-weight: 500; letter-spacing: 1px; text-transform: uppercase; color: var(--cv-blu); }
.cv-page .cv-titolo { margin: 0 0 8px; font-size: 18px; font-weight: 700; color: var(--cv-azzurro); }
.cv-page .cv-titolo .cv-riga { display: block; white-space: nowrap; }   /* one line each, never split */
.cv-page .cv-contatti { margin: 0; padding: 0; list-style: none; font-size: 14px; color: var(--cv-grigio); overflow-wrap: anywhere; }
.cv-page .cv-contatti a { color: inherit; }
.cv-page .cv-foto-box { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.cv-page .cv-foto { display: block; width: 140px; height: 140px; object-fit: cover; border-radius: 8px; }
.cv-page .cv-banner { padding: 8px 12px; border-radius: 8px; background: var(--cv-blu); color: #fff; text-align: center; }
.cv-page .cv-banner strong { display: block; font-size: 13px; letter-spacing: 1px; }
.cv-page .cv-banner span { font-size: 12px; opacity: .85; }
.cv-page section { margin-top: 28px; }
.cv-page h2 { margin: 0 0 12px; padding-bottom: 4px; font-size: 18px; letter-spacing: 1px; text-transform: uppercase;
  color: var(--cv-blu); border-bottom: 3px solid var(--cv-azzurro); }
.cv-page h3 { margin: 0; font-size: 16px; color: var(--cv-blu); }
.cv-page .cv-citazione { flex: 1; margin: 12px 0 0; padding: 8px 14px; border-left: 4px solid var(--cv-azzurro); background: #f0f9ff; font-style: italic; }
.cv-page .cv-voce, .cv-page .cv-interesse { grid-template-columns: 180px 1fr; gap: 16px; margin-bottom: 20px; }
.cv-page .cv-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; font-size: 13px; color: var(--cv-grigio); }
.cv-page .cv-luogo { display: inline-flex; align-items: center; gap: 4px; }
.cv-page .cv-flag { display: inline-flex; line-height: 0; }
.cv-page .cv-simbolo { font-size: 14px; line-height: 1; }
.cv-page .cv-flag svg { border-radius: 2px; box-shadow: 0 0 0 0.5px rgba(0,0,0,.15); }
.cv-page ul { margin: 6px 0; padding-left: 18px; }
.cv-page p { margin: 6px 0; }
.cv-page .cv-tag { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px; padding: 0; list-style: none; }
.cv-page .cv-tag li { padding: 1px 8px; border: 1px solid var(--cv-bordo); border-radius: 999px; background: #f8fafc; font-size: 12px; }
.cv-page .cv-tabella { width: 100%; border-collapse: collapse; font-size: 14px; }
.cv-page .cv-tabella td { padding: 6px 8px; overflow-wrap: anywhere; border-bottom: 1px solid var(--cv-bordo); vertical-align: top; }
.cv-page .cv-tabella td:first-child { width: 35%; font-weight: 600; }
/* Margin 0: the browser has no room left for its header (date, title) and footer (URL, page number) */
@page { size: A4; margin: 0; }
html, body { margin: 0; background: #fff; }
/* The page margins become padding, repeated on every page thanks to box-decoration-break: clone */
.cv-page { padding: 12mm; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.cv-page { max-width: none; margin: 0; font-size: 12px; }
.cv-page h1 { font-size: 26px; }
.cv-page .cv-voce, .cv-page .cv-interesse, .cv-page .cv-tabella tr, .cv-page .cv-intestazione { break-inside: avoid; }
.cv-page h2 { break-after: avoid; }
`;
