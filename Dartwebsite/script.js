/* =========================================================
   Darts-WM – Skript
   1. Einstellungen
   2. Daten (WM 2026/27: Auslosung, Spielplan, Spieler, Rangliste, Sieger)
   3. Hilfsfunktionen
   4. Spielplan (Startseite) inkl. Suche
   5. Turnierbaum
   6. Weltrangliste & Siegerhistorie
   7. Spielerprofil
   8. Menü, Ansichten & Start
   ========================================================= */
"use strict";

/* ---------- 1. Einstellungen ---------- */
const CONFIG = {
  apiUrl: null,
  refreshMs: 15000,
  daysBefore: 7,
  daysAfter: 7,
  dataStand: "18.12.2026, abends"
};

/* Angaben für das Impressum – hier eintragen (Pflichtangaben nach § 5 DDG).
   Leere Felder erscheinen auf der Seite gelb markiert als "bitte eintragen". */
const IMPRINT = {
  name: "David Schaffrath",        // vollständiger Vor- und Nachname
  street: "Ostpreußenallee",      // Straße und Hausnummer
  city: "41539 Dormagen",        // PLZ und Ort
  email: "d.schaffrath09@gmail.com",       // E-Mail-Adresse
  phone: ""        // Telefon (optional)
};

/* ---------- 2. Daten ---------- */

const COUNTRY = {
  gbeng: "England", gbsct: "Schottland", gbwls: "Wales", gbnir: "Nordirland",
  de: "Deutschland", nl: "Niederlande", be: "Belgien", ie: "Irland", pl: "Polen",
  cz: "Tschechien", se: "Schweden", lv: "Lettland", lt: "Litauen", at: "Österreich",
  es: "Spanien", au: "Australien", nz: "Neuseeland", us: "USA", ca: "Kanada",
  za: "Südafrika", hu: "Ungarn", cn: "China", in: "Indien", ph: "Philippinen",
  jp: "Japan", hk: "Hongkong", no: "Norwegen", mo: "Macau", tr: "Türkei",
  ar: "Argentinien", ke: "Kenia", pt: "Portugal", fr: "Frankreich"
};

/* Zusatzbegriffe für die Suche (Adjektive, englische Namen) */
const NATION_TERMS = {
  gbeng: "englisch england", gbsct: "schottisch schottland scotland", gbwls: "walisisch wales",
  gbnir: "nordirisch nordirland northern ireland", de: "deutsch germany", nl: "niederländisch holland dutch netherlands",
  be: "belgisch belgium", ie: "irisch ireland", pl: "polnisch poland", cz: "tschechisch czech",
  se: "schwedisch sweden", lv: "lettisch latvia", lt: "litauisch lithuania", at: "österreichisch austria",
  es: "spanisch spain", au: "australisch australia", nz: "neuseeländisch new zealand",
  us: "amerikanisch amerika vereinigte staaten", ca: "kanadisch canada", za: "südafrikanisch south africa",
  hu: "ungarisch hungary", cn: "chinesisch", in: "indisch india", ph: "philippinisch philippines",
  jp: "japanisch", hk: "hong kong", no: "norwegisch norway", mo: "macao", tr: "türkisch turkey",
  ar: "argentinisch argentina", ke: "kenianisch kenya", pt: "portugiesisch"
};

/* Auslosung 1. Runde in Reihenfolge des Turnierbaums: "Name|Länderkürzel".
   Je zwei untereinander stehende Partien treffen in Runde 2 aufeinander. */
const DRAW_TEXT = `
Luke Littler|gbeng ; Christian Kist|nl
Maik Kuivenhoven|nl ; Adam Sevada|us
Joe Cullen|gbeng ; Tommy Morris|gbeng
Scott Williams|gbeng ; Jeffrey de Zwaan|nl
Chris Dobey|gbeng ; Cor Dekker|no
Ian White|gbeng ; Kam Weng Cheng|mo
Kevin Doets|nl ; Dawid Herberg|pl
Connor Scutt|gbeng ; Carl Wilson|gbeng
James Wade|gbeng ; Beau Greaves|gbeng
Gabriel Clemens|de ; Mal Cuming|au
Cameron Menzies|gbsct ; Jack Drayton|gbeng
Jeffrey de Graaf|se ; David Fidler|cz
Nathan Aspinall|gbeng ; Jimmy van Schie|nl
Callan Rydz|gbeng ; Kaya Baysal|tr
Rob Cross|gbeng ; Derek Coulson|gbwls
Ricardo Pietreczko|de ; Daniel Klose|de
Luke Humphries|gbeng ; Owen Bates|gbeng
Bradley Brooks|gbeng ; Paul Krohne|de
William O'Connor|ie ; Lihao Wen|cn
Ritchie Edhouse|gbeng ; Darius Labanauskas|lt
Josh Rock|gbnir ; Adam Gawlas|cz
James Hurrell|gbeng ; Charlie Manby|gbeng
Jermaine Wattimena|nl ; Jesus Salate|ar
Ricky Evans|gbeng ; Darryl Pilgrim|gbeng
Jonny Clayton|gbwls ; Joe Hunt|gbeng
Cristo Reyes|es ; Archie Self|gbeng
Andrew Gilding|gbeng ; Lok Yin Lee|hk
Kim Huybrechts|be ; Haruki Muramatsu|jp
Martin Schindler|de ; Mario Vandenbogaerde|be
Karel Sedlacek|cz ; David Munyua|ke
Krzysztof Ratajski|pl ; Jim Long|ca
Sebastian Bialecki|pl ; Christian Perez|ph
Gian van Veen|nl ; Fred Krueger|us
Peter Wright|gbsct ; Henry Coates|gbeng
Daryl Gurney|gbnir ; Andras Borbely|hu
Mensur Suljovic|at ; Stef Kosters|nl
Danny Noppert|nl ; Brayden Hall|ca
Justin Hood|gbeng ; Daniel Larsson|se
Gary Anderson|gbsct ; Jurjen van der Velde|nl
Michael Smith|gbeng ; Brody Klinge|au
Ross Smith|gbeng ; Rusty-Jake Rodriguez|at
Rob Owen|gbwls ; David Cameron|ca
Niels Zonneveld|nl ; Gary Mawson|us
Madars Razma|lv ; Paolo Nebrida|ph
Stephen Bunting|gbeng ; Motomu Sakai|jp
Lukas Wenig|de ; Vicky Pruim|se
Dirk van Duijvenbode|nl ; Rudie van Staden|za
Raymond van Barneveld|nl ; Gemma Hayter|gbeng
Gerwyn Price|gbwls ; Raymond Smith|au
Alan Soutar|gbsct ; Alexander Merkx|nl
Niko Springer|de ; Tom Bissell|gbeng
Brendan Dolan|gbnir ; Ryuta Arihara|jp
Ryan Searle|gbeng ; Tom Sykes|gbeng
Mickey Mansell|gbnir ; Cam Crabtree|gbeng
Luke Woodhouse|gbeng ; Ben Robb|nz
Richard Veenstra|nl ; Man Lok Leung|hk
Michael van Gerwen|nl ; Jose Marques|pt
Keane Barry|ie ; Fallon Sherrock|gbeng
Ryan Joyce|gbeng ; Leon Weber|de
Mike De Decker|be ; Nitin Kumar|in
Wessel Nijman|nl ; Jamai van den Herik|nl
Max Hopp|de ; Greg Ritchie|gbsct
Damon Heta|au ; Anton Ostlund|se
Dave Chisnall|gbeng ; Lisa Ashton|gbeng
`;

/* Spielplan 1. Runde: Datum, N = Nachmittagssession (Beginn 13:30), A = Abendsession (Beginn 20:00),
   danach die Spieler 1 der Partien in Spielreihenfolge. Zeiten in deutscher Zeit (MEZ).
   Die Uhrzeit der einzelnen Partie ist nur ungefähr geplant (Quelle: darts1.de): die erste Partie einer Session
   beginnt ca. 15 Minuten nach Sessionbeginn, jede weitere ca. eine Stunde nach der vorigen
   (also ca. 13:45 / 14:45 / 15:45 / 16:45 bzw. 20:15 / 21:15 / 22:15 / 23:15). */
const SCHEDULE_TEXT = `
2026-12-11 A: Joe Cullen, Max Hopp, Luke Littler, Jeffrey de Graaf
2026-12-12 N: Scott Williams, Cameron Menzies, Callan Rydz, Wessel Nijman
2026-12-12 A: Maik Kuivenhoven, Niels Zonneveld, James Wade, Gabriel Clemens
2026-12-13 N: Ian White, Connor Scutt, Andrew Gilding, Chris Dobey
2026-12-13 A: Madars Razma, Lukas Wenig, Gian van Veen, Gary Anderson
2026-12-14 A: Kim Huybrechts, Rob Cross, Ross Smith, Michael Smith
2026-12-15 N: Justin Hood, Daryl Gurney, Alan Soutar, Ryan Searle
2026-12-15 A: Cristo Reyes, James Hurrell, Jonny Clayton, Damon Heta
2026-12-16 N: Sebastian Bialecki, Rob Owen, Kevin Doets, Josh Rock
2026-12-16 A: Karel Sedlacek, Raymond van Barneveld, Luke Humphries, Niko Springer
2026-12-17 N: Mensur Suljovic, Ritchie Edhouse, Dirk van Duijvenbode, Stephen Bunting
2026-12-17 A: Bradley Brooks, Jermaine Wattimena, Gerwyn Price, Ricky Evans
2026-12-18 N: Brendan Dolan, Ryan Joyce, Peter Wright, Martin Schindler
2026-12-18 A: Mickey Mansell, Keane Barry, Michael van Gerwen, William O'Connor
2026-12-19 N: Richard Veenstra, Dave Chisnall, Krzysztof Ratajski, Danny Noppert
2026-12-19 A: Mike De Decker, Ricardo Pietreczko, Nathan Aspinall, Luke Woodhouse
`;

/* Spielplan 2. Runde: Partie-Nummer im Turnierbaum (2. Runde) in Spielreihenfolge.
   Nummer k = Sieger der 1.-Runden-Partien 2k-1 und 2k. Quelle: darts1.de; ab dem 21.12. kann sich die
   Reihenfolge innerhalb eines Spieltags noch ändern. */
const SCHEDULE2_TEXT = `
2026-12-20 N: 3, 14, 6, 2
2026-12-20 A: 4, 5, 1, 12
2026-12-21 N: 8, 11, 9, 13
2026-12-21 A: 7, 10, 15, 16
2026-12-22 N: 20, 23, 18, 19
2026-12-22 A: 21, 24, 17, 22
2026-12-23 N: 32, 29, 30, 28
2026-12-23 A: 31, 27, 25, 26
`;

