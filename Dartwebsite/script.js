/* =========================================================
   Darts-WM – Skript
   1. Einstellungen
   2. Daten (WM 2026/27: Auslosung, Spielplan, Spieler, Rangliste, Sieger)
   3. Hilfsfunktionen
   4. Spielplan (Startseite)
   5. Turnierbaum
   6. Weltrangliste & Siegerhistorie
   7. Spielerprofil
   8. Menü, Ansichten & Start
   ========================================================= */
"use strict";

/* ---------- 1. Einstellungen ---------- */
const CONFIG = {
  // Adresse einer Datenquelle für Live-Ergebnisse (siehe Format bei loadResults()).
  // Solange null, werden die fest eingetragenen Ergebnisse unten verwendet.
  apiUrl: null,
  refreshMs: 15000,
  daysBefore: 7,
  daysAfter: 7,
  dataStand: "11.12.2026, ca. 23 Uhr"
};

/* ---------- 2. Daten ---------- */

const COUNTRY = {
  gbeng: "England", gbsct: "Schottland", gbwls: "Wales", gbnir: "Nordirland",
  de: "Deutschland", nl: "Niederlande", be: "Belgien", ie: "Irland", pl: "Polen",
  cz: "Tschechien", se: "Schweden", lv: "Lettland", lt: "Litauen", at: "Österreich",
  es: "Spanien", au: "Australien", nz: "Neuseeland", us: "USA", ca: "Kanada",
  za: "Südafrika", hu: "Ungarn", cn: "China", in: "Indien", ph: "Philippinen",
  jp: "Japan", hk: "Hongkong"
};

/* Auslosung 1. Runde in Reihenfolge des Turnierbaums: "Name|Länderkürzel".
   Je zwei untereinander stehende Partien treffen in Runde 2 aufeinander.
   Ohne Länderkürzel = Nationalität hier nicht eingetragen. */
const DRAW_TEXT = `
Luke Littler|gbeng ; Christian Kist|nl
Maik Kuivenhoven|nl ; Adam Sevada|us
Joe Cullen|gbeng ; Tommy Morris|
Scott Williams|gbeng ; Jeffrey de Zwaan|nl
Chris Dobey|gbeng ; Cor Dekker|
Ian White|gbeng ; Kam Weng Cheng|
Kevin Doets|nl ; Dawid Herberg|pl
Connor Scutt|gbeng ; Carl Wilson|
James Wade|gbeng ; Beau Greaves|gbeng
Gabriel Clemens|de ; Mal Cuming|au
Cameron Menzies|gbeng ; Jack Drayton|gbeng
Jeffrey de Graaf|se ; David Fidler|cz
Nathan Aspinall|gbeng ; Jimmy van Schie|nl
Callan Rydz|gbeng ; Kaya Baysal|
Rob Cross|gbeng ; Derek Coulson|gbwls
Ricardo Pietreczko|de ; Daniel Klose|de
Luke Humphries|gbeng ; Owen Bates|gbeng
Bradley Brooks|gbeng ; Paul Krohne|de
William O'Connor|ie ; Lihao Wen|cn
Ritchie Edhouse|gbeng ; Darius Labanauskas|lt
Josh Rock|gbnir ; Adam Gawlas|cz
James Hurrell|gbeng ; Charlie Manby|gbeng
Jermaine Wattimena|nl ; Jesus Salate|
Ricky Evans|gbeng ; Darryl Pilgrim|gbeng
Jonny Clayton|gbwls ; Joe Hunt|gbeng
Cristo Reyes|es ; Archie Self|gbeng
Andrew Gilding|gbeng ; Lok Yin Lee|hk
Kim Huybrechts|be ; Haruki Muramatsu|jp
Martin Schindler|de ; Mario Vandenbogaerde|be
Karel Sedlacek|cz ; David Munyua|
Krzysztof Ratajski|pl ; Jim Long|
Sebastian Bialecki|pl ; Christian Perez|
Gian van Veen|nl ; Fred Krueger|us
Peter Wright|gbsct ; Henry Coates|gbeng
Daryl Gurney|gbnir ; Andras Borbely|hu
Mensur Suljovic|at ; Stef Kosters|
Danny Noppert|nl ; Brayden Hall|ca
Justin Hood|gbeng ; Daniel Larsson|
Gary Anderson|gbsct ; Jurjen van der Velde|nl
Michael Smith|gbeng ; Brody Klinge|au
Ross Smith|gbeng ; Rusty-Jake Rodriguez|
Rob Owen|gbwls ; David Cameron|
Niels Zonneveld|nl ; Gary Mawson|
Madars Razma|lv ; Paolo Nebrida|ph
Stephen Bunting|gbeng ; Motomu Sakai|jp
Lukas Wenig|de ; Vicky Pruim|nl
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
Michael van Gerwen|nl ; Jose Marques|
Keane Barry|ie ; Fallon Sherrock|gbeng
Ryan Joyce|gbeng ; Leon Weber|de
Mike De Decker|be ; Nitin Kumar|in
Wessel Nijman|nl ; Jamai van den Herik|nl
Max Hopp|de ; Greg Ritchie|
Damon Heta|au ; Anton Ostlund|se
Dave Chisnall|gbeng ; Lisa Ashton|gbeng
`;

