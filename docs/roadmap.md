# Roadmap

Sviluppi futuri di Glassferry. Ogni proposta ha la data in cui è nata e il motivo; quando viene realizzata passa in fondo, in "Fatto", con il commit.

Le voci aperte sono raggruppate in wave di sviluppo (ordine deciso il 2026-10-28); dentro ogni wave sono in ordine di priorità. Una voce nuova va nella wave in cui serve, oppure in "Da collocare" finché non si decide.

Stato: **da fare** (deciso, va pianificato), **proposta** (da valutare), **in analisi**, **in corso**, **rimandata** (decisa, ma non si può fare ora).

## Wave 1 — Affidabilità (0.2)

Prima delle funzioni nuove: nessuna perdita di dati e nessun blocco nei casi già supportati.

Completata: sviluppo il 2026-10-28 (le voci sono in "Fatto"), provata nell'app il 2026-10-29. Le due prove che richiedono altri ambienti sono state rimandate, sotto "Da collocare".

## Wave 2 — Uso quotidiano (0.3)

Le funzioni che si usano tutti i giorni.

Completata: sviluppo il 2026-10-28, correzioni dopo la prova e provata nell'app il 2026-10-29 (le voci sono in "Fatto").

## Wave 3 — Strumenti lato server (0.4)

Ricerca e archivi usano la shell quando c'è (la ricerca ripiega su una visita SFTP, gli archivi no); diff e app di modifica funzionano ovunque.

Sviluppo completato il 2026-10-29 (le voci sono in "Fatto"); da provare nell'app.

## Wave 4 — Apertura al pubblico (1.0)

| Voce | Stato | Proposta il | Note |
|---|---|---|---|
| Interfaccia in inglese | proposta | 2026-10-27 | Oggi i testi sono solo in italiano, un limite ora che il repository è pubblico: candidata ad anticipare alla wave 2 |
| Firma con un certificato autofirmato stabile | proposta | 2026-11-03 | Con la firma ad-hoc, dopo ogni aggiornamento macOS chiede la password del Portachiavi per le password salvate (provato con 0.4.0 → 0.5.0). Un certificato di firma del codice autofirmato, sempre lo stesso (secret della workflow), rende stabile l'identità dell'app per il Portachiavi senza costi. Gatekeeper continua a bloccare il primo avvio; superata dalla build notarizzata quando ci sarà l'account. Al passaggio il Portachiavi chiede ancora una volta |
| Build notarizzata per macOS | da fare | 2026-10-27 | Distribuzione fuori dal Mac App Store: la sandbox impedirebbe di avviare `ssh`. Manca l'account Apple Developer (99 $/anno): intanto le build sono firmate ad-hoc; poi basta aggiungere i secret a `release.yml` |
| Trascinare file dall'app al Finder | proposta | 2026-10-27 | Non supportato da Tauri: serve un plugin e, per i remoti, le file promise di macOS. La voce più costosa, per questo in fondo |

## Wave 5 — Osservare i server (1.1)

Strumenti per seguire quello che succede su un server mentre ci si lavora. Wave decisa il 2026-11-03.

Sviluppo completato il 2026-11-03 (le voci sono in "Fatto"); da provare nell'app.

## Wave 6 — Windows (1.2)

Il supporto per Windows, deciso il 2026-11-04 dopo la prova di fattibilità (analisi, opzioni e risultati in [`windows.md`](windows.md)). L'OpenSSH di Microsoft non ha il ControlMaster: la base è una sessione senza master, solo SFTP.

Fase 1 (solo SFTP) sviluppata il 2026-11-05 e provata nell'app su Windows 11 ARM (VM UTM) il 2026-11-06: connessione con passphrase nella finestra dell'app, trasferimenti, modifica, tail remoto e locale, terminale, unità, chiusura senza processi ssh rimasti (le voci sono in "Fatto").

| Voce | Stato | Proposta il | Note |
|---|---|---|---|
| Comandi shell con una connessione per comando | da fare | 2026-11-03 | Solo con autenticazione non interattiva (`BatchMode=yes`); master riattivato se un ssh lo supporta davvero (prova con un canale, non `-O check`) |
| Firma del codice e winget | proposta | 2026-11-03 | Azure Trusted Signing (circa 10 $ al mese), poi pacchetto winget |

## Da collocare

Voci nuove in attesa di una wave, e voci rimandate.

| Voce | Stato | Proposta il | Note |
|---|---|---|---|
| Prova con configurazioni ssh complesse | rimandata | 2026-10-27 | ProxyJump, 1Password (`IdentityAgent`), 2FA/TOTP, `Match`: non presenti nel config usato per la prova sul campo. Rimandata il 2026-10-28 (dalla wave 1): servono configurazioni e server che ora non sono disponibili |
| Prova dei pacchetti Linux (AppImage / deb / rpm, x64 e arm64) | rimandata | 2026-10-27 | Prodotti da `release.yml` (arm64 aggiunto il 2026-10-28, per provarli in una VM su Mac Apple silicon); checklist in [`linux-test.md`](linux-test.md). Da provare anche l'aggiornamento automatico (AppImage riscritta, `.deb`/`.rpm` con pkexec). Rimandata il 2026-10-28 (dalla wave 1): serve una macchina o una VM Linux con desktop |