/* Bekannte Ergebnisse (Schlüssel = Spieler 1 der Partie), Stand 18.12.2026, abends.
   sets = gewonnene Sätze. stats: avg = Average, doubles = Doppelquote in %, legsWon = gewonnene Legs
   (je Spieler 1 / Spieler 2; null = nicht bekannt). Fehlt "stats", ist keine Statistik eingetragen. */
const RESULTS = {
  /* Freitag, 11.12. – Abendsession */
  "Joe Cullen":           { sets: [3, 1], stats: { avg: [96.93, 91.48] } },
  "Max Hopp":             { sets: [3, 2], stats: { avg: [97.73, 93.94] } },
  "Luke Littler":         { sets: [3, 0], stats: { avg: [101.1, 91.75] } },
  "Jeffrey de Graaf":     { sets: [3, 0] },
  /* Samstag, 12.12. */
  "Scott Williams":       { sets: [3, 0] },
  "Cameron Menzies":      { sets: [0, 3] },
  "Callan Rydz":          { sets: [3, 0] },
  "Wessel Nijman":        { sets: [3, 2] },
  "Maik Kuivenhoven":     { sets: [2, 3] },
  "Niels Zonneveld":      { sets: [3, 0] },
  "James Wade":           { sets: [0, 3] },
  "Gabriel Clemens":      { sets: [3, 2] },
  /* Sonntag, 13.12. */
  "Ian White":            { sets: [3, 0] },
  "Connor Scutt":         { sets: [3, 1], stats: { avg: [100.10, null] } },
  "Andrew Gilding":       { sets: [3, 0] },
  "Chris Dobey":          { sets: [2, 3] },
  "Madars Razma":         { sets: [1, 3] },
  "Lukas Wenig":          { sets: [3, 0] },
  "Gian van Veen":        { sets: [3, 0] },
  "Gary Anderson":        { sets: [3, 0] },
  /* Montag, 14.12. */
  "Kim Huybrechts":       { sets: [0, 3], stats: { avg: [86.93, null] } },
  "Rob Cross":            { sets: [3, 0] },
  "Ross Smith":           { sets: [3, 1] },
  "Michael Smith":        { sets: [3, 0], stats: { avg: [105.98, null], doubles: [56.25, null], legsWon: [9, 1] } },
  /* Dienstag, 15.12. */
  "Justin Hood":          { sets: [3, 1], stats: { avg: [93.60, 86.80], legsWon: [9, 5] } },
  "Daryl Gurney":         { sets: [3, 0], stats: { avg: [88.41, 82.90], legsWon: [9, 2] } },
  "Alan Soutar":          { sets: [3, 0], stats: { avg: [96.69, 89.03], legsWon: [9, 6] } },
  "Ryan Searle":          { sets: [3, 2], stats: { avg: [95.96, 100.30], legsWon: [14, 11] } },
  "Cristo Reyes":         { sets: [1, 3] },
  "James Hurrell":        { sets: [2, 3] },
  "Jonny Clayton":        { sets: [2, 3], stats: { avg: [93.82, 87.45] } },
  "Damon Heta":           { sets: [3, 2] },
  /* Mittwoch, 16.12. */
  "Sebastian Bialecki":   { sets: [1, 3] },
  "Rob Owen":             { sets: [3, 0] },
  "Kevin Doets":          { sets: [3, 0] },
  "Josh Rock":            { sets: [1, 3] },
  "Karel Sedlacek":       { sets: [3, 0] },
  "Raymond van Barneveld":{ sets: [3, 1] },
  "Luke Humphries":       { sets: [3, 0] },
  "Niko Springer":        { sets: [3, 2] },
  /* Donnerstag, 17.12. */
  "Mensur Suljovic":      { sets: [3, 0] },
  "Ritchie Edhouse":      { sets: [3, 1] },
  "Dirk van Duijvenbode": { sets: [3, 1] },
  "Stephen Bunting":      { sets: [3, 0] },
  "Bradley Brooks":       { sets: [3, 2] },
  "Jermaine Wattimena":   { sets: [3, 0] },
  "Gerwyn Price":         { sets: [2, 3] },
  "Ricky Evans":          { sets: [3, 0] },
  /* Freitag, 18.12. */
  "Brendan Dolan":        { sets: [2, 3] },
  "Ryan Joyce":           { sets: [3, 2] },
  "Peter Wright":         { sets: [1, 3] },
  "Martin Schindler":     { sets: [3, 1] },
  "Mickey Mansell":       { sets: [0, 3] },
  "Keane Barry":          { sets: [3, 1] }
};

/* Weltrangliste: PDC Order of Merit, Top 100 (Stand nach den Players Championship Finals, 29.11.2026)
   Rang | Name | Preisgeld in £ (Platzierungen mit gleichem Preisgeld teilen sich den Rang) */
const RANKING_TEXT = `
1|Luke Littler|2947500
2|Gian van Veen|1131250
3|Gerwyn Price|1034500
4|Luke Humphries|969500
5|Jonny Clayton|746750
6|Michael van Gerwen|684500
7|Ross Smith|682000
8|James Wade|678000
9|Nathan Aspinall|624000
10|Stephen Bunting|622750
11|Wessel Nijman|599250
12|Martin Schindler|598000
13|Josh Rock|594250
14|Ryan Searle|591000
15|Danny Noppert|577000
16|Chris Dobey|575000
17|Kevin Doets|526750
18|Gary Anderson|519500
19|Luke Woodhouse|518000
20|Jermaine Wattimena|511000
21|Krzysztof Ratajski|502750
22|Damon Heta|423750
23|Dirk van Duijvenbode|403750
24|Rob Cross|394250
25|Cameron Menzies|382500
26|Niels Zonneveld|366250
27|Ryan Joyce|365250
28|Andrew Gilding|359500
29|William O'Connor|291500
30|Niko Springer|290750
31|Daryl Gurney|284500
32|Joe Cullen|282500
33|Dave Chisnall|280250
34|Ricardo Pietreczko|227250
35|Mike De Decker|224250
36|Peter Wright|220000
37|Michael Smith|215250
38|Karel Sedlacek|205500
38|Justin Hood|205500
40|Jeffrey de Graaf|197000
41|Sebastian Bialecki|196250
42|Callan Rydz|195250
43|Gabriel Clemens|192000
44|Kim Huybrechts|189000
45|James Hurrell|181500
46|Ricky Evans|177000
47|Brendan Dolan|173250
48|Mickey Mansell|171250
49|Madars Razma|168750
50|Raymond van Barneveld|166500
51|Scott Williams|161750
52|Bradley Brooks|155250
53|Mensur Suljovic|151750
54|Keane Barry|147000
55|Connor Scutt|145750
56|Alan Soutar|144000
57|Richard Veenstra|141250
58|Ritchie Edhouse|138000
59|Ian White|137250
60|Rob Owen|135250
61|Maik Kuivenhoven|126250
62|Cristo Reyes|121250
63|Max Hopp|120250
63|Dimitri Van den Bergh|120250
65|Lukas Wenig|119500
66|Nick Kenny|116000
67|Cam Crabtree|112750
68|Martin Lukeman|110000
69|Tommy Morris|109750
70|Ryan Meikle|109250
71|Mario Vandenbogaerde|107500
72|Wesley Plaisier|103500
73|Beau Greaves|101750
74|Tom Sykes|101250
75|Thibault Tricole|92000
76|Tom Bissell|88250
77|Adam Lipscombe|81250
78|Charlie Manby|78250
79|Darryl Pilgrim|76000
80|Cor Dekker|68750
81|Christian Kist|67000
82|Dominik Grüllich|65250
83|Andy Boulton|57250
84|Joe Hunt|57000
85|Henry Coates|56750
86|Jim Long|56500
87|Darius Labanauskas|53250
88|Oskar Lukasiak|49750
89|Jimmy van Schie|46250
90|Thomas Lovely|44250
91|Alexander Merkx|42000
92|Leon Weber|41250
93|Viktor Tingström|41000
94|Shane McGuirk|39250
95|Marvin van Velzen|39000
96|Owen Bates|37500
97|Tavis Dudeney|37250
98|Adam Gawlas|37000
99|Jurjen van der Velde|35000
100|Greg Ritchie|34750
`;

/* Rang für WM-Teilnehmer, die hinter Platz 100 stehen (nur für das Profil) */
const RANK_EXTRA = {
  "Jeffrey de Zwaan": 101, "Derek Coulson": 116, "Rusty-Jake Rodriguez": 118, "Anton Ostlund": 131,
  "Daniel Klose": 135, "Paolo Nebrida": 138, "Paul Krohne": 145, "Archie Self": 151,
  "Adam Sevada": 158, "Lisa Ashton": 158, "Raymond Smith": 158, "Andras Borbely": 176,
  "Jamai van den Herik": 219, "Jesus Salate": 228
};

/* Nationalität von Ranglistenspielern, die nicht bei der WM sind */
const RANK_CODES = {
  "Dimitri Van den Bergh": "be", "Nick Kenny": "gbwls", "Martin Lukeman": "gbeng", "Ryan Meikle": "gbeng",
  "Wesley Plaisier": "nl", "Thibault Tricole": "fr", "Adam Lipscombe": "gbeng", "Andy Boulton": "gbsct",
  "Dominik Grüllich": "de", "Oskar Lukasiak": "pl", "Viktor Tingström": "se", "Marvin van Velzen": "nl",
  "Thomas Lovely": "gbeng", "Tavis Dudeney": "gbeng", "Shane McGuirk": "ie"
};

/* Spielerinfos: Name | Spitzname | Walk-on-Titel | Interpret | Erfolge (mit ; getrennt)
   Leere Felder = nicht bekannt bzw. nicht eingetragen. */