/* Spielplan 1. Runde: Datum, N = Nachmittagssession (13:30), A = Abendsession (20:00),
   danach die Spieler 1 der Partien in Spielreihenfolge. Zeiten in deutscher Zeit (MEZ). */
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

/* Bekannte Ergebnisse (Schlüssel = Spieler 1 der Partie). avg = Average je Spieler. */
const RESULTS = {
  "Joe Cullen":   { sets: [3, 1], stats: { avg: [96.93, 91.48] } },
  "Max Hopp":     { sets: [3, 2], stats: { avg: [97.73, 93.94] } },
  "Luke Littler": { sets: [3, 0], stats: { avg: [101.1, 91.75] } },
  "Jeffrey de Graaf": { sets: [3, 0], stats: { avg: [94.98, 86.31] } }
};

/* Rangliste: PDC Order of Merit zum WM-Start (Top 40) */
const TOP40_TEXT = `
Luke Littler, Gian van Veen, Gerwyn Price, Luke Humphries, Jonny Clayton, Michael van Gerwen,
Ross Smith, James Wade, Nathan Aspinall, Stephen Bunting, Wessel Nijman, Martin Schindler,
Josh Rock, Ryan Searle, Danny Noppert, Chris Dobey, Kevin Doets, Gary Anderson,
Luke Woodhouse, Jermaine Wattimena, Krzysztof Ratajski, Damon Heta, Dirk van Duijvenbode, Rob Cross,
Cameron Menzies, Niels Zonneveld, Ryan Joyce, Andrew Gilding, William O'Connor, Niko Springer,
Daryl Gurney, Joe Cullen, Dave Chisnall, Ricardo Pietreczko, Mike De Decker, Peter Wright,
Michael Smith, Karel Sedlacek, Justin Hood, Jeffrey de Graaf
`;

/* Spielerinfos: Name | Spitzname | Walk-on-Titel | Interpret | Erfolge (mit ; getrennt)
   Leere Felder = nicht eingetragen. */
