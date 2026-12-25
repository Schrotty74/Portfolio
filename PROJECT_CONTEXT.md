# Projektkontext: Portfolio

**Stand:** 28. Oktober 2026
**Zweck:** Öffentliche, zweisprachige GitHub-Pages-Website für die Apps und Projekte von Schrotty74.

## Veröffentlichtes System

Die Website wird als statischer Export direkt aus dem Stamm des `main`-Branches durch GitHub Pages ausgeliefert. Es gibt keinen serverseitigen Anwendungscode.

| Bereich | Pfad | Aufgabe |
| --- | --- | --- |
| Englisch | `index.html`, `apps/<slug>/`, `apps/<slug>/technical/` | Standard-Sprache, Übersichts-, Projekt- und Technikseiten. |
| Deutsch | `de/`, `de/apps/<slug>/`, `de/apps/<slug>/technical/` | Gleichwertige deutsche Seiten. |
| Rechtliches | `privacy/`, `legal-notice/`, `de/datenschutz/`, `de/impressum/` | Datenschutzhinweise und Impressum. |
| Statische Ressourcen | `assets/`, `favicon.svg` | Lokale Skripte, gemeinsame Styles, drei getrennte Theme-Dateien und Icons mit stabilen Dateinamen. `app-home-bridge.css` vereinheitlicht die App-Detailseiten; `app-gallery.css` steuert die responsiven Galerien und app-spezifische Größen/Anordnungen. |
| Cache-Busting | `cache-version.txt`, `.github/workflows/global-cache-bust.yml` | Repository-weite Cache-Version für HTML-, CSS-, JavaScript-, interne ES-Modul-Imports und App-Detail-Links. |
| Manuelle Asset-Prüfung | `.github/workflows/check-unused-assets.yml` | Prüft bei manuellem Start auf nicht referenzierte Assets. Standard ist nur ein Bericht; Löschen erfordert die ausdrücklich gewählte Aktion `remove`. |
| Suchmaschinen | `robots.txt`, `sitemap.xml` | Indexierungs- und Sitemap-Hinweise. |
| Release-Status | `release-status.json`, `.github/workflows/refresh-release-status.yml` | Öffentliche GitHub-Releases der im Workflow eingetragenen Repositories; Übersicht und Detailseiten laden Status sowie aktuelle DMG-/ZIP-Zieladressen für die jeweils neueste Final- und Beta-Version innerhalb derselben GitHub-Pages-Website. |
| Prüfung | `scripts/privacy-check.sh`, `.github/workflows/privacy-check.yml` | Prüfung auf Geheimnisse, private Pfade und frühere Hosting-Verweise. |

Die Portfolio-Startseite bleibt die kompakte Übersicht über alle Projekte. Die normalen Projektseiten unter `apps/<slug>/` beziehungsweise `de/apps/<slug>/` sind als besucherorientierte App-Homepages gedacht: Sie erklären Zweck und Nutzen der App, zeigen – sofern vorhanden – geprüfte öffentliche Screenshots, beschreiben den grundlegenden Ablauf, stellen zentrale Funktionen und Datenschutzmerkmale dar und führen zu Repository, Downloads und technischen Details. Die separaten `technical/`-Seiten bleiben die kompakte technische Darstellung für Architektur und Technologien.

Die App-Detailseiten verwenden inzwischen ein gemeinsames visuelles System. App-spezifische Abweichungen sind dort erlaubt, wo sie durch das Material sinnvoll sind, etwa unterschiedliche Galerie-Größen, Hochformatbegrenzungen oder die Web/Swift-Paarung bei UroBilanz. Inhalte, Screenshots, Funktionen und Downloads müssen weiterhin aus dem jeweiligen öffentlichen Projektstand abgeleitet werden und dürfen nicht schematisch erfunden werden.

Alle Seiten sind statisch. Projektbilder werden bewusst direkt von `raw.githubusercontent.com/Schrotty74/...` geladen; damit ruft der Browser GitHub für diese Bilder auf. Andere Projekt- oder Downloadlinks werden erst nach Auswahl durch Besucher geöffnet.

## Änderungen vom 1. Dezember 2026