const PLAYER_INFO_TEXT = `
Luke Littler|The Nuke|Greenlight|Pitbull|Weltmeister 2025 und 2026; WM-Finalist 2024; UK Open, World Masters und World Matchplay 2026; Players Championship Finals 2025
Christian Kist|The Lipstick|Thunderstruck|AC/DC|BDO-Weltmeister 2012
Maik Kuivenhoven||Money for Nothing|Dire Straits|
Adam Sevada|The Reaper|Hells Bells|AC/DC|Sieger der North American Championship 2026
Joe Cullen|Rockstar|Don't Look Back in Anger|Oasis|
Tommy Morris|The Gun|Jumping All Over the World|Scooter|Sieger Players Championship 34 (2026) ohne Tour Card; Halbfinale Players Championship Finals 2026
Scott Williams|Shaggy|Golden|HUNTR/X|WM-Halbfinalist 2024
Jeffrey de Zwaan|The Black Cobra|Could You Be Loved|Bob Marley|
Chris Dobey|Hollywood|Hey Jude|The Beatles|Sieger Players Championship 32 (2026); Neun-Darter bei Players Championship 34
Cor Dekker|The Sheriff|Paradise City|Guns N' Roses|Qualifiziert über die nordeuropäische Rangliste
Ian White|Diamond|Play That Funky Music|Wild Cherry|
Kam Weng Cheng|Hak Jai|||Erster Spieler aus Macau bei der WM; Finalist der Asienmeisterschaft
Kevin Doets|Hawk Eye|Can't Stop|Red Hot Chili Peppers|Finalist Players Championship Finals 2026; Halbfinalist Grand Slam 2026
Dawid Herberg|The Big Win|||Sieger des polnischen WM-Qualifiers 2026
Connor Scutt|The Sniper|Proud Mary|Ike & Tina Turner|
Carl Wilson|Gok|||Sieger des britisch-irischen WM-Qualifiers 2026
James Wade|The Machine|I'm Still Standing|Elton John|Zehnfacher Major-Sieger; World Matchplay 2007; Sieger Australian Darts Masters 2026
Beau Greaves|Beau 'n' Arrow|Bitter Sweet Symphony|The Verve|Dreifache Weltmeisterin (WDF); 2026 dominierende Siegerin der Women's Series; erster Pro-Tour-Titel bei Players Championship 11 (2026)
Gabriel Clemens|German Giant|Wonderwall|Oasis|
Mal Cuming|The Bull|Always Look on the Bright Side of Life|Eric Idle|
Cameron Menzies|Cammy|The Glen|Levi Heron|
Jack Drayton|Bossman Jr|||Sieger Isle of Man Open 2026 (erstes WDF-Turnier); zwei Development-Tour-Titel 2026
Jeffrey de Graaf|The Rebel|Hooked on a Feeling|Blue Swede|
David Fidler|||| Sieger des tschechischen WM-Qualifiers 2026; erstes Development-Tour-Finale 2026
Nathan Aspinall|The Asp|Mr Brightside|The Killers|World-Matchplay-Sieger 2023; Zweimal WM-Halbfinale
Jimmy van Schie|The Dutch Sequoia|Thank You (Not So Bad)|Dimitri Vegas & Like Mike, Tiësto, W&W und Dido|WDF-Weltmeister 2025; Sieger WDF World Masters; mit 2,07 m größter Spieler der PDC
Callan Rydz|The Riot|Hypersonic Missiles|Sam Fender|
Kaya Baysal|Long Pockets|||Mit 16 Jahren jüngster WM-Teilnehmer; erster Türke im Ally Pally; Sieger Budapest Classic 2025 (jüngster Sieger eines WDF-Herrenturniers)
Rob Cross|Voltage|I Don't Wanna Wait|David Guetta & OneRepublic|Weltmeister 2018; zweifacher Europameister
Ricardo Pietreczko|Pikachu|Pokemon Theme|Jason Paige|
Daniel Klose|Dan The Man|Bang|Gorky Park|Zwei Challenge-Tour-Titel 2026; ehemaliger Tour Card Holder
Luke Humphries|Cool Hand Luke|I Predict a Riot|Kaiser Chiefs|Weltmeister 2024; Grand Slam 2023; World Grand Prix 2023 und 2026; Players Championship Finals 2024; World Masters 2025
Owen Bates|The Master (von der PDC nicht mehr zugelassen)|Cocoon|Catfish and the Bottlemen|
Bradley Brooks|Bamm Bamm|Booyah|Showtek|PDC-Junioren-Weltmeister 2020
Paul Krohne||Let Me Entertain You|Robbie Williams|Sieger Dutch Open (WDF), erster Deutscher mit einem Platin-Turniersieg; Qualifiziert über die DACH Super League
William O'Connor|The Magpie|Zombie|The Cranberries|
Lihao Wen|The Sword|||Sieger der PDC-China-Meisterschaft
Ritchie Edhouse|Madhouse|Our House|Madness|
Darius Labanauskas|Lucky D|Infinity|Guru Josh Project|Neun-Darter bei der WM 2022
Josh Rock|Rocky|Welcome to the Party|DJ Krissy|World-Cup-Sieger mit Nordirland
Adam Gawlas|Flawlas|Eyes Closed|Imagine Dragons|
James Hurrell|Hillbilly|Hillbilly Rock Hillbilly Roll|The Woolpackers|
Charlie Manby|Champagne|Champagne Supernova|Oasis|Sieger eines Players-Championship-Turniers 2026
Jermaine Wattimena|The Machine Gun|Bella Ciao|Hardwell & Maddix|Sieger Players Championship 27
Jesus Salate||Life Is Life|Opus|Sieger der CDLC Tour (Lateinamerika)
Ricky Evans|Rapid|Like a Prayer|Madonna|
Darryl Pilgrim|Mr P|Glad All Over|The Dave Clark Five|Challenge-Tour-Titel 2023; Tour Card über die Q-School 2025
Jonny Clayton|The Ferret|Johnny B. Goode|Chuck Berry|Masters, Premier League, World Series Finals und World Grand Prix 2021; zweimal World-Cup-Sieger mit Wales (2020, 2023); World-Matchplay-Finalist 2023
Joe Hunt|Joe Boy|Take Me Out|Franz Ferdinand|Fünf Challenge-Tour-Titel 2026
Cristo Reyes|The Spartan|Hall of Fame|The Script ft. will.i.am|Platz 1 der Pro-Tour-Qualifikation; Halbfinale Players Championship 34 (2026)
Archie Self|The Archer|Bigroom Blitz|Scooter|WDF-Junioren-Weltmeister 2024; zwei Challenge-Tour- und ein Development-Tour-Titel 2026
Andrew Gilding|Gold Finger|Gold|Spandau Ballet|
Lok Yin Lee|Dragon Boy|Immortal Legend|Eason Chan|Qualifiziert über die PDC Asian Tour
Kim Huybrechts|The Hurricane|Rock You Like a Hurricane|Scorpions|
Haruki Muramatsu|Rising Sun|Boom! Shake the Room|DJ Jazzy Jeff & The Fresh Prince|Qualifiziert über die PDC Asian Tour
Martin Schindler|The Wall|In the End|Linkin Park|Players Championship Finals 2026 (erster deutscher Major-Sieger); EM-Finalist 2026
Mario Vandenbogaerde|Super Mario|The One and Only|Chesney Hawkes|
Karel Sedlacek|Evil Charlie|The Final Countdown|Europe|
David Munyua|Why Not|Mwaki|Zerb & Sofiya Nzau|
Krzysztof Ratajski|The Polish Eagle|Whatever You Want|Status Quo|
Jim Long|The Gentleman|Shout|The Isley Brothers|
Sebastian Bialecki|The Bolt|Freaks|Timmy Trumpet & Savage|
Christian Perez|The Titan|Give Me Everything|Pitbull ft. Ne-Yo, Afrojack und Nayer|Erster PDC-Asienmeister (2022); erster Filipino mit PDC Tour Card (2023); Sieger Scottish Open 2025 (WDF)
Gian van Veen|The Giant|Astronomia|Vicetone & Tony Igy|WM-Finalist 2026; Grand-Slam-Finalist 2026; Halbfinale World Masters und World Matchplay 2026
Fred Krueger|The Nightmare|Enter Sandman|Metallica|Drei CDC-Turniersiege 2026; zweitbester Amerikaner der CDC-Rangliste
Peter Wright|Snakebite|Don't Stop the Party|Pitbull|Weltmeister 2020 und 2022
Henry Coates|The Meat|Centuries|Fall Out Boy|Sieger Players Championship 25 (2026) als Nachrücker; Development-Tour-Titel 2024 und 2026
Daryl Gurney|Superchin|Sweet Caroline|Neil Diamond|Players Championship Finals 2018; World Grand Prix 2017
Andras Borbely|||| Sieger Budapest Masters 2022; WDF-Boys-WM-Halbfinalist 2023; Sieger der Hungarian Darts Super League 2026
Mensur Suljovic|The Gentle|The Best|Tina Turner|Sieger der Champions League of Darts 2017
Stef Kosters||||Amateur; Sieger des niederländisch-belgischen WM-Qualifiers 2026
Danny Noppert|The Freeze|High Hopes|Panic! At the Disco|Viermal Halbfinale beim Grand Slam of Darts
Brayden Hall|The Bullshark|Loud|Tim Hicks|CDC-Tour-Card 2026 und Sieger von CDC-Event 6
Justin Hood|Pocket Rocket|All the Small Things|Blink-182|
Daniel Larsson||A Little Less Conversation|Elvis Presley|Qualifiziert über die nordeuropäische Rangliste
Gary Anderson|The Flying Scotsman|Jump Around|House of Pain|Weltmeister 2015 und 2016; WM-Halbfinalist 2026
Jurjen van der Velde||Crazy Crazy Nights|Kiss|
Michael Smith|Bully Boy|Shut Up & Dance|Walk the Moon|Weltmeister 2023; Junioren-Weltmeister 2013
Brody Klinge|||| Finalist Australian Darts Masters 2026 (Siege über Ross Smith, Gian van Veen und Jonny Clayton); Sieger der ADA-Rangliste 2026
Ross Smith|Smudger|Red Light Spells Danger|Billy Ocean|Europameister 2022 und 2026; World-Series-Champion
Rusty-Jake Rodriguez|RJR#3|All I Do Is Win|DJ Khaled|
Rob Owen|Stack Attack|Jumping All Over the World|Scooter|
David Cameron|Excalibur|Shoot to Thrill|AC/DC|Sieger der CDC Cross-Border Challenge 2026
Niels Zonneveld|Triple Z|The Nights|Avicii|Sieger European Tour Event 15 (2026); Finalist Players Championship 33 (2026)
Gary Mawson|The Mauler|Living in America|James Brown|Sieger des CDC Continental Cup 2026
Madars Razma|Razmatazz|Livin' on a Prayer|Bon Jovi|
Paolo Nebrida|Pow|Warriors of the World United|Manowar|
Stephen Bunting|The Bullet|Titanium|David Guetta ft. Sia|BDO-Weltmeister 2014
Motomu Sakai|The Creature|Ojamajo Carnival!!|MAHO-dou|
Lukas Wenig|Luu|Give It All|Rise Against|
Vicky Pruim|Antwerp Lightning|Waterloo|ABBA|Erster PDC-Titel bei der Women's Series 2026; Sieger Dutch Open 2001; Halbfinale BDO-Frauen-WM 2002
Dirk van Duijvenbode|Aubergenius (auch: The Titan)|Just Like You|Radical Redemption|
Rudie van Staden|Wolf|||Sieger des südafrikanischen WM-Qualifiers; mehrere Titel auf der African Continental Tour 2026
Raymond van Barneveld|Barney|Eye of the Tiger|Survivor|Fünffacher Weltmeister (4x BDO, 1x PDC)
Gemma Hayter||Show Me Love|Robin S|Finalistin Women's Series 2026 (Events 21/22); zweite WM-Teilnahme
Gerwyn Price|The Iceman|Ice Ice Baby|Vanilla Ice|Weltmeister 2021; Grand Slam of Darts 2026 (vierter Titel); Finalist World Matchplay und World Grand Prix 2026
Raymond Smith|The Guru|Guru|Spink|
Alan Soutar|Soots|Freed from Desire|Gala|
Alexander Merkx|Alexander the Great|Happy Together|Dimitri Vegas & Like Mike und Bassjackers|
Niko Springer|Meenzer Bub|Legendary|Welshly Arms|Grand-Slam-Viertelfinale 2026; Sieger Hungarian Darts Trophy 2025
Tom Bissell|The Bizzness|Show Me Love|Robin S|Tour Card direkt bei der ersten Q-School (2025); Players Championship Finals 2026
Brendan Dolan|The History Maker|I'm Shipping Up to Boston|Dropkick Murphys|
Ryuta Arihara|Robohara||| Fünf Titel auf der Asian Tour 2026
Ryan Searle|Heavy Metal|Paranoid|Black Sabbath|Mehrfacher Players-Championship-Sieger
Tom Sykes|The Castleford Tiger|||Grand-Slam-Viertelfinale 2026; Halbfinale Slovak Darts Open 2026
Mickey Mansell|Clonoe Cyclone|Maniac 99|4 Rhythm|
Cam Crabtree|Shazam|Acquiesce|Oasis|PDC-Junioren-Weltmeister 2026
Luke Woodhouse|Woody|C'est La Vie|Stereophonics|
Ben Robb|Big Rig|Remember the Name|Fort Minor|
Richard Veenstra|Flyers|Maria (I Like It Loud)|Scooter|
Man Lok Leung|Hugo|Let's Fight|Ekin Cheng|Qualifiziert über die PDC Asian Tour
Michael van Gerwen|Mighty Mike|Seven Nation Army|The White Stripes|Dreifacher Weltmeister (2014, 2017, 2019)
Jose Marques||||Sieger des Mittelmeer-Qualifiers; zweimal World Cup mit Portugal
Keane Barry|Dynamite|TNT|AC/DC|
Fallon Sherrock|The Queen of the Palace|Last Friday Night (T.G.I.F.)|Katy Perry|Erste Frau mit einem Sieg bei der PDC-WM (2020); MBE 2023
Ryan Joyce|Relentless|Tetris|Doctor Spin|
Leon Weber||||Mehrere Development-Tour-Titel 2025 und 2026
Mike De Decker|The Real Deal|Three Little Birds|Bob Marley & The Wailers|
Nitin Kumar|The Royal Bengal|Mundian To Bach Ke|Panjabi MC|
Wessel Nijman||Summer of '69|Bryan Adams|Bester Spieler der Pro Tour und der Players-Championship-Wertung 2026
Jamai van den Herik||Warriors|Imagine Dragons|Qualifiziert über die Development Tour
Max Hopp|The Maximiser|Hey Baby|DJ Ötzi|
Greg Ritchie||||Sieger beim Tour Card Holder Qualifier (letzter WM-Platz)
Damon Heta|The Heat|Dancing in the Dark|Bruce Springsteen|World-Cup-Sieger 2022 mit Australien
Anton Ostlund|One Ton|||Sieger der Nordic & Baltic Championship 2026
Dave Chisnall|Chizzy|Dizzy|Vic Reeves & The Wonder Stuff|
Lisa Ashton|The Lancashire Rose|On a Mission|Gabriella Cilmi|Vierfache Weltmeisterin; Sieger Women's World Matchplay 2025
Derek Coulson|DC|Jumping All Over the World|Scooter|Zwei Challenge-Tour-Titel 2026; mit 58 Jahren ältester Debütant
Dimitri Van den Bergh|The Dreammaker|Happy|Pharrell Williams|World Matchplay 2020; UK Open 2024; zweimal PDC-Junioren-Weltmeister (2017, 2018); WM-Halbfinalist 2023
Nick Kenny|KEN|Song 2|Blur|WDF-World-Cup-Sieger mit Wales (Team, 2019); zwei Development-Tour-Titel 2014
Martin Lukeman|Smash|Lip Up Fatty|Bad Manners|
Ryan Meikle|The Barber|||
Wesley Plaisier||Angels|Robbie Williams|Zweimal WDF World Masters (2022, 2024); Sieger Players Championship 28 (2024) ohne Tour Card
Thibault Tricole|The French Touch|||
Adam Lipscombe|Baby Boy|||
Andy Boulton|X Factor|||
Dominik Grüllich||||
Oskar Lukasiak|The Wonder Boy|||
Thomas Lovely||||
Viktor Tingström||||
Shane McGuirk|Arrow|||WDF-Weltmeister 2024
Marvin van Velzen||||
Tavis Dudeney|The Dude|||Tour Card über die Q-School 2025
Dennis Priestley|The Menace|Hellraiser|Sweet|Weltmeister 1991 (BDO) und 1994 (PDC), erster Spieler mit beiden Titeln
Phil Taylor|The Power|(I've Got) The Power|Snap!|16-facher Weltmeister (14 PDC, 2 BDO); Rücktritt nach der WM 2018
John Part|Darth Maple|Star Wars Theme|John Williams|Weltmeister 1994 (BDO) sowie 2003 und 2008 (PDC)
Adrian Lewis|Jackpot|Reach Up|Perfecto Allstarz|Weltmeister 2011 und 2012
`;