const PLAYER_INFO_TEXT = `
Luke Littler|The Nuke|Greenlight|Pitbull|Weltmeister 2025 und 2026; WM-Finalist 2024
Gian van Veen|The Giant|Astronomia|Vicetone & Tony Igy|WM-Finalist 2026; Grand-Slam-Finalist 2026
Gerwyn Price|The Iceman|Ice Ice Baby|Vanilla Ice|Weltmeister 2021; Grand Slam of Darts 2026 (vierter Titel)
Luke Humphries|Cool Hand Luke|I Predict a Riot|Kaiser Chiefs|Weltmeister 2024; World-Grand-Prix-Sieger
Jonny Clayton|The Ferret|Johnny B. Goode|Chuck Berry|
Michael van Gerwen|Mighty Mike|Seven Nation Army|The White Stripes|Dreifacher Weltmeister (2014, 2017, 2019)
Ross Smith|Smudger|Red Light Spells Danger|Billy Ocean|Europameister; World-Series-Champion
James Wade|The Machine|I'm Still Standing|Elton John|
Nathan Aspinall|The Asp|Mr Brightside|The Killers|Zweimal WM-Halbfinale
Stephen Bunting|The Bullet|Titanium|David Guetta ft. Sia|BDO-Weltmeister 2014
Wessel Nijman||Summer of '69|Bryan Adams|
Martin Schindler|The Wall|In the End|Linkin Park|Players Championship Finals 2026 (erster deutscher Major-Sieger); EM-Finalist 2026
Josh Rock|Rockstar|Welcome to the Party|DJ Krissy|
Ryan Searle|Heavy Metal|Paranoid|Black Sabbath|
Danny Noppert|The Freeze|High Hopes|Panic! At the Disco|
Chris Dobey|Hollywood|Hey Jude|The Beatles|
Gary Anderson|The Flying Scotsman|Jump Around|House of Pain|Weltmeister 2015 und 2016
Krzysztof Ratajski|The Polish Eagle|Whatever You Want|Status Quo|
Damon Heta|The Heat|Dancing in the Dark|Bruce Springsteen|
Dirk van Duijvenbode|Aubergine|Just Like You|Radical Redemption|
Rob Cross|Voltage|I Don't Wanna Wait|David Guetta & OneRepublic|Weltmeister 2018
Daryl Gurney|Superchin|Sweet Caroline|Neil Diamond|Players Championship Finals 2018; World Grand Prix 2017
Dave Chisnall|Chizzy|Dizzy|Vic Reeves & The Wonder Stuff|
Peter Wright|Snakebite|Don't Stop the Party|Pitbull|Weltmeister 2020 und 2022
Michael Smith|Bully Boy|Shut Up & Dance|Walk the Moon|Weltmeister 2023
Gabriel Clemens|The German Giant|Wonderwall|Oasis|
Niko Springer|Meenzer Bub|||Grand-Slam-Viertelfinale 2026
Ricardo Pietreczko|Pikachu|||
Raymond van Barneveld|Barney|||Fünffacher Weltmeister (4x BDO, 1x PDC)
Mensur Suljovic|The Gentle|||Sieger der Champions League of Darts 2017
Max Hopp|The Maximiser|||
Henry Coates||Centuries|Fall Out Boy|
Jim Long||Shout|The Isley Brothers|
Darius Labanauskas||Infinity 2008|Guru Josh Project|
Jimmy van Schie||Thank You (Not So Bad)|Dimitri Vegas & Like Mike, Tiësto, W&W und Dido|
Alexander Merkx||Happy Together|Dimitri Vegas & Like Mike und Bassjackers|
Leon Weber||Give Me Everything|Pitbull ft. Ne-Yo, Afrojack und Nayer|
Owen Bates||Cocoon|Catfish and the Bottlemen|
Adam Gawlas||Eyes Closed|Imagine Dragons|
Jurjen van der Velde||Crazy Crazy Nights|Kiss|
`;

/* Siegerhistorie PDC-Weltmeisterschaft: Jahr | Name | Länderkürzel | Rang damals
   Rang nur eingetragen, wo er gesichert bekannt ist (sonst leer = "–"). */