- Die Prüfscripts liegen einheitlich unter `scripts/`; Workflow- und Dokumentationspfade wurden entsprechend angepasst.
- Der alte Ordner `preview/` mit seinen Vorschau-Seiten wurde auf ausdrücklichen Wunsch entfernt. Die regulären Seiten unter `apps/` und `de/apps/` sind davon nicht betroffen. Bisherige direkte Preview-Links führen nach der Veröffentlichung ins Leere.
- Ausgangsstand: Commit `bef916fd1b6277665f0751bcb21921602d33916a`. Für eine gezielte Rücknahme die beiden Prüfscripts wieder nach `Scripts/` verschieben und ihre Referenzen einschließlich Selbstreferenz zurücksetzen. Der gesamte alte `preview/`-Ordner lässt sich aus dem genannten Ausgangsstand wiederherstellen. Dabei zwischenzeitliche Änderungen erhalten und die Prüfungen erneut ausführen.

## Bedienbarkeit und Barrierefreiheit

- Jede Seite bietet einen Sprunglink zum fokussierbaren Hauptinhalt. Der Sprachwechsel führt zur entsprechenden Seite der anderen Sprache.
- Die Kategorien auf der Übersicht sind auf schmalen Bildschirmen vollständig sichtbar. Die Auswahl steht als `category` in der URL; der Ergebniszähler meldet Änderungen über eine Live-Region.
- `assets/site-accessibility.js` steuert die Animationspause und speichert die Auswahl wie `assets/static-app.js` unter `portfolio-motion-paused` in `localStorage`, sodass sie nach Reload und Seitenwechsel erhalten bleibt. Wiederholte Laufschrift-Inhalte werden vor Screenreadern verborgen.
- `assets/image-sizes.js` enthält die geprüften Bildabmessungen für die Übersicht und dynamisch ergänzte Galerien. Bilder unterhalb des Einstiegs werden verzögert geladen.
- Bei Änderungen am statischen Export müssen HTML, eingebettete RSC-Daten und die zugehörigen Client-Komponenten zusammenpassen.

## Themes

- Gemeinsames Layout und gemeinsame Komponenten liegen in den gemeinsamen Stylesheets.
- Die drei Theme-Varianten werden getrennt in `assets/dark-theme.css`, `assets/light-theme.css` und `assets/color-theme.css` gepflegt.
- Das gewählte Theme wird browserseitig unter dem Schlüssel `portfolio-theme` in `localStorage` gespeichert. Zulässige Werte sind ausschließlich `dark`, `light` und `color`.
- Das zuletzt gewählte Theme soll nach Reload und Seitenwechsel erhalten bleiben und nicht auf einen anderen Theme-Zustand zurückspringen.
- Der gespeicherte Wert enthält keine personenbezogenen Daten und wird ausschließlich lokal zur Wiederherstellung der Theme-Auswahl verwendet.

## Cache-Busting