## Fuori scope

Scelte esplicite, da riconsiderare solo con una motivazione nuova.

| Voce | Motivo |
|---|---|
| Integrazione File Provider con il Finder | Fuori dagli obiettivi del progetto |
| macFUSE o altre dipendenze closed source | Requisito del progetto |
| Installare qualcosa sui server | Requisito del progetto: si usano solo il sottosistema SFTP e, se c'è, la shell |

## Fatto

| Voce | Commit |
|---|---|
| Connessione tramite il binario `ssh` di sistema, askpass integrato | `6b1152d` |
| Doppio pannello locale / remoto | `8824bec` |
| Pannello di log con file di log e modalità diagnostica | `01476f5` |
| Trasferimenti con coda, conflitti e drag & drop | `909f81e` |
| Operazioni sui file: nuova cartella, rinomina, sposta, elimina | `a0d12bb` |
| Modifica dei file remoti con l'app predefinita | `fbe91a1` |
| Gestione connessioni (fase 1 di `connections.md`) | `6020ada` |
| Fino a due pannelli remoti, affiancati o impilati (fase 2) | `d3decbb`, `05d4b66` |
| Operazioni con anteprima e conferme per le connessioni protette (fase 3) | `01e0184` |
| Copie da remoto a remoto (fase 4) | `21b37ec` |
| Pannelli a schede con il colore della categoria | `6a44ab9` |
| Nuovo nome Glassferry e nuova icona | `8884374` |
| Fasi 2–4 provate nell'app (2026-10-28) | — |
| Pubblicazione su [GitHub](https://github.com/pegperego/glassferry) (2026-10-28) | — |
| CI (test e clippy su macOS e Linux) e workflow di release con build macOS firmate ad-hoc | `ee45aaa` |
| Prova sul campo con i server reali: esito positivo (2026-10-27) | — |
| Le modifiche ai file aperti non si perdono: alla disconnessione e all'uscita restano "non connesse" e vengono caricate alla prossima connessione | `4c98bc7` |
| Salvataggio dei file modificati con temporaneo + posix-rename, scrittura diretta solo quando la sostituzione perderebbe link, proprietario o gruppo | `0264fff` |
| Conflitti di modifica nello stesso secondo rilevati anche senza `sha256sum` (hash del file riletto via SFTP) | `1ed8583` |
| Ripresa dei trasferimenti interrotti (annullati, connessione caduta, app chiusa) dal punto raggiunto | `5d8b178` |
| Schermata Impostazioni (⌘,) e binario `ssh` configurabile | `01f4253` |
| Terminale di sistema nella cartella del pannello (⌥⌘T), locale o con una nuova connessione ssh, app configurabile | `2dd80a4` |
| Segnalibri di cartelle per connessione e locali (★, ⌘D, palette ⌘K) | `e580830` |
| chmod / chown / chgrp da interfaccia (anche ricorsivi), con anteprima dei comandi | `fc841dd` |
| Dimensione delle cartelle su richiesta (`du` sul server, visita SFTP o locale) | `b5fc9b3` |
| Wave 1 provata nell'app (2026-10-29) | — |
| Dialogo "Informazioni su Glassferry" (versione, commit, licenza, componenti di terze parti) e menu macOS in italiano | `8444374` |
| Wave 2 provata nell'app, con le correzioni (terminali installati, pulsante `>_`, segnalibri in ⌘K, proprietario e gruppo) (2026-10-29) | `201d5a9` |
| Ricerca di file per nome (⌘F): `find` sul server, visita SFTP o locale | `5414b63` |
| Comprimere (`.tar.gz`) ed estrarre archivi (`tar`, `zip`) sul server e in locale | `eaa8639` |
| Differenze riga per riga nel conflitto di modifica | `52ac2a9` |
| App di modifica dei file remoti per estensione (Impostazioni) | `709fae1` |
| Aggiornamenti automatici con pacchetti firmati (provato su macOS il 2026-11-03: 0.3.0 di prova → 0.4.0) | `c641d4c`, `80e1893` |
| Seguire un file (tail): `tail -F` con la shell e in locale, lettura via SFTP senza, finestra bloccante con filtro regex | `466ab36` |
| Windows, fase 1: compila e parte (codice per piattaforma in `platform.rs`, askpass su named pipe, cartelle e Portachiavi di Windows) | `70eab7a` |
| Windows, fase 1: sessione senza ControlMaster, solo SFTP, con pipe sovrapposte verso ssh | `f0087e4`, `8f88640` |
| Windows, fase 1: unità e percorsi locali, app predefinite, tail locale a intervalli | `3e19ad2` |
| Windows: CI (`windows-latest`) e installer NSIS/MSI x64 nella release, con aggiornamenti automatici | `f937716`, `67b2fe9` |
| Pannelli: filtro sempre visibile (⌘L), vai al nome digitando, riga ".." per risalire | `bade10c` |
| Scorciatoie con Ctrl su Windows e Linux (`keys.ts`) | `bade10c` |
| Pannelli: barra dell'indirizzo (⇧⌘G), riapertura dell'ultima cartella di una connessione, icone SVG più grandi | `995e87c` |
| Trascinamento dal Finder: posizione del rilascio corretta su macOS e Linux | `86f8c00` |
