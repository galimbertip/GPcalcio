# Novanta · GPverse — V.0.108.0
*(nome definitivo dalla V.0.100.0; repository ancora GPcalcio)*

Una vita intera nel calcio: dai Piccoli Amici al ritiro. In futuro anche allenatore, dirigente e presidente.

## Come pubblicarlo (GitHub Pages)
1. Crea un repo su GitHub e carica tutto il contenuto di questa cartella nella radice.
2. Settings → Pages → Deploy from branch → `main` / root.
3. Apri il link da PC o da smartphone e scegli "Installa app" / "Aggiungi a schermata Home": comparirà l'icona GP Calcio.

## Salvataggi
Il gioco salva da solo ogni settimana nel browser. Per passare da PC a telefono: Salvataggi → Esporta, poi Importa sull'altro dispositivo (file .json oppure codice copiato).

## Struttura
- `index.html` — pagina principale
- `css/style.css` — stile
- `js/data.js` — città, nomi, piramide dei campionati, attributi
- `js/engine.js` — motore (campionati, crescita, mercato, infortuni)
- `js/ui.js` — interfaccia
- `manifest.webmanifest`, `sw.js`, `icons/` — app installabile con icona
- `DESIGN.md` — documento di design e roadmap

Versione nel formato V.maior.minor.patch, visibile nel gioco e in `GAME.version` (js/engine.js).
Il nome del gioco si cambia in un punto solo: `GAME.name` in js/engine.js (più title e manifest).