- `cache-version.txt` ist die zentrale Versionsquelle für die gesamte Website.
- `.github/workflows/global-cache-bust.yml` validiert bei relevanten Änderungen nur noch, dass alle Referenzen die zentrale Version verwenden; er ändert keine Dateien, erstellt keinen Commit und löst keine zweite Pages-Veröffentlichung aus.
- Die globale Version wird bei einer bewussten Änderung am statischen Export einmalig im selben Änderungsstand gesetzt. Die eigentlichen CSS- und JavaScript-Dateien behalten ihre Dateinamen; `?v=...` ist nur Teil der URL.
- HTML-Referenzen, CSS/JS-Assets, App-Detail-Links und relative JavaScript-Imports im ES-Modulbaum müssen auf derselben aktuellen Version bleiben.
- Keine per-App-Cache-Versionen und keine manuellen Versionskopien von Assets anlegen.
- **Nicht bei jeder Homepage-Änderung erhöhen:** Reine Text- oder Feature-Listen-Änderungen sowie neue Unterseiten erfordern normalerweise keine neue Cache-Version. Bei Änderungen an gemeinsam genutztem CSS/JavaScript (einschließlich Themes und Animationen) prüfen, ob eine Erhöhung zur Cache-Aktualisierung nötig ist; Bildänderungen abhängig von ihrer Cache-Strategie behandeln.
- **Jede neue CSS-/JS-Einbindung prüfen:** Referenzen müssen die vom bestehenden Validierungsworkflow akzeptierte `?v=`-Version tragen. Insbesondere niemals neue Stylesheets ohne Versionsparameter in HTML oder Seitengeneratoren aufnehmen. Aktuellen Wert stets aus `cache-version.txt` lesen, nicht als feste Zahl in Anleitungen übernehmen.
- **Fehlerfall vom 28.10.2026:** Zehn HTML-Seiten banden `section-dot-animation.css` ohne `?v=` ein. Dadurch scheiterte `Validate global cache version`, obwohl die GitHub-Pages-Veröffentlichung und die Abschnittsanimation funktionierten. Die Links und der Generator wurden auf `?v=45` korrigiert; die nachfolgende Cache-Validierung und Pages-Veröffentlichung waren erfolgreich. Bei künftigen Änderungen Generator und erzeugte Seiten gemeinsam kontrollieren.
- **Abnahme:** Nach relevanten Änderungen GitHub-Actions-Status (`Validate global cache version` sowie Pages-Veröffentlichung) kontrollieren; eine fehlgeschlagene Validierung bedeutet nicht automatisch eine defekte Homepage. Bestehendes Design, Themes, Animationen und Navigation unverändert lassen, sofern nicht ausdrücklich beauftragt.
- `CACHE_BUSTING_PLAN.md` ist ein Sonderplan und wird nicht bei normalen Homepage-Änderungen automatisch angewendet. Erst wenn der Nutzer ausdrücklich meldet, dass das bekannte Theme-, Lade- oder Cache-Problem erneut aufgetreten ist, diesen Plan lesen und befolgen.
- Bei einer solchen erneuten Problemmeldung nicht sofort pausieren, löschen oder bereinigen: zuerst nur eine vorübergehende Deaktivierung des Workflows als Test anbieten. Weitere Schritte ausschließlich nach ausdrücklicher Entscheidung des Nutzers.

## Datenschutzentscheidungen

- Keine eigenen Cookies, keine Analysewerkzeuge, Werbenetzwerke, Formulare, Chatbots oder Tracker.
- Die lokale Browser-Speicherung umfasst die Theme-Präferenz `portfolio-theme` (`dark`, `light`, `color`) sowie die Animationspause `portfolio-motion-paused` (`true` oder `false`). Beide dienen ausschließlich zur Wiederherstellung von Benutzereinstellungen.
- Keine externen Schriftanbieter; Schriften stammen aus dem Browser/System.
- GitHub Pages verarbeitet bei der Auslieferung technische Verbindungsdaten nach den Bedingungen von GitHub. Die öffentlich verlinkte Datenschutzerklärung benennt dies.
- Die Statusdatei enthält nur öffentliche Release-Informationen (Stufe, Versionsbezeichnung, Zeitpunkt und direkte URL zu vorhandenen DMG-/ZIP-Dateien). Sie wird täglich aktualisiert und führt die jeweils neueste Final- und Beta-Version getrennt. Der Status zeigt immer die zeitlich neueste veröffentlichte Version, also gegebenenfalls eine Beta.
- Nur öffentliche, synthetische oder eindeutig freigegebene Projektbilder und Inhalte verwenden.

## Aktueller Stand der Startseiten und Sammlungen (28. Oktober 2026)

- Die englische und deutsche Startseite zeigen derzeit **15 Projekt- und Sammlungskarten**. Jede Kartenkategorie besitzt einen passenden Filter; für die beiden Sammlungen `Enigma-Plugins` und `LG-G5-Apps` heißen die Filter **Collection** beziehungsweise **Sammlung**. Der bestehende visuelle Stil und die Filtermechanik bleiben verbindlich erhalten.
- Sammlungseinträge und zweisprachige Detailseiten werden für Ordnerprojekte durch `scripts/sync-collections.cjs` und die Daten unter `collections/` betreut. Bestehende individuelle App-Homepages und ihre Skripte dürfen dadurch nicht umgestaltet werden.
- Unter `LG-G5-Apps` sind **G5 System Monitor** und **G5 TV Launcher** eingetragen. Die Launcher-Detailseiten zeigen oben das originale App-Icon, darunter drei vergrößerbare Screenshots (Übersicht, Favoriten, Eingänge) **vor** der Feature-Liste; diese Reihenfolge ist auch im Generator hinterlegt.
- Die zweisprachigen BoxSystemInfo-Sammlungsseiten zeigen zehn Hauptfunktionen im bestehenden Kachelstil und verlinken auf die vollständigen GitHub-Listen (`FEATURES.md` und `FEATURES.de.md`).
- Die e2Atlas-Detailseiten verwenden oben das App-Icon und dieselben fünf Screenshots in Deutsch und Englisch.
- **Oberste Priorität:** HTML-Struktur, Layout, Farben, Themes, Animationen, Navigation, Sprachwechsel, Downloads und automatische Aktualisierungen erhalten. Nur ausdrücklich beauftragte Inhalte gezielt ändern und sowohl statische Seiten als auch ihre zuständigen Generatoren/Quellzuordnungen konsistent halten.