const HISTORY_TEXT = `
1994|Dennis Priestley|gbeng|
1995|Phil Taylor|gbeng|
1996|Phil Taylor|gbeng|
1997|Phil Taylor|gbeng|
1998|Phil Taylor|gbeng|
1999|Phil Taylor|gbeng|
2000|Phil Taylor|gbeng|
2001|Phil Taylor|gbeng|
2002|Phil Taylor|gbeng|
2003|John Part|ca|
2004|Phil Taylor|gbeng|
2005|Phil Taylor|gbeng|
2006|Phil Taylor|gbeng|
2007|Raymond van Barneveld|nl|
2008|John Part|ca|
2009|Phil Taylor|gbeng|
2010|Phil Taylor|gbeng|
2011|Adrian Lewis|gbeng|
2012|Adrian Lewis|gbeng|
2013|Phil Taylor|gbeng|
2014|Michael van Gerwen|nl|
2015|Gary Anderson|gbsct|
2016|Gary Anderson|gbsct|
2017|Michael van Gerwen|nl|
2018|Rob Cross|gbeng|20
2019|Michael van Gerwen|nl|
2020|Peter Wright|gbsct|
2021|Gerwyn Price|gbwls|3
2022|Peter Wright|gbsct|
2023|Michael Smith|gbeng|
2024|Luke Humphries|gbeng|3
2025|Luke Littler|gbeng|
2026|Luke Littler|gbeng|1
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

PLAYER_INFO_TEXT.trim().split("\n").forEach(line => {
  const [name, nick, song, artist, ach] = line.split("|");
  addPlayer(name, "");
  Object.assign(players[name], {
    nick: nick || "",
    song: song || "",
    artist: artist || "",
    ach: ach ? ach.split(";").map(s => s.trim()).filter(Boolean) : []
  });
});

const TOP40 = TOP40_TEXT.split(",").map(s => s.trim()).filter(Boolean);

const HISTORY = (() => {
  const counts = {};
  return HISTORY_TEXT.trim().split("\n").map(line => {
    const [year, name, code, rank] = line.split("|");
    counts[name] = (counts[name] || 0) + 1;
    return { year: +year, name, code, rank: rank ? +rank : null, titleNo: counts[name] };
  }).reverse();   // neueste zuerst
})();

const SESSIONS = {
  N: { time: "13:30", label: "Nachmittagssession" },
  A: { time: "20:00", label: "Abendsession" }
};
const startInfo = {};
SCHEDULE_TEXT.trim().split("\n").forEach(line => {
  const m = line.match(/^(\d{4}-\d{2}-\d{2}) ([NA]): (.+)$/);
  if (!m) return;
  m[3].split(",").map(s => s.trim()).forEach((name, i) => {
    startInfo[name] = { start: `${m[1]}T${SESSIONS[m[2]].time}:00+01:00`, sess: SESSIONS[m[2]].label, order: i };
  });
});

/* Ergebnisse laden.
   Eigene API: liefert JSON {"results": {"Luke Littler": {"status":"live"|"finished",
   "sets":[2,1], "legs":[1,0], "stats":{"avg":[..],"doubles":[..],"legsWon":[..]}}, ...}}
   Schlüssel = Spieler 1 der Partie in Runde 1. */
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

function initials(name) { return name.split(" ").filter(Boolean).map(w => w[0]).slice(0, 2).join("").toUpperCase(); }
function avatarColor(name) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return `hsl(${h} 38% 38%)`;
}
function avatar(p) {
  if (p.photo) return `<img class="avatar" src="${esc(p.photo)}" alt="" loading="lazy">`;
  return `<span class="avatar" style="background:${avatarColor(p.name)}" aria-hidden="true">${esc(initials(p.name))}</span>`;
}

function playerButton(name, extraClass = "") {
  const p = players[name] || { name, code: "" };
  const f = p.code ? `<span class="flag">${flag(p.code)}</span>` : "";
  return `<button type="button" class="player-link ${extraClass}" data-player="${esc(name)}">${f}${esc(name)}</button>`;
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
    html += `
      <button type="button" class="${cls}" role="tab" data-key="${key}" aria-selected="${key === selectedKey}">
        ${liveDays.has(key) ? '<span class="dot" title="Live"></span>' : ""}
        <span class="wd">${fmtWd.format(d)}</span>
        <span class="num">${d.getDate()}</span>
        <span class="sub">${i === 0 ? "Heute" : fmtMonth.format(d)}</span>
      </button>`;
  }
  $("dayStrip").innerHTML = html;
}

function centerSelectedChip(smooth = true) {
  const strip = $("dayStrip");
  const chip = strip.querySelector('[aria-selected="true"]');
  if (!chip || !strip.clientWidth) return;
  strip.scrollTo({ left: chip.offsetLeft - strip.clientWidth / 2 + chip.clientWidth / 2, behavior: smooth ? "smooth" : "auto" });
}

function selectDay(key, smooth = true) {
  selectedKey = key;
  renderDayStrip();
  centerSelectedChip(smooth);
  renderMatches();
}

function statRow(label, arr, suffix = "", dec = 0) {
  const num = v => v.toLocaleString("de-DE", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix;
  if (!arr) {
    return `<div><div class="stat-label">${label}</div>
      <div class="stat-values"><span>–</span><span>–</span></div></div>`;
  }
  const [a, b] = arr;
  const pa = (a / ((a + b) || 1)) * 100;
  const leadA = a > b, leadB = b > a;
  return `
    <div>
      <div class="stat-label">${label}</div>
      <div class="stat-values">
        <span class="${leadA ? "lead" : ""}">${num(a)}</span>
        <span class="${leadB ? "lead" : ""}">${num(b)}</span>
      </div>
      <div class="bar" aria-hidden="true">
        <span class="${leadA ? "lead" : ""}" style="flex:${pa}"></span>
        <span class="${leadB ? "lead" : ""}" style="flex:${100 - pa}"></span>
      </div>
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
    : `<p class="stats-empty">Die Statistik erscheint, sobald das Spiel beginnt.</p>`;
  return `<details class="stats" data-id="${m.id}" ${open}><summary>Statistik</summary>${body}</details>`;
}