/* Siegerhistorie PDC-Weltmeisterschaft: Jahr | Name | Länderkürzel */
const HISTORY_TEXT = `
1994|Dennis Priestley|gbeng
1995|Phil Taylor|gbeng
1996|Phil Taylor|gbeng
1997|Phil Taylor|gbeng
1998|Phil Taylor|gbeng
1999|Phil Taylor|gbeng
2000|Phil Taylor|gbeng
2001|Phil Taylor|gbeng
2002|Phil Taylor|gbeng
2003|John Part|ca
2004|Phil Taylor|gbeng
2005|Phil Taylor|gbeng
2006|Phil Taylor|gbeng
2007|Raymond van Barneveld|nl
2008|John Part|ca
2009|Phil Taylor|gbeng
2010|Phil Taylor|gbeng
2011|Adrian Lewis|gbeng
2012|Adrian Lewis|gbeng
2013|Phil Taylor|gbeng
2014|Michael van Gerwen|nl
2015|Gary Anderson|gbsct
2016|Gary Anderson|gbsct
2017|Michael van Gerwen|nl
2018|Rob Cross|gbeng
2019|Michael van Gerwen|nl
2020|Peter Wright|gbsct
2021|Gerwyn Price|gbwls
2022|Peter Wright|gbsct
2023|Michael Smith|gbeng
2024|Luke Humphries|gbeng
2025|Luke Littler|gbeng
2026|Luke Littler|gbeng
`;

/* Runden und Spielmodus */
const ROUNDS = ["1. Runde", "2. Runde", "3. Runde", "4. Runde (Achtelfinale)", "Viertelfinale", "Halbfinale", "Finale"];
const FORMATS = [
  "Best of 5 Sätze (3 gewonnene Sätze)", "Best of 5 Sätze (3 gewonnene Sätze)",
  "Best of 7 Sätze (4 gewonnene Sätze)", "Best of 7 Sätze (4 gewonnene Sätze)",
  "Best of 9 Sätze (5 gewonnene Sätze)", "Best of 11 Sätze (6 gewonnene Sätze)",
  "Best of 13 Sätze (7 gewonnene Sätze)"
];

/* ---------- Daten aufbereiten ---------- */
const players = {};

function addPlayer(name, code) {
  if (!players[name]) players[name] = { name, code: code || "" };
  else if (code && !players[name].code) players[name].code = code;
}

const DRAW = DRAW_TEXT.trim().split("\n").map(line =>
  line.split(";").map(part => {
    const [name, code] = part.trim().split("|");
    addPlayer(name.trim(), (code || "").trim());
    return name.trim();
  })
);
const FIELD_NAMES = [...new Set(DRAW.flat())];
const FIELD = new Set(FIELD_NAMES);

PLAYER_INFO_TEXT.trim().split("\n").forEach(line => {
  const [name, nick, song, artist, ach] = line.split("|").map(s => s.trim());
  addPlayer(name, "");
  Object.assign(players[name], {
    nick: nick || "",
    song: song || "",
    artist: artist || "",
    ach: ach ? ach.split(";").map(s => s.trim()).filter(Boolean) : []
  });
});

const RANKING = [];
const RANK = {};
RANKING_TEXT.trim().split("\n").forEach(line => {
  const [rank, name, money] = line.split("|");
  RANKING.push({ rank: +rank, name, money: +money });
  if (!RANK[name]) RANK[name] = +rank;
});

RANKING.forEach(r => addPlayer(r.name, RANK_CODES[r.name] || ""));

const HISTORY = (() => {
  const counts = {};
  return HISTORY_TEXT.trim().split("\n").map(line => {
    const [year, name, code] = line.split("|");
    addPlayer(name, code);
    counts[name] = (counts[name] || 0) + 1;
    return { year: +year, name, code, titleNo: counts[name] };
  }).reverse();   // neueste zuerst
})();

const SESSIONS = {
  N: { time: "13:30", label: "Nachmittagssession" },
  A: { time: "20:00", label: "Abendsession" }
};
/* ungefähre Startzeit einer Partie: Sessionbeginn + 15 Min + (Reihenfolge × 60 Min) */
function approxStart(date, sess, order) {
  const t = new Date(`${date}T${SESSIONS[sess].time}:00+01:00`);
  t.setMinutes(t.getMinutes() + 15 + order * 60);
  return t.toISOString();
}
const startInfo = {};
SCHEDULE_TEXT.trim().split("\n").forEach(line => {
  const m = line.match(/^(\d{4}-\d{2}-\d{2}) ([NA]): (.+)$/);
  if (!m) return;
  m[3].split(",").map(s => s.trim()).forEach((name, i) => {
    startInfo[name] = { start: approxStart(m[1], m[2], i), sess: SESSIONS[m[2]].label, order: i };
  });
});

const SCHED2 = {};
SCHEDULE2_TEXT.trim().split("\n").forEach(line => {
  const m = line.match(/^(\d{4}-\d{2}-\d{2}) ([NA]): (.+)$/);
  if (!m) return;
  m[3].split(",").map(x => +x.trim()).forEach((num, i) => {
    SCHED2[num] = { start: approxStart(m[1], m[2], i), sess: SESSIONS[m[2]].label, order: i };
  });
});

/* Ergebnisse laden. */
async function loadResults() {
  if (CONFIG.apiUrl) {
    const res = await fetch(CONFIG.apiUrl, { cache: "no-store" });
    if (!res.ok) throw new Error("Daten konnten nicht geladen werden");
    return (await res.json()).results || {};
  }
  return RESULTS;
}