## Abschnittsanimation: Ursache, Korrektur und Prüfvorgabe (28. Oktober 2026)

- **Symptom:** Auf mehreren App- und Sammlungsseiten (unter anderem NZBPort, Enigma-Plugins und LG G5 Apps) fehlte der leuchtende Punkt, der entlang der Abschnittstrennlinien abwechselnd von links nach rechts und zurück läuft. Auf e2Atlas funktionierte er.
- **Ursache:** Die Animation war in `assets/app-home-bridge.css` definiert, doch diese Datei wurde auf den betroffenen statischen HTML-Seiten nicht eingebunden. Bei früheren Anpassungen wurde dieser visuelle Effekt nicht seitenübergreifend überprüft.
- **Korrektur:** Die relevanten Animationsregeln wurden in `assets/section-dot-animation.css` bereitgestellt. Betroffene Seiten laden sie direkt oder über `assets/static-app.js` nach. Der Generator `scripts/sync-collections.cjs` berücksichtigt die Einbindung bei neu erzeugten Sammlungsseiten. e2Atlas wird vom dynamischen Nachladen ausgenommen, da der Effekt dort schon vorhanden war.
- **Ergebnis:** Der Nutzer hat bestätigt, dass die Animation wieder auf allen Seiten funktioniert. HTML-/JavaScript-Syntaxprüfungen allein gelten ausdrücklich **nicht** als visueller Funktionstest.
- **Verbindliche Regel:** Das vorhandene Design einschließlich Abschnittsanimationen, Bewegungsrichtung, Übergängen, Hover-Effekten, Abständen und Themes hat oberste Priorität. Bei jeder relevanten Änderung deutsche und englische Seiten sowie unterschiedliche Seitentypen gegen eine funktionierende Referenz vergleichen. CSS-Einbindungen und Generator-Ausgaben prüfen; visuelle/browserbasierte Tests nicht als durchgeführt behaupten, wenn nur Quelltext geprüft wurde. Keine ungefragten Layout- oder Animationsumbauten.

## Verbindliche Prüfroutine für GitHub-Projekt-Watch (13. November 2026)

Bei jeder planmäßigen Prüfung diese Schritte in gleicher Reihenfolge durchführen und im Ergebnis nachweisbar unterscheiden:

1. Öffentliche Repositories und Änderungen seit dem letzten Prüflauf ermitteln; neue Repositories nicht ohne Freigabe in Profil oder Portfolio aufnehmen.
2. Neue Final- und Beta-Releases einschließlich Veröffentlichungsdatum, Download-Assets und SHA256-Links prüfen. Release-Auswahl auch mit Testfällen für vertauschte API-Reihenfolge, ältere Beta und neuere Final sowie fehlende Releases überprüfen.
3. `release-status.json`, eingebettete Daten in `assets/app-detail.js`, DE/EN-Startseiten und Detailseiten sowie beide Profil-READMEs miteinander abgleichen; Sammlungen und Unterprojekte getrennt behandeln. Bei Downloads Beschriftung, tatsächlichen Dateityp und Ziel sowie die Zuordnung zum jeweiligen Projekt in beiden Sprachen prüfen; erreichbare URLs allein belegen nicht die richtige Zuordnung. Ohne JavaScript muss bei versionsabhängigen App-Downloads der sprachlich passende Link auf alle GitHub-Releases funktionieren; die aktuellen Final-/Beta-Direktlinks und verfügbaren Prüfsummen erst nach erfolgreichem Laden der Release-Daten prüfen. Ein fehlender Direktdownload im statischen HTML ist dann kein Fehler. Sammlungsdateien bleiben davon unberührt. Insbesondere bei ChatGPT Pets den Link mit `spritesheetPath` im jeweiligen `pet.json` abgleichen: Ein Sprite-Sheet ist eine Bilddatei und darf nicht als IPK bezeichnet werden. Auch die Auswahl im zuständigen Generator und die erzeugten Sammlungsdaten prüfen, damit eine spätere Synchronisierung keine falschen Links oder Beschriftungen wiederherstellt.
4. Tatsächliche GitHub-Actions-Läufe (Release-Sync, Seitenprüfung, Cache-Prüfung, Datenschutzprüfung und Pages-Deployment), einschließlich Failed/Cancelled, sowie bei Auffälligkeiten Job-Logs kontrollieren. Ein grüner Workflow ersetzt keine inhaltliche Datenprüfung.
5. Bereits dokumentierte Befunde mit dem vorherigen Stand vergleichen und nach Status behandeln: Neue bestätigte Fehler sofort melden; bekannte, noch offene Fehler bei **jeder Prüfung erneut melden**, bis ihre Behebung nachgewiesen ist; behobene Fehler nicht erneut melden, solange sie nicht wieder auftreten; unbestätigte Verdachtsfälle ausdrücklich als unbestätigt kennzeichnen. Offene Fehler dürfen niemals durch die Formulierung „nicht erneut als neu melden“ aus dem Bericht verschwinden.
6. Alle öffentlichen HTML-Dateien zusätzlich auf Seitentitel, normale Meta-Beschreibung, Open-Graph- und Twitter-Beschreibungen, Bild-URLs und Bild-Alt-Texte prüfen. Bei den Vorschau-Bildern doppelte URL-Präfixe, falsche Projektzuordnungen und tatsächliche Erreichbarkeit bzw. Dateityp kontrollieren; eine HTTP-Prüfung ersetzt keinen gerenderten Share-Client-Test. Sitemap mit allen DE/EN-Projekt-, Sammlungs- und Technikseiten abgleichen; Sammlungseinträge in Statusdaten, eingebetteten Daten und Anzeige getrennt von Einzelreleases prüfen. Statische und dynamische Sprachbeschriftungen sowie Versionsangaben im Fließtext abgleichen. Auch reine Darstellungs- oder Metadatenfehler ausdrücklich als offene Befunde mit möglichem Korrekturbedarf nennen.
7. Für jeden Prüfschritt festhalten: bestanden, Fehler bestätigt oder nicht geprüft (mit Grund). Keine pauschale Erfolgsmeldung bei unvollständiger Prüfung. Keine Änderungen, Commits oder Workflow-Auslösungen ohne ausdrückliche Zustimmung.

Diese Prüfroutine ergänzt die bestehenden Idempotenz-, Datenschutz- und Veröffentlichungsvorgaben; sie ersetzt sie nicht.

## Release-Auswahl nach Veröffentlichungsdatum (13. November 2026)

- In `.github/workflows/refresh-release-status.yml` werden öffentliche Releases vor der Auswahl von Final und Beta ausdrücklich absteigend nach `published_at` (Fallback `created_at`) sortiert. Damit hängen `final`, `beta` und die bevorzugte Version nicht mehr von der Reihenfolge der GitHub-API-Antwort ab.
- Die Änderung betrifft ausschließlich die Release-Auswahl; Statusformat, Download-Asset-Erkennung, Sammlungslogik, Profil-Synchronisierung und Darstellung bleiben unverändert.
- Die Codeänderung wurde auf GitHub veröffentlicht. Ein erfolgreicher Actions-Lauf und die Übernahme eines künftig neu erscheinenden Releases sind damit noch nicht nachgewiesen; diese Prüfung bleibt erforderlich.

## Release-Synchronisierung: reparierter Stand und nächste Kontrolle (30. Oktober 2026)