function playerSide(name, isWinner) {
  const p = players[name] || { name, code: "" };
  return `<div class="player-side ${isWinner ? "winner" : ""}">${avatar(p)}${playerButton(name)}</div>`;
}

function matchCard(m) {
  const start = new Date(m.start);
  let badge = "", center = "";
  const w1 = m.status === "finished" && m.sets[0] > m.sets[1];
  const w2 = m.status === "finished" && m.sets[1] > m.sets[0];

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
    center = `<div class="time">${fmtTime.format(start)}</div>
              <div class="time-sub">${started ? "Ergebnis folgt" : "Uhr"}</div>`;
  }

  return `
    <article class="match ${m.status === "live" ? "is-live" : ""}" data-id="${m.id}">
      <div class="match-meta"><span>${esc(m.round)}${m.sess ? " · " + m.sess : ""}</span>${badge}</div>
      <div class="match-main">
        ${playerSide(m.p1, w1)}
        <div class="match-center">${center}</div>
        ${playerSide(m.p2, w2)}
      </div>
      ${statsBlock(m)}
    </article>`;
}

const signature = m => JSON.stringify([m.status, m.sets, m.legs, m.stats, m.start]);
let shownIds = [];
const shownSigs = {};

function renderMatches() {
  const list = $("matchList"), note = $("dayNote");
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

  const ids = dayMatches.map(m => m.id);
  const same = ids.length === shownIds.length && ids.every((id, i) => id === shownIds[i]);

  if (!same) {
    list.innerHTML = dayMatches.map(matchCard).join("");
    dayMatches.forEach(m => (shownSigs[m.id] = signature(m)));
    shownIds = ids;
    return;
  }

  /* Gleiche Partien: nur geänderte Karten austauschen */
  dayMatches.forEach(m => {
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

/* ---------- 5. Turnierbaum ---------- */
function winnerOf(entry) {
  const m = entry.m;
  if (m && m.status === "finished") return m.sets[0] > m.sets[1] ? entry.a : entry.b;
  return null;
}

/* Liefert die Partien einer Runde (0 = 1. Runde ... 6 = Finale) */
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

function renderBracket(r) {
  $("bracketTitle").textContent = ROUNDS[r];
  $("bracketInfo").textContent = FORMATS[r] + (r === 0 ? " · Die Partien stehen in Reihenfolge der Auslosung." : "");
  const entries = bracketRound(r);
  $("bracketList").innerHTML = entries.map(e => {
    const w = winnerOf(e);
    let mid = "–";
    if (e.m && e.m.status !== "scheduled") mid = `${e.m.sets[0]}:${e.m.sets[1]}`;
    if (e.m && e.m.status === "scheduled") mid = `${fmtTime.format(new Date(e.m.start))}<small>${fmtShort.format(new Date(e.m.start))}</small>`;
    return `
      <div class="tie">
        <span class="num">${e.num}</span>
        ${slotHtml(e.a, e.from ? e.from[0] : "", w && w === e.a, false)}
        <div class="tie-mid">${mid}</div>
        ${slotHtml(e.b, e.from ? e.from[1] : "", w && w === e.b, true)}
      </div>`;
  }).join("");
}

/* ---------- 6. Weltrangliste & Siegerhistorie ---------- */
function renderRanking() {
  $("rankingNote").textContent =
    "PDC Order of Merit, Top 40 zum Start der WM 2026/27 (Stand Dezember 2026). Die vollständige Liste findest du auf pdc.tv.";
  $("rankingTable").innerHTML = `
    <thead><tr><th>Rang</th><th>Spieler</th><th>Land</th></tr></thead>
    <tbody>${TOP40.map((name, i) => {
      const p = players[name] || {};
      return `<tr><td class="num">${i + 1}</td><td>${playerButton(name)}</td><td class="muted">${esc(countryName(p.code))}</td></tr>`;
    }).join("")}</tbody>`;
}

function renderHistory() {
  $("historyNote").textContent =
    "Alle Weltmeister der PDC-Weltmeisterschaft seit 1994, neueste zuerst. Der Titelzähler zählt PDC-Titel. Rang damals nur dort, wo er gesichert bekannt ist.";
  $("historyTable").innerHTML = `
    <thead><tr><th>Jahr</th><th>Weltmeister</th><th>Nationalität</th><th>PDC-Rang damals</th><th>WM-Titel</th></tr></thead>
    <tbody>${HISTORY.map(h => `
      <tr>
        <td class="num">${h.year}</td>
        <td><strong>${esc(h.name)}</strong></td>
        <td>${flag(h.code)} ${esc(countryName(h.code))}</td>
        <td class="num ${h.rank ? "" : "muted"}">${h.rank ? "Platz " + h.rank : "–"}</td>
        <td class="num">${h.titleNo}. Titel</td>
      </tr>`).join("")}</tbody>`;
}

/* ---------- 7. Spielerprofil ---------- */
function openPlayer(name) {
  const p = players[name];
  if (!p) return;
  const rank = TOP40.indexOf(name) + 1;
  const ach = p.ach && p.ach.length
    ? `<ul class="ach">${p.ach.map(a => `<li>${esc(a)}</li>`).join("")}</ul>`
    : "Keine großen Titel eingetragen";
  const walk = p.song
    ? `<a class="walk" target="_blank" rel="noopener noreferrer"
         href="https://www.youtube.com/results?search_query=${encodeURIComponent(p.song + " " + p.artist)}">▶ ${esc(p.song)} – ${esc(p.artist)}</a>`
    : "Nicht bekannt";

  $("playerCard").innerHTML = `
    <div class="pc-top"></div>
    <div class="pc-body">
      ${avatar(p)}
      <h3>${esc(p.name)}</h3>
      <p class="pc-nation">${flag(p.code)} ${esc(countryName(p.code))}</p>
      <dl class="facts">
        <div><dt>PDC-Weltrangliste</dt><dd>${rank ? "Platz " + rank : "Außerhalb der Top 40"}</dd></div>
        <div><dt>Größte Erfolge</dt><dd>${ach}</dd></div>
        <div><dt>Spitzname</dt><dd>${esc(p.nick || "–")}</dd></div>
        <div><dt>Walk-on-Hymne</dt><dd>${walk}</dd></div>
      </dl>
    </div>`;
  const dlg = $("playerDialog");
  if (!dlg.open) dlg.showModal();
}

/* ---------- 8. Menü, Ansichten & Start ---------- */
const VIEWS = { home: "viewHome", bracket: "viewBracket", ranking: "viewRanking", history: "viewHistory" };
const TITLES = { home: "Spielplan", bracket: "Turnierbaum", ranking: "Weltrangliste", history: "Siegerhistorie" };

function showView(name, round = 0) {
  Object.entries(VIEWS).forEach(([k, id]) => ($(id).hidden = k !== name));
  document.title = `${name === "bracket" ? ROUNDS[round] : TITLES[name]} – Darts-WM`;

  if (name === "home") { renderMatches(); centerSelectedChip(false); }
  if (name === "bracket") renderBracket(round);
  if (name === "ranking") renderRanking();
  if (name === "history") renderHistory();

  document.querySelectorAll(".menu-item[data-view]").forEach(b => b.classList.toggle("active", b.dataset.view === name));
  $("bracketToggle").classList.toggle("active", name === "bracket");
  document.querySelectorAll("#bracketMenu button").forEach(b => b.classList.toggle("active", name === "bracket" && +b.dataset.round === round));

  closeMenu();
  window.scrollTo({ top: 0 });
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
      ") und werden nicht automatisch aktualisiert. Quellen: dartsnews.de, sport1.de, Wikipedia.";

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

  refresh(true);
  if (CONFIG.apiUrl) {
    setInterval(refresh, CONFIG.refreshMs);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
  }
  showView("home");
}

document.addEventListener("DOMContentLoaded", init);