function buildMatches(results) {
  return DRAW.map(([a, b], i) => {
    const s = startInfo[a] || { start: "2026-12-11T20:00:00+01:00", sess: "", order: 0 };
    const r = results[a];
    return {
      id: "r1-" + (i + 1), num: i + 1, round: ROUNDS[0],
      start: s.start, sess: s.sess, order: s.order,
      p1: a, p2: b,
      status: r ? (r.status || "finished") : "scheduled",
      sets: r ? r.sets : [0, 0],
      legs: (r && r.legs) || [0, 0],
      stats: (r && r.stats) || null
    };
  });
}

/* ---------- 3. Hilfsfunktionen ---------- */
const $ = id => document.getElementById(id);
const TZ = "Europe/Berlin";

let matches = [];
let selectedKey = null;
let activeFilter = null;      // { type: "player"|"nation", key?, codes?, label }
const openStats = new Set();

const keyFmt = new Intl.DateTimeFormat("en-CA", { timeZone: TZ });
const fmtTime = new Intl.DateTimeFormat("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: TZ });
const fmtShort = new Intl.DateTimeFormat("de-DE", { weekday: "short", day: "numeric", month: "numeric", timeZone: TZ });
const fmtLong = new Intl.DateTimeFormat("de-DE", { weekday: "long", day: "numeric", month: "long" });
const fmtWd = new Intl.DateTimeFormat("de-DE", { weekday: "short" });
const fmtMonth = new Intl.DateTimeFormat("de-DE", { month: "short" });

const todayKey = keyFmt.format(new Date());
selectedKey = todayKey;
const matchKey = m => keyFmt.format(new Date(m.start));

function localKey(d) {
  const p = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function keyToDate(key) { const [y, m, d] = key.split("-").map(Number); return new Date(y, m - 1, d, 12); }
function addDays(date, n) { const d = new Date(date); d.setDate(d.getDate() + n); return d; }

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function flag(code) {
  if (!code) return "";
  const c = code.toLowerCase();
  if (c === "gbnir") return "\u{1F1EC}\u{1F1E7}";
  if (["gbeng", "gbsct", "gbwls"].includes(c)) {
    const tags = [...c].map(ch => String.fromCodePoint(0xE0000 + ch.charCodeAt(0))).join("");
    return "\u{1F3F4}" + tags + "\u{E007F}";
  }
  return [...c.toUpperCase()].map(ch => String.fromCodePoint(0x1F1E6 + ch.charCodeAt(0) - 65)).join("");
}
const countryName = code => COUNTRY[code] || "–";
const codeOf = name => (players[name] && players[name].code) || RANK_CODES[name] || "";

/* Avatar: graues Platzhaltergesicht (per CSS); liegt ein freies Foto vor, wird es darübergelegt */
function avatar(p) {
  const img = p.photo
    ? `<img src="${esc(p.photo)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">`
    : "";
  return `<span class="avatar" data-avatar="${esc(p.name)}" aria-hidden="true">${img}</span>`;
}

const rankOf = name => RANK[name] || RANK_EXTRA[name] || null;

/* Spielername als Knopf. withFlag=false: ohne Flagge; withRank=false: ohne Weltranglistenplatz in Klammern */
function playerButton(name, extraClass = "", withFlag = true, withRank = true) {
  const p = players[name] || { name, code: "" };
  const f = withFlag && p.code ? `<span class="flag">${flag(p.code)}</span>` : "";
  const r = withRank ? rankOf(name) : null;
  const rk = r ? `<span class="rk">(${r})</span>` : "";
  return `<button type="button" class="player-link ${extraClass}" data-player="${esc(name)}">${f}${esc(name)}${rk}</button>`;
}

/* ---------- 4. Spielplan ---------- */
function renderDayStrip() {
  const today = keyToDate(todayKey);
  const liveDays = new Set(matches.filter(m => m.status === "live").map(matchKey));
  let html = "";
  for (let i = -CONFIG.daysBefore; i <= CONFIG.daysAfter; i++) {
    const d = addDays(today, i);
    const key = localKey(d);
    const cls = ["day-chip", i < 0 ? "is-past" : "", i === 0 ? "is-today" : ""].join(" ");
    const selected = !activeFilter && key === selectedKey;
    html += `
      <button type="button" class="${cls}" role="tab" data-key="${key}" aria-selected="${selected}">
        ${liveDays.has(key) ? '<span class="dot" title="Live"></span>' : ""}
        <span class="wd">${fmtWd.format(d)}</span>
        <span class="num">${d.getDate()}</span>
        <span class="sub">${i === 0 ? "Heute" : fmtMonth.format(d)}</span>
      </button>`;
  }
  const strip = $("dayStrip");
  const keep = strip.scrollLeft;
  strip.innerHTML = html;
  strip.scrollLeft = keep;
}

function updateSelectedChip() {
  document.querySelectorAll("#dayStrip .day-chip").forEach(c =>
    c.setAttribute("aria-selected", String(!activeFilter && c.dataset.key === selectedKey)));
}

function centerSelectedChip(smooth = true) {
  const strip = $("dayStrip");
  const chip = strip.querySelector('[aria-selected="true"]');
  if (!chip || !strip.clientWidth) return;
  const sr = strip.getBoundingClientRect(), cr = chip.getBoundingClientRect();
  const left = strip.scrollLeft + (cr.left - sr.left) - (sr.width - cr.width) / 2;
  strip.scrollTo({ left, behavior: smooth ? "smooth" : "instant" });
}

function selectDay(key, smooth = true) {
  if (activeFilter) clearFilter(true, false);
  selectedKey = key;
  updateSelectedChip();
  centerSelectedChip(smooth);
  renderMatches();
  window.scrollTo({ top: 0 });
}

function statRow(label, arr, suffix = "", dec = 0) {
  const num = v => (v == null ? "–" : v.toLocaleString("de-DE", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix);
  if (!arr || (arr[0] == null && arr[1] == null)) {
    return `<div><div class="stat-label">${label}</div>
      <div class="stat-values"><span>–</span><span>–</span></div></div>`;
  }
  const [a, b] = arr;
  const both = a != null && b != null;      // Balken und Hervorhebung nur, wenn beide Werte bekannt sind
  const pa = both ? (a / ((a + b) || 1)) * 100 : 50;
  const leadA = both && a > b, leadB = both && b > a;
  return `
    <div>
      <div class="stat-label">${label}</div>
      <div class="stat-values">
        <span class="${leadA ? "lead" : ""}">${num(a)}</span>
        <span class="${leadB ? "lead" : ""}">${num(b)}</span>
      </div>
      ${both ? `<div class="bar" aria-hidden="true">
        <span class="${leadA ? "lead" : ""}" style="flex:${pa}"></span>
        <span class="${leadB ? "lead" : ""}" style="flex:${100 - pa}"></span>
      </div>` : ""}
    </div>`;
}

function statsBlock(m) {
  const open = openStats.has(m.id) ? "open" : "";
  const body = m.stats
    ? `<div class="stats-body">
         ${statRow("Average", m.stats.avg, "", 2)}
         ${statRow("Doppelquote", m.stats.doubles, " %", 1)}
         ${statRow("Gewonnene Legs", m.stats.legsWon)}
       </div>`
    : `<p class="stats-empty">${m.status === "scheduled" ? "Die Statistik erscheint, sobald das Spiel beginnt." : "Für diese Partie ist noch keine Statistik eingetragen."}</p>`;
  return `<details class="stats" data-id="${m.id}" ${open}><summary>Statistik</summary>${body}</details>`;
}

function playerSide(name, isWinner, isLoser) {
  const p = players[name] || { name, code: "" };
  return `<div class="player-side ${isWinner ? "winner" : isLoser ? "loser" : ""}">${avatar(p)}${playerButton(name)}</div>`;
}

function matchCard(m) {
  const start = new Date(m.start);
  let badge = "", center = "";
  const w1 = m.status === "finished" && m.sets[0] > m.sets[1];
  const w2 = m.status === "finished" && m.sets[1] > m.sets[0];
  const dateTxt = activeFilter ? fmtShort.format(start) : "";

  if (m.status === "live") {
    badge = `<span class="badge live">Live</span>`;
    center = `<div class="score">${m.sets[0]}<span class="sep">:</span>${m.sets[1]}</div>
              <div class="leg-line">Legs im Satz ${m.legs[0]}:${m.legs[1]}</div>`;
  } else if (m.status === "finished") {
    badge = `<span class="badge finished">Beendet</span>`;
    center = `<div class="score">${m.sets[0]}<span class="sep">:</span>${m.sets[1]}</div>
              <div class="time-sub">Endergebnis</div>`;
  } else {
    const started = start.getTime() < Date.now();
    center = `<div class="time"><span class="ca">ca.</span> ${fmtTime.format(start)}</div>
              <div class="time-sub">${started ? "Ergebnis folgt" : (dateTxt ? dateTxt + " · Uhr" : "Uhr")}</div>`;
  }

  const meta = [dateTxt, m.round, m.sess].filter(Boolean).join(" · ");
  return `
    <article class="match ${m.status === "live" ? "is-live" : ""}" data-id="${m.id}">
      <div class="match-meta"><span>${esc(meta)}</span>${badge}</div>
      <div class="match-main">
        ${playerSide(m.p1, w1, w2)}
        <div class="match-center">${center}</div>
        ${playerSide(m.p2, w2, w1)}
      </div>
      ${statsBlock(m)}
    </article>`;
}

const signature = m => JSON.stringify([m.status, m.sets, m.legs, m.stats, m.start, !!activeFilter]);
let shownIds = [];
const shownSigs = {};

/* Karten in die Liste zeichnen; bei gleicher Partienfolge nur geänderte austauschen */
function paintMatches(list, arr) {
  const ids = arr.map(m => m.id);
  const same = ids.length === shownIds.length && ids.every((id, i) => id === shownIds[i]);

  if (!same) {
    list.innerHTML = arr.map(matchCard).join("");
    arr.forEach(m => (shownSigs[m.id] = signature(m)));
    shownIds = ids;
    return;
  }
  arr.forEach(m => {
    const sig = signature(m);
    if (shownSigs[m.id] === sig) return;
    const old = list.querySelector(`.match[data-id="${m.id}"]`);
    if (!old) return;
    const tpl = document.createElement("template");
    tpl.innerHTML = matchCard(m).trim();
    const fresh = tpl.content.firstElementChild;
    fresh.classList.add("updated");
    old.replaceWith(fresh);
    shownSigs[m.id] = sig;
  });
}

function matchInvolves(m, f) {
  if (f.type === "player") return m.p1 === f.key || m.p2 === f.key;
  return f.codes.includes(codeOf(m.p1)) || f.codes.includes(codeOf(m.p2));
}

function renderMatches() {
  const list = $("matchList"), note = $("dayNote");

  /* Filteransicht: alle kommenden Partien eines Spielers oder einer Nation */
  if (activeFilter) {
    $("dayTitle").textContent = "Kommende Partien: " + activeFilter.label;
    note.textContent = "Angezeigt werden alle bereits angesetzten Partien, die noch nicht beendet sind.";
    note.hidden = false;
    const found = matches
      .filter(m => m.status !== "finished" && matchInvolves(m, activeFilter))
      .sort((a, b) => new Date(a.start) - new Date(b.start) || a.order - b.order);
    if (!found.length) {
      list.innerHTML = `<div class="empty">Für ${esc(activeFilter.label)} sind keine kommenden Partien angesetzt.</div>`;
      shownIds = [];
      return;
    }
    paintMatches(list, found);
    return;
  }

  $("dayTitle").textContent = (selectedKey === todayKey ? "Heute, " : "") + fmtLong.format(keyToDate(selectedKey));

  let dayMatches = matches.filter(m => matchKey(m) === selectedKey);
  note.hidden = true;

  /* Keine Partien an diesem Tag: nächste anstehende Partien zeigen */
  if (!dayMatches.length) {
    const nextKey = matches.map(matchKey).filter(k => k > selectedKey).sort()[0];
    if (nextKey) {
      dayMatches = matches.filter(m => matchKey(m) === nextKey);
      note.textContent = `An diesem Tag werden keine Partien gespielt. Als Nächstes: ${fmtLong.format(keyToDate(nextKey))}.`;
      note.hidden = false;
    }
  }

  dayMatches.sort((a, b) => new Date(a.start) - new Date(b.start) || a.order - b.order);

  if (!dayMatches.length) {
    list.innerHTML = `<div class="empty">Für diesen Zeitraum sind noch keine Partien bekannt.</div>`;
    shownIds = [];
    return;
  }
  paintMatches(list, dayMatches);
}

/* ---------- 4b. Suche ---------- */
const norm = s => String(s).toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const words = s => norm(s).split(/[^a-z0-9]+/).filter(Boolean);

const SEARCH_PLAYERS = FIELD_NAMES.map(n => ({
  type: "player", key: n, label: n, code: players[n].code, words: words(n), full: norm(n)
}));

const SEARCH_NATIONS = (() => {
  const counts = {};
  FIELD_NAMES.forEach(n => { const c = players[n].code; if (c) counts[c] = (counts[c] || 0) + 1; });
  const list = Object.keys(counts).map(code => ({
    type: "nation", codes: [code], label: COUNTRY[code], count: counts[code],
    words: words(COUNTRY[code] + " " + (NATION_TERMS[code] || ""))
  }));
  const uk = ["gbeng", "gbsct", "gbwls", "gbnir"];
  list.push({
    type: "nation", codes: uk, label: "Vereinigtes Königreich",
    count: uk.reduce((s, c) => s + (counts[c] || 0), 0),
    words: words("Vereinigtes Königreich Großbritannien britisch uk gb great britain united kingdom")
  });
  return list;
})();

let suggestions = [];
let activeIdx = -1;

function wordsMatch(query, entryWords) {
  const qt = words(query);
  return qt.length > 0 && qt.every(t => entryWords.some(w => w.startsWith(t)));
}

function findSuggestions(q) {
  const qn = norm(q).trim();
  if (!qn) return [];
  const nat = SEARCH_NATIONS.filter(n => wordsMatch(q, n.words)).slice(0, 3);
  const pl = SEARCH_PLAYERS.filter(p => wordsMatch(q, p.words))
    .sort((a, b) => (b.full.startsWith(qn) - a.full.startsWith(qn)) || a.label.localeCompare(b.label, "de"))
    .slice(0, 8 - nat.length);
  return [...nat, ...pl];
}

function renderSuggest() {
  const input = $("searchInput"), ul = $("searchList");
  if (!input.value.trim()) { closeSuggest(); return; }
  suggestions = findSuggestions(input.value);
  ul.innerHTML = suggestions.length
    ? suggestions.map((s, i) => `
        <li role="option" id="sg${i}" class="sg ${i === activeIdx ? "active" : ""}" data-i="${i}" aria-selected="${i === activeIdx}">
          <span class="sg-main">${esc(s.label)}</span>
          <span class="sg-meta">${s.type === "nation" ? "Nationalität · " + s.count + " Spieler" : esc(countryName(s.code))}</span>
        </li>`).join("")
    : `<li class="sg-none" role="presentation">Keine Treffer</li>`;
  ul.hidden = false;
  input.setAttribute("aria-expanded", "true");
  if (activeIdx >= 0) input.setAttribute("aria-activedescendant", "sg" + activeIdx);
  else input.removeAttribute("aria-activedescendant");
}

function closeSuggest() {
  $("searchList").hidden = true;
  $("searchInput").setAttribute("aria-expanded", "false");
  $("searchInput").removeAttribute("aria-activedescendant");
  activeIdx = -1;
}

function chooseSuggestion(s) {
  applyFilter(s.type === "player"
    ? { type: "player", key: s.key, label: s.label }
    : { type: "nation", codes: s.codes, label: s.label });
}

function applyFilter(f) {
  activeFilter = f;
  shownIds = [];
  $("searchInput").value = f.label;
  $("searchClear").hidden = false;
  closeSuggest();
  updateSelectedChip();
  renderMatches();
  window.scrollTo({ top: 0 });
}

function clearFilter(resetInput = true, rerender = true) {
  activeFilter = null;
  shownIds = [];
  if (resetInput) $("searchInput").value = "";
  $("searchClear").hidden = !$("searchInput").value;
  closeSuggest();
  updateSelectedChip();
  if (rerender) { centerSelectedChip(false); renderMatches(); }
}

function initSearch() {
  const input = $("searchInput");

  input.addEventListener("input", () => {
    if (activeFilter && input.value !== activeFilter.label) clearFilter(false);
    $("searchClear").hidden = !input.value;
    activeIdx = -1;
    renderSuggest();
  });
  input.addEventListener("focus", () => { if (input.value.trim() && !activeFilter) renderSuggest(); });

  input.addEventListener("keydown", e => {
    const open = !$("searchList").hidden && suggestions.length;
    if (e.key === "ArrowDown" && open) {
      e.preventDefault();
      activeIdx = (activeIdx + 1) % suggestions.length;
      renderSuggest();
    } else if (e.key === "ArrowUp" && open) {
      e.preventDefault();
      activeIdx = (activeIdx - 1 + suggestions.length) % suggestions.length;
      renderSuggest();
    } else if (e.key === "Enter") {
      e.preventDefault();
      const pick = activeIdx >= 0 ? suggestions[activeIdx] : (input.value.trim() ? findSuggestions(input.value)[0] : null);
      if (pick) chooseSuggestion(pick);
    } else if (e.key === "Escape") {
      closeSuggest();
    }
  });

  /* mousedown statt click: der Fokus soll im Feld bleiben */
  $("searchList").addEventListener("mousedown", e => {
    const li = e.target.closest(".sg");
    if (!li) return;
    e.preventDefault();
    chooseSuggestion(suggestions[+li.dataset.i]);
  });

  $("searchClear").addEventListener("click", () => { clearFilter(true); input.focus(); });
  document.addEventListener("click", e => { if (!e.target.closest("#search")) closeSuggest(); });
}

/* ---------- 5. Turnierbaum ---------- */
function winnerOf(entry) {
  const m = entry.m;
  if (m && m.status === "finished") return m.sets[0] > m.sets[1] ? entry.a : entry.b;
  return null;
}

function bracketRound(r) {
  if (r === 0) return matches.map(m => ({ num: m.num, a: m.p1, b: m.p2, m }));
  const prev = bracketRound(r - 1);
  const out = [];
  for (let i = 0; i < prev.length; i += 2) {
    out.push({ num: i / 2 + 1, a: winnerOf(prev[i]), b: winnerOf(prev[i + 1]), from: [prev[i].num, prev[i + 1].num], m: null });
  }
  return out;
}

function slotHtml(name, fromNum, win, right) {
  const cls = `slot ${win ? "win" : ""} ${right ? "right" : ""}`;
  if (name) return `<div class="${cls}">${playerButton(name)}</div>`;
  return `<div class="${cls}"><span class="tbd">Sieger Partie ${fromNum}</span></div>`;
}

function tieHtml(e) {
  const w = winnerOf(e);
  let mid = "–";
  const timeMid = start => `<span class="ca">ca.</span> ${fmtTime.format(new Date(start))}<small>${fmtShort.format(new Date(start))}</small>`;
  if (e.m && e.m.status !== "scheduled") mid = `${e.m.sets[0]}:${e.m.sets[1]}`;
  else if (e.m) mid = timeMid(e.m.start);
  else if (e.sched) mid = timeMid(e.sched.start);
  return `
      <div class="tie">
        <span class="num">${e.num}</span>
        ${slotHtml(e.a, e.from ? e.from[0] : "", w && w === e.a, false)}
        <div class="tie-mid">${mid}</div>
        ${slotHtml(e.b, e.from ? e.from[1] : "", w && w === e.b, true)}
      </div>`;
}

/* Termin einer Partie im Turnierbaum (1. und 2. Runde sind angesetzt) */
function schedOf(e, r) {
  if (r === 0) return { start: e.m.start, sess: e.m.sess, order: e.m.order };
  if (r === 1) return SCHED2[e.num] || null;
  return null;
}

function renderBracket(r) {
  $("bracketTitle").textContent = ROUNDS[r];
  const list = $("bracketList");
  const entries = bracketRound(r);
  entries.forEach(e => (e.sched = schedOf(e, r)));

  /* Runden ohne Termine: einfache Liste */
  if (!entries.every(e => e.sched)) {
    $("bracketInfo").textContent = FORMATS[r];
    list.className = "match-list";
    list.innerHTML = entries.map(tieHtml).join("");
    return;
  }

  /* Nach Spieltag und Session getrennt (Nummer = Position im Turnierbaum) */
  $("bracketInfo").textContent = FORMATS[r] + " · Nach Spieltag und Session geordnet, die Nummer zeigt die Position im Turnierbaum." +
    (r === 1 ? " Die Reihenfolge innerhalb eines Spieltags kann sich noch ändern." : "");
  list.className = "bracket-days";
  const sorted = [...entries].sort((a, b) => new Date(a.sched.start) - new Date(b.sched.start) || a.sched.order - b.sched.order);
  let html = "", day = null, sess = null;
  sorted.forEach(e => {
    const k = keyFmt.format(new Date(e.sched.start)), sl = e.sched.sess || "";
    if (k !== day) {
      if (day !== null) html += "</div></div></section>";
      html += `<section class="bday"><h3 class="bday-head">${esc(fmtLong.format(keyToDate(k)))}</h3>`;
      day = k; sess = null;
    }
    if (sl !== sess) {
      if (sess !== null) html += "</div></div>";
      const info = Object.values(SESSIONS).find(x => x.label === sl);
      html += `<div class="bsess"><h4 class="bsess-head">${esc(sl || "Session")}${info ? " · ab " + info.time + " Uhr" : ""}</h4><div class="bsess-list">`;
      sess = sl;
    }
    html += tieHtml(e);
  });
  if (day !== null) html += "</div></div></section>";
  list.innerHTML = html;
}

/* ---------- 6. Weltrangliste & Siegerhistorie ---------- */
function renderRanking() {
  $("rankingNote").textContent =
    "PDC Order of Merit, Top 100 (Stand nach den Players Championship Finals am 29.11.2026, vor Beginn der WM). " +
    "Gezählt wird das Preisgeld der letzten zwei Jahre. Quelle: dartsrankings.com via dartsnews.de.";
  const money = v => v.toLocaleString("de-DE") + " £";
  $("rankingTable").innerHTML = `
    <thead><tr><th>Rang</th><th>Spieler</th><th>Land</th><th>Preisgeld</th></tr></thead>
    <tbody>${RANKING.map(r => {
      const nameCell = players[r.name] ? playerButton(r.name, "", false, false) : esc(r.name);
      return `<tr><td class="num">${r.rank}</td><td>${nameCell}</td>` +
             `<td class="muted">${esc(countryName(codeOf(r.name)))}</td><td class="num">${money(r.money)}</td></tr>`;
    }).join("")}</tbody>`;
}

function renderHistory() {
  $("historyNote").textContent =
    "Alle Weltmeister der PDC-Weltmeisterschaft seit 1994, neueste zuerst. Auf einen Namen tippen öffnet den Steckbrief. Der Titelzähler zählt PDC-Titel.";
  $("historyTable").innerHTML = `
    <thead><tr><th>Jahr</th><th>Weltmeister</th><th>Nationalität</th><th>WM-Titel</th></tr></thead>
    <tbody>${HISTORY.map(h => `
      <tr>
        <td class="num">${h.year}</td>
        <td>${playerButton(h.name, "strong", false, false)}</td>
        <td>${flag(h.code)} ${esc(countryName(h.code))}</td>
        <td class="num">${h.titleNo}. Titel</td>
      </tr>`).join("")}</tbody>`;
}

/* ---------- 6b. Changelog ----------
   Neueste Einträge zuerst. Bei jeder künftigen Änderung hier oben einen Eintrag mit Datum ergänzen. */
const CHANGELOG = [
  {
    date: "18.12.2026",
    title: "Impressum",
    items: [
      "Neue Seite „Impressum“, erreichbar über das Menü und den Link am Seitenende",
      "Angaben eingetragen (Name, Ort, E-Mail); sie stehen oben in script.js im Block IMPRINT"
    ]
  },
  {
    date: "18.12.2026",
    title: "Ergebnisse bis Freitagabend und Spielplan der 2. Runde",
    items: [
      "Alle Ergebnisse der 1. Runde bis Freitagabend (18.12.) nachgetragen, insgesamt 54 von 64 Partien",
      "Turnierbaum: 2. Runde jetzt ebenfalls nach Spieltag (20. bis 23.12.) und Session mit ungefähren Startzeiten geordnet",
      "Die Paarungen der 2. Runde füllen sich automatisch aus den Ergebnissen der 1. Runde, offene Plätze zeigen „Sieger Partie …“",
      "Datenstand: 18.12.2026, abends"
    ]
  },
  {
    date: "16.12.2026",
    title: "Fehlerbehebung: Foto im Spielerprofil",
    items: [
      "Das Bild bzw. das graue Platzhaltergesicht im Spielerprofil wurde nicht angezeigt (Darstellungsfehler) und erscheint jetzt wieder"
    ]
  },
  {
    date: "16.12.2026",
    title: "Korrektur der Startzeiten und neue Ergebnisse",
    items: [
      "Startzeiten korrigiert: nicht mehr alle Partien 13:30 bzw. 20:00 Uhr, sondern ungefähre Zeiten je Partie (ca. 13:45 / 14:45 / 15:45 / 16:45 und ca. 20:15 / 21:15 / 22:15 / 23:15 Uhr), mit „ca.“ gekennzeichnet",
      "Sessions tragen den Sessionbeginn („ab 13:30 Uhr“ bzw. „ab 20:00 Uhr“)",
      "Ergebnisse vom Mittwoch (16.12.) ergänzt: Owen, Doets, Gawlas gegen Rock, Sedlacek, van Barneveld und Humphries"
    ]
  },
  {
    date: "16.12.2026",
    title: "Turnierbaum, Ergebnisse und Changelog",
    items: [
      "Turnierbaum (1. Runde): Partien nach Spieltag getrennt, innerhalb eines Tages nach Nachmittags- und Abendsession mit Uhrzeit",
      "Alle bisher gespielten Partien bis Mittwochnachmittag (16.12.) eingetragen; Statistiken (Average, Doppelquote, Legs) dort, wo Werte bekannt sind",
      "Neuer Menüpunkt „Changelog“"
    ]
  },
  {
    date: "16.12.2026",
    title: "Dunkelmodus, Live-Markierung, Fotos und Weltranglistenplatz",
    items: [
      "Dunkelmodus: schaltet sich automatisch ein, wenn Browser oder Gerät auf Dunkel stehen",
      "Laufende Partien: dünner roter Rahmen und kleines „Live“-Etikett",
      "Beendete Partien: Sieger grün und fett, Verlierer normal",
      "Hinter jedem Spielernamen steht klein der Platz in der Weltrangliste",
      "Spielerfotos von Wikipedia/Wikimedia Commons (nur frei lizenzierte Bilder), sonst graues Platzhaltergesicht"
    ]
  },
  {
    date: "16.12.2026",
    title: "Suche, feste Kopfleiste, Top 100 und Steckbriefe",
    items: [
      "Suche „Kommende Matches filtern“ nach Spieler oder Nationalität mit Vorschlägen",
      "Grüne Leiste, Tagesleiste und Suche bleiben beim Scrollen stehen; Pfeil nach oben rechts in der Leiste",
      "Seite springt bei Datums- oder Suchwechsel nach oben; Suche wird beim Tabwechsel geleert; gewählter Tag wird zentriert",
      "Weltrangliste auf Top 100 erweitert (mit Preisgeld, ohne Flagge vor dem Namen)",
      "Steckbriefe für alle 128 WM-Teilnehmer, alle Weltmeister der Siegerhistorie und alle Top-100-Spieler; Spalte „PDC-Rang damals“ entfernt",
      "Nationalitäten für alle Spieler ergänzt"
    ]
  }
];

function renderChangelog() {
  $("changelogList").innerHTML = CHANGELOG.map(e => `
    <article class="cl-entry">
      <div class="cl-date">${esc(e.date)}</div>
      <h3 class="cl-title">${esc(e.title)}</h3>
      <ul>${e.items.map(i => `<li>${esc(i)}</li>`).join("")}</ul>
    </article>`).join("");
}

/* ---------- 6c. Impressum ---------- */
function renderImprint() {
  const f = (v, what) => (v ? esc(v) : `<mark class="todo">${what} eintragen</mark>`);
  const mail = IMPRINT.email
    ? `<a href="mailto:${esc(IMPRINT.email)}">${esc(IMPRINT.email)}</a>`
    : `<mark class="todo">E-Mail-Adresse eintragen</mark>`;
  const phone = IMPRINT.phone ? `<br>Telefon: ${esc(IMPRINT.phone)}` : "";
  $("imprintBody").innerHTML = `
    <h3>Angaben gemäß § 5 DDG</h3>
    <address>${f(IMPRINT.name, "Name")}<br>${f(IMPRINT.street, "Straße und Hausnummer")}<br>${f(IMPRINT.city, "PLZ und Ort")}</address>

    <h3>Kontakt</h3>
    <p>E-Mail: ${mail}${phone}</p>

    <h3>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h3>
    <address>${f(IMPRINT.name, "Name")}<br>${f(IMPRINT.street, "Straße und Hausnummer")}<br>${f(IMPRINT.city, "PLZ und Ort")}</address>

    <h3>Über diese Seite</h3>
    <p>Dies ist ein privates, nicht kommerzielles Fan-Projekt rund um die PDC-Weltmeisterschaft im Darts. Es ist kein offizielles Angebot der Professional Darts Corporation (PDC) und steht in keiner Verbindung zu ihr, zu den Veranstaltern oder zu den genannten Spielern.</p>

    <h3>Haftung für Inhalte</h3>
    <p>Auslosung, Spielplan, Ergebnisse, Statistiken, Weltranglisten und Spielerinformationen werden von Hand zusammengetragen und können Fehler enthalten oder veraltet sein. Für Richtigkeit, Vollständigkeit und Aktualität wird keine Gewähr übernommen. Verbindlich sind allein die Angaben der PDC.</p>

    <h3>Haftung für Links</h3>
    <p>Diese Seite enthält Links zu externen Seiten (z. B. YouTube für die Walk-on-Songs und Wikipedia für Bildnachweise). Auf deren Inhalte habe ich keinen Einfluss und übernehme dafür keine Gewähr. Verantwortlich ist stets der jeweilige Anbieter.</p>

    <h3>Urheberrecht und Bildnachweise</h3>
    <p>Die Spielerfotos stammen von Wikipedia bzw. Wikimedia Commons und werden nur angezeigt, wenn sie frei lizenziert sind. Urheber und Lizenz stehen auf der verlinkten Bildseite im jeweiligen Spielerprofil. Spielernamen, Spitznamen und Ergebnisse sind Sachinformationen. Namen und Marken der PDC und der Spieler gehören ihren jeweiligen Inhabern.</p>

    <h3>Datenquellen</h3>
    <p>PDC, darts1.de, dartsnews.de, sport1.de, flashscore.de, thestatszone.com, Wikipedia.</p>`;
}

/* ---------- 7. Spielerprofil ---------- */
function openPlayer(name) {
  const p = players[name];
  if (!p) return;
  const r = RANK[name] || RANK_EXTRA[name];
  const rankTxt = r ? "Platz " + r : (FIELD.has(name) ? "Außerhalb der Top 100" : "–");
  const ach = p.ach && p.ach.length
    ? `<ul class="ach">${p.ach.map(a => `<li>${esc(a)}</li>`).join("")}</ul>`
    : "Keine großen Titel eingetragen";
  const walk = p.song
    ? `<a class="walk" target="_blank" rel="noopener noreferrer"
         href="https://www.youtube.com/results?search_query=${encodeURIComponent(p.song + " " + p.artist)}">▶ ${esc(p.song)}${p.artist ? " – " + esc(p.artist) : ""}</a>`
    : "Nicht bekannt";

  $("playerCard").innerHTML = `
    <div class="pc-top"></div>
    <div class="pc-body">
      ${avatar(p)}
      <h3>${esc(p.name)}</h3>
      <p class="pc-nation">${flag(p.code)} ${esc(countryName(p.code))}</p>
      <dl class="facts">
        <div><dt>PDC-Weltrangliste</dt><dd>${rankTxt}</dd></div>
        <div><dt>Größte Erfolge</dt><dd>${ach}</dd></div>
        <div><dt>Spitzname</dt><dd>${esc(p.nick || "–")}</dd></div>
        <div><dt>Walk-on-Hymne</dt><dd>${walk}</dd></div>
      </dl>
      ${p.photo ? `<p class="photo-credit">Foto: <a href="https://en.wikipedia.org/wiki/File:${encodeURIComponent(p.photoFile || "")}" target="_blank" rel="noopener noreferrer">Wikimedia Commons / Wikipedia</a> (freie Lizenz, Urheber über den Link)</p>` : ""}
    </div>`;
  const dlg = $("playerDialog");
  if (!dlg.open) dlg.showModal();
}

/* ---------- 7b. Fotos ----------
   Die Bilder werden beim Laden der Seite über die Wikipedia-Schnittstelle geholt.
   pilicense=free liefert ausschließlich frei lizenzierte Bilder (meist Wikimedia Commons).
   Nur Artikel, die ein Dartspieler-Artikel sind, werden akzeptiert; ohne Treffer bleibt das graue Platzhaltergesicht.
   Das Ergebnis wird 7 Tage im Browser zwischengespeichert. */
const PHOTO_KEY = "dartswm-photos-v1";
const PHOTO_TTL = 7 * 24 * 3600 * 1000;

function readPhotoCache() {
  try {
    const c = JSON.parse(localStorage.getItem(PHOTO_KEY) || "null");
    if (c && Date.now() - c.ts < PHOTO_TTL) return c.data;
  } catch (e) { /* Speicher nicht verfügbar */ }
  return null;
}
function writePhotoCache(data) {
  try { localStorage.setItem(PHOTO_KEY, JSON.stringify({ ts: Date.now(), data })); } catch (e) { /* ignorieren */ }
}

function applyPhotos(data) {
  Object.entries(data).forEach(([name, ph]) => {
    if (!ph || !players[name]) return;
    players[name].photo = ph.src;
    players[name].photoFile = ph.file;
  });
  document.querySelectorAll("[data-avatar]").forEach(el => {
    const p = players[el.dataset.avatar];
    if (p && p.photo && !el.querySelector("img")) el.innerHTML = avatar(p).replace(/^<span[^>]*>|<\/span>$/g, "");
  });
}

async function wikiBatch(titles) {
  const url = "https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1" +
    "&prop=pageimages%7Cpageprops&piprop=thumbnail%7Cname&pithumbsize=240&pilicense=free&pilimit=50" +
    "&ppprop=wikibase-shortdesc&titles=" + encodeURIComponent(titles.join("|"));
  const res = await fetch(url);
  if (!res.ok) throw new Error("Wikipedia nicht erreichbar");
  const q = (await res.json()).query || {};
  const move = {};
  (q.normalized || []).forEach(n => (move[n.from] = n.to));
  (q.redirects || []).forEach(x => (move[x.from] = x.to));
  const byTitle = {};
  Object.values(q.pages || {}).forEach(pg => { if (!pg.missing && pg.title) byTitle[pg.title] = pg; });
  const out = {};
  titles.forEach(t => {
    let k = t;
    for (let i = 0; i < 3 && move[k]; i++) k = move[k];
    if (byTitle[k]) out[t] = byTitle[k];
  });
  return out;
}

async function loadPhotos() {
  const names = Object.keys(players);
  const cached = readPhotoCache();
  if (cached) {
    applyPhotos(cached);
    if (names.every(n => n in cached)) return;
  }
  const cands = names.flatMap(n => [n + " (darts player)", n]);
  const chunks = [];
  for (let i = 0; i < cands.length; i += 50) chunks.push(cands.slice(i, i + 50));
  const settled = await Promise.allSettled(chunks.map(wikiBatch));
  const found = {};
  let complete = true;
  settled.forEach(s => { if (s.status === "fulfilled") Object.assign(found, s.value); else complete = false; });

  const isDarts = pg => /\(darts player/i.test(pg.title) ||
    /dart/i.test((pg.pageprops && pg.pageprops["wikibase-shortdesc"]) || "");
  const data = {};
  names.forEach(n => {
    for (const t of [n + " (darts player)", n]) {
      const pg = found[t];
      if (pg && pg.thumbnail && isDarts(pg)) { data[n] = { src: pg.thumbnail.source, file: pg.pageimage || "" }; return; }
    }
    data[n] = 0;
  });
  applyPhotos(data);
  if (complete) writePhotoCache(data);
}

/* ---------- 8. Menü, Ansichten & Start ---------- */
const VIEWS = { home: "viewHome", bracket: "viewBracket", ranking: "viewRanking", history: "viewHistory", changelog: "viewChangelog", imprint: "viewImprint" };
const TITLES = { home: "Spielplan", bracket: "Turnierbaum", ranking: "Weltrangliste", history: "Siegerhistorie", changelog: "Changelog", imprint: "Impressum" };

function showView(name, round = 0) {
  clearFilter(true, false);
  Object.entries(VIEWS).forEach(([k, id]) => ($(id).hidden = k !== name));
  document.title = `${name === "bracket" ? ROUNDS[round] : TITLES[name]} – Darts-WM`;

  if (name === "home") { updateSelectedChip(); renderMatches(); centerSelectedChip(false); }
  if (name === "bracket") renderBracket(round);
  if (name === "ranking") renderRanking();
  if (name === "history") renderHistory();
  if (name === "changelog") renderChangelog();
  if (name === "imprint") renderImprint();

  document.querySelectorAll(".menu-item[data-view]").forEach(b => b.classList.toggle("active", b.dataset.view === name));
  $("bracketToggle").classList.toggle("active", name === "bracket");
  document.querySelectorAll("#bracketMenu button").forEach(b => b.classList.toggle("active", name === "bracket" && +b.dataset.round === round));

  closeMenu();
  window.scrollTo({ top: 0 });
}

function syncHeaderHeight() {
  document.documentElement.style.setProperty("--header-h", $("siteHeader").offsetHeight + "px");
}

function openMenu() {
  $("drawer").classList.add("open");
  $("scrim").hidden = false;
  $("menuBtn").setAttribute("aria-expanded", "true");
  $("menuClose").focus();
}
function closeMenu() {
  $("drawer").classList.remove("open");
  $("scrim").hidden = true;
  $("menuBtn").setAttribute("aria-expanded", "false");
}

function updateStatusLine(ok = true) {
  if (!ok) { $("liveStatus").textContent = "Verbindung unterbrochen – neuer Versuch folgt"; return; }
  if (!CONFIG.apiUrl) { $("liveStatus").textContent = `Datenstand ${CONFIG.dataStand}`; return; }
  const live = matches.filter(m => m.status === "live").length;
  const time = new Intl.DateTimeFormat("de-DE", { timeStyle: "medium" }).format(new Date());
  $("liveStatus").textContent = live ? `${live} ${live === 1 ? "Partie" : "Partien"} live · Stand ${time}` : `Stand ${time}`;
}

async function refresh(first = false) {
  try {
    matches = buildMatches(await loadResults());
    if (first) selectedKey = todayKey;
    renderDayStrip();
    if (first) centerSelectedChip(false);
    if (!$("viewHome").hidden) renderMatches();
    else if (!$("viewBracket").hidden) renderBracket(currentRound);
    updateStatusLine(true);
  } catch (err) {
    console.error(err);
    updateStatusLine(false);
  }
}

let currentRound = 0;

function init() {
  $("dataNote").textContent = CONFIG.apiUrl
    ? "Quellen: PDC, dartsnews.de, sport1.de, Wikipedia."
    : "Auslosung, Spielplan und Ergebnisse der WM 2026/27 sind fest eingetragen (Stand " + CONFIG.dataStand +
      ") und werden nicht automatisch aktualisiert. Quellen: PDC, dartsnews.de, sport1.de, flashscore.de, thestatszone.com, Wikipedia. Spielerfotos: Wikimedia Commons bzw. Wikipedia (nur frei lizenzierte Bilder).";

  /* Untermenü Turnierbaum */
  $("bracketMenu").innerHTML = ROUNDS.map((r, i) => `<button type="button" data-round="${i}">${r}</button>`).join("");
  $("bracketToggle").addEventListener("click", () => {
    const open = $("bracketToggle").getAttribute("aria-expanded") === "true";
    $("bracketToggle").setAttribute("aria-expanded", String(!open));
    $("bracketMenu").hidden = open;
  });
  $("bracketMenu").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (b) { currentRound = +b.dataset.round; showView("bracket", currentRound); }
  });
  document.querySelectorAll(".menu-item[data-view]").forEach(b =>
    b.addEventListener("click", () => showView(b.dataset.view)));

  document.querySelectorAll("[data-goto]").forEach(b =>
    b.addEventListener("click", () => showView(b.dataset.goto)));

  $("menuBtn").addEventListener("click", openMenu);
  $("menuClose").addEventListener("click", closeMenu);
  $("scrim").addEventListener("click", closeMenu);
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeMenu(); });

  /* Tagesleiste */
  $("dayStrip").addEventListener("click", e => {
    const chip = e.target.closest(".day-chip");
    if (chip) selectDay(chip.dataset.key);
  });
  const scrollBy = dir => $("dayStrip").scrollBy({ left: dir * 240, behavior: "smooth" });
  $("dayPrev").addEventListener("click", () => scrollBy(-1));
  $("dayNext").addEventListener("click", () => scrollBy(1));

  /* Spielername -> Profil (überall) */
  document.addEventListener("click", e => {
    const link = e.target.closest(".player-link");
    if (link) openPlayer(link.dataset.player);
  });

  /* Aufgeklappte Statistik merken */
  $("matchList").addEventListener("toggle", e => {
    const d = e.target;
    if (!d.matches || !d.matches(".stats")) return;
    d.open ? openStats.add(d.dataset.id) : openStats.delete(d.dataset.id);
  }, true);

  /* Profil schließen per Klick daneben */
  $("playerDialog").addEventListener("click", e => {
    if (e.target === e.currentTarget) e.currentTarget.close();
  });

  initSearch();
  loadPhotos().catch(err => console.warn("Fotos konnten nicht geladen werden:", err));

  /* Nach oben */
  $("topBtn").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* Feste Kopfzeile: Höhe für die darunterliegende Leiste messen */
  syncHeaderHeight();
  window.addEventListener("resize", syncHeaderHeight);
  window.addEventListener("load", () => { syncHeaderHeight(); centerSelectedChip(false); });
  if (window.ResizeObserver) new ResizeObserver(syncHeaderHeight).observe($("siteHeader"));

  refresh(true);
  if (CONFIG.apiUrl) {
    setInterval(refresh, CONFIG.refreshMs);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
  }
  showView("home");
}

document.addEventListener("DOMContentLoaded", init);