- **Ausgangslage:** Der GitHub-Projekt-Watch meldete veraltete HTML-Versionen/Bögen, fehlende SHA256-Links und einen unzutreffenden Final-Status der Sammlung Enigma-Plugins. Die zentrale `release-status.json` war bei e2Atlas, FileAtlas und ThermalAtlas bereits aktueller als einzelne statische App-Seiten und Startseiten-Badges.
- **Behobene Versionseinträge:** Die englischen und deutschen App-Detailseiten sowie Startseiten-Badges wurden auf e2Atlas Final `v1.0.0-final`, FileAtlas Final `v1.11.0` und ThermalAtlas Final `v1.2.0` abgeglichen. `scripts/sync-static-releases.cjs` wird künftig aus `.github/workflows/refresh-release-status.yml` aufgerufen, um bestehende statische Release-Badges, Detailseiten-Release-Blöcke und Downloads aus `release-status.json` nachzuführen. Die Startseitenpfade sind für EN und DE getrennt behandelt; bei der deutschen Sprache bleibt `Entwicklung` lokalisiert.
- **Prüfsummen:** Die Asset-Erkennung im Release-Workflow akzeptiert SHA256-/Checksum-Dateinamen auch mit Versionssuffix (z. B. `SHA256SUMS.txt` und `SHA256SUMS-0.2.txt`). In `release-status.json` sind die zuvor fehlenden Links zu FileAtlas `v1.11.0` und NZBPort `v0.2` enthalten. `assets/static-app.js` berücksichtigt beim dynamischen Rendern jetzt auch SHA256- und IPK-Links, damit sie nicht nach dem Laden verschwinden.
- **Sammlungen:** `release-status.json` führt `Enigma-Plugins` mit `stage: "Collection"`, ohne eine Plugin-Version als Sammlungsrelease auszugeben. BoxSystemInfo bleibt in `items.BoxSystemInfo` mit eigenem Release-Status erhalten. Die Profil-READMEs bezeichnen die Sammlungen weiterhin als Collection/Sammlung.
- **Abnahme am 30.10.2026:** Die betroffenen Dateien und Skripte wurden erneut über GitHub kontrolliert; die Release-Synchronisierung (Lauf `41027075533`), die Cache-Validierung (Lauf `41027396595`) sowie spätere Pages-Veröffentlichungen (u. a. Lauf `41027504476`) waren erfolgreich. Die tatsächliche Aktualisierung beim **nächsten neuen Release** ist noch ein offener Praxistest, kein bereits bewiesenes Ergebnis.
- **Historische Fehlmeldungen:** Lauf `41026974111` scheiterte, weil der Workflow vor dem neuen Skript `scripts/sync-static-releases.cjs` veröffentlicht wurde (`MODULE_NOT_FOUND`); späterer Synchronisierungslauf erfolgreich. Pages-Lauf `41027267530` scheiterte wegen gleichzeitiger Deployments; spätere Veröffentlichung erfolgreich. Diese historischen Failed-Meldungen allein bedeuten keinen aktuell defekten Stand. Künftig abhängige Dateien und Workflow-Anpassungen zusammen veröffentlichen bzw. in richtiger Reihenfolge bereitstellen und **sämtliche** relevanten Läufe inklusive Failed/Cancelled prüfen.
- **Bei der nächsten planmäßigen Prüfung:** Neue Beta-/Final-Releases mit `release-status.json`, dem eingebetteten Status in `assets/app-detail.js`, EN/DE-Startseiten-Badges, EN/DE-App-Detailseiten und Download-/SHA256-Links vergleichen. Bei Sammlungen die Trennung von Collection und Unterprojekt prüfen; anschließend Release-Sync, Cache-Prüfung, Privacy Check und Pages-Deployment samt Fehlerprotokollen auswerten. Keine Erfolgsgarantie vor dem praktischen Wiederholungstest.
- **Unverändert lassen:** Homepage-Design, HTML-Anordnung außerhalb der Release-Elemente, drei Themes, Navigation, Abschnittsanimationen, Bilder und sonstige Features. Keine generelle Neugestaltung und keine ungefragten Workflow-Umbauten.

## Verbindliche Regressionstests für automatische Synchronisierung (30. Oktober 2026)

- **Fehlerursache und Lehre:** Bei der Umstellung von Enigma-Plugins auf `Collection` wurde `BoxSystemInfo` zunächst korrekt als Unterprojekt gespeichert, jedoch durch eine spätere Synchronisierung erneut als `Collection` verschachtelt. Die erste Prüfung kontrollierte das Vorhandensein der gewünschten Struktur, aber nicht ihre **Idempotenz** bei erneuter Ausführung. Der GitHub-Projekt-Watch entdeckte diese Abweichung nachträglich. Dieser Prüffehler darf sich nicht wiederholen.
- **Pflichttest bei jeder Änderung an Generatoren, Release-/Profil- oder Sammlungs-Synchronisierung:** Eingaben und erwartete Ausgabe definieren; das betroffene Skript mit denselben Daten **mindestens zweimal** nacheinander in einer Testumgebung ausführen und beide Ausgaben vergleichen. Der zweite Lauf darf weder weitere Verschachtelungen noch ungewollte Änderungen, doppelte Einträge oder veraltete Werte erzeugen (Idempotenz). Nur Syntax- und Erfolgsstatusprüfungen reichen nicht aus.
- **Strukturelle Assertions:** Bei Enigma-Plugins muss `stage === "Collection"` gelten, `items.BoxSystemInfo.stage` den tatsächlichen Plugin-Status enthalten und `items.BoxSystemInfo.items` **nicht** existieren. Dasselbe Prinzip für andere Sammlungen und deren Unterprojekte anwenden; Versions-/Release-Metadaten dürfen niemals zu einem falschen Sammlungsstatus führen.
- **End-to-End-Prüfung:** `release-status.json`, den eingebetteten Status in `assets/app-detail.js`, alle betroffenen englischen/deutschen statischen Detailseiten und Startseiten-Badges, Download-/SHA256-Links sowie den GitHub-Profilstatus gegenseitig abgleichen. Relevante erfolgreiche **und fehlgeschlagene** GitHub-Actions-Jobs samt Logs kontrollieren. Bei jedem nächsten neuen Release besonders die automatische Übernahme überprüfen.
- **Veröffentlichungssicherheit:** Abhängige Skripte und Workflow-Änderungen konsistent bereitstellen und nach Möglichkeit zusammengehörige Anpassungen in einem Commit bündeln, damit weder fehlende Skriptdateien noch konkurrierende Pages-Deployments entstehen. Bei jeder Prüfung festhalten, **was tatsächlich getestet wurde**; eine erfolgreiche Veröffentlichung nicht mit vollständiger Funktions- oder Idempotenzprüfung gleichsetzen.
- **Nicht verändern:** Vorhandene Homepage-Optik, drei Themes, Animationen, Navigation und App-spezifische Seitenarchitektur dürfen durch technische Synchronisierungsfixes nicht umgebaut werden.

## Animationspause: Doppelter Klick-Handler auf Startseiten (30. Oktober 2026)

- **Beobachtung und Bestätigung:** Auf der englischen und deutschen Index-Startseite lief die Animation nach einem Klick auf „Pausieren“ weiter beziehungsweise erforderte einen Reload. Auf App-Detailseiten reagierte derselbe Schalter sofort. Nach der Korrektur hat der Nutzer ausdrücklich bestätigt: **„Funktioniert jetzt.“**
- **Ursache:** `assets/static-app.js` registrierte einen Klick-Handler für `[data-motion-toggle]` und speicherte die Pausenpräferenz unter `portfolio-motion-paused` in `localStorage`. Zusätzlich behandelten Inline-Skripte in `index.html` und `de/index.html` denselben Klick nochmals und invertierten `document.documentElement.dataset.motionPaused` ein zweites Mal. Die beiden Handler hoben den unmittelbaren Zustandswechsel gegenseitig auf; ein Reload stellte den gespeicherten Zustand wieder her.
- **Korrektur:** Nur die doppelte Umschaltung in den beiden Inline-Startseitenskripten entfernt. Die zentrale Steuerung in `assets/static-app.js` bleibt für das Umschalten und Speichern zuständig. App-Seiten, Themes, Abschnittsanimation und Layout nicht umgestaltet.
- **Verbindliche Testregel:** Bei UI-Schaltern **sämtliche** Handler (Inline-Skripte, gemeinsame und app-spezifische JS-Dateien, Listener auf Elementen und Dokument) und deren Wechselwirkungen suchen. Nicht nur Einzelmodule isoliert testen. Auf echten EN/DE-Startseiten und unterschiedlichen App-Seitentypen **ohne Reload** die Folge „pausieren → sichtbar angehalten → fortsetzen → sichtbar animiert“ prüfen; zusätzlich Reload, Navigation, `localStorage`, Themes und Bedienung mit Tastatur kontrollieren. Neue App-Seiten dürfen keinen zweiten Listener für dieselbe Zustandsänderung hinzufügen.
- **Grenze früherer Prüfung:** Ein isolierter Chromium-/Playwright-Teiltest hatte die vollständige echte Startseite nicht geladen und konnte den konkurrierenden Inline-Handler deshalb nicht erfassen. Solch ein Teiltest ist **kein** bestandener Browser-End-to-End-Test. Unzugängliche Live-Website und nicht ausgeführte Browserprüfungen ausdrücklich benennen; erfolgreiches GitHub Pages Deployment ersetzt weder realen Bedien- noch visuellen Test.

## Seiten- und Zuordnungsprüfung (30. Oktober 2026)

- `scripts/check-app-pages.mjs` liest Projektkarten aus beiden Startseiten, statt eine feste Anzahl von Apps vorzugeben. Aktuell prüft es 15 Karten und 30 zugehörige EN-/DE-Seiten; neue Karten im bestehenden HTML-Format werden automatisch einbezogen.
- Die Prüfung kontrolliert unter anderem Sprachvarianten, grundlegende Seitenstruktur, gemeinsame Styles, Themes, `static-app.js`, den Animationsschalter und Repository-/Release-Zuordnungen. Als Collection gekennzeichnete Karten werden bei den App-spezifischen Release-Zuordnungen gesondert behandelt. Neue Projekte müssen weiterhin vollständig eingerichtet werden; die Prüfung ergänzt keine Einträge selbst.
- `.github/workflows/check-app-pages.yml` führt die Prüfung bei relevanten Pushes auf `main` und manuell aus. Der Workflow prüft nur und verändert keine Dateien. GitHub-Actions-Lauf `41036614676` war erfolgreich; auch der Privacy-Check und die Pages-Veröffentlichung waren erfolgreich.
- Lokal wurde zusätzlich eine fiktive neue Karte ohne Zuordnung eingefügt: Die Prüfung meldete die fehlende Zuordnung. Dies ist eine Strukturprüfung, kein visueller Browser-, Download- oder vollständiger Release-Funktionstest.

## Pflege- und Prüfablauf

1. Englische und deutsche Inhalte, Links, Handbücher und Downloads inhaltlich gleichwertig aktualisieren.
2. Öffentliche Quellen für Projektfakten prüfen; keine Angaben erfinden.
3. Bei relevanten HTML-, CSS- oder JavaScript-Änderungen die zentrale Cache-Version bei Bedarf gezielt erhöhen und die Referenzen konsistent halten; der Validierungsworkflow darf keinen zweiten Commit oder Pages-Build erzeugen.
4. Bei erneuten Cache-, Lade- oder Theme-Problemen `CACHE_BUSTING_PLAN.md` als Diagnose- und Prüfnotiz verwenden; keine zusätzliche automatische Umschreibung aller Seiten einführen.
5. `bash scripts/privacy-check.sh` und `git diff --check` ausführen.
6. Texte, Bilder, Ziel-URLs sowie Desktop- und Mobilansicht manuell prüfen.
7. GitHub Pages auf `main` und `/(root)` in den Repository-Einstellungen kontrollieren, wenn die Auslieferung geändert wurde.
8. Bei einem neuen öffentlichen Projekt die Repository-Zuordnung im Status-Workflow ergänzen und prüfen, dass das Badge auf der Übersicht erscheint.

Bei größeren Änderungen an Struktur, Datenschutz oder Veröffentlichung dieses Dokument und `NEXT_STEPS.md` aktualisieren.

## Ergänzung vom 11. Dezember 2026: NZBPort Downloader

- Die Startseiten zeigen **16 Projekt- und Sammlungskarten**. NZBPort Downloader ist ein eigenes Projekt neben NZBPort, mit zweisprachiger App- und Technikseite unter `nzbport-downloader`.
- Die App lädt direkt per NNTP über TLS. Die öffentlichen Release-Daten stammen aus `Schrotty74/NZBPort-Downloader`; das bisherige NZBPort behält seine eigenen Seiten und Release-Daten.

## Ergänzung vom 11. Dezember 2026: TunerAtlas

- Die Portfolio-Startseiten zeigen **17 Projekt- und Sammlungskarten**. TunerAtlas ist mit eigener App- und Technikseite auf Deutsch und Englisch unter `tuneratlas` aufgeführt. Die Release-Daten stammen aus `Schrotty74/TunerAtlas`.
