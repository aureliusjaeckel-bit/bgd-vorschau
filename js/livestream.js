/* ==========================================================================
   LIVESTREAM.JS – Audio-Livestream zum Gottesdienst

   Zeigt auf Seiten mit <section id="livestream"> einen Block mit
   "Live mithören"-Button. Alle Einstellungen stehen in data/livestream.json:

     audioUrl       Adresse des Audio-Streams (vom Streaming-Anbieter, z. B.
                    https://.../stream.mp3). Leer = Block bleibt unsichtbar.
     titel          Überschrift des Blocks
     beschreibung   kurzer Text darunter
     zeiten         Zeitfenster, in denen der Block erscheint
                    (wochentag: 0 = Sonntag, 1 = Montag … 6 = Samstag;
                    von/bis in deutscher Zeit)
     immerAnzeigen  true = Block ganzjährig zeigen (z. B. zum Testen)

   Datenschutz: Der Stream wird erst nach Klick auf den Button geladen. Vorher
   gibt es keine Verbindung zum Streaming-Anbieter.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {

  var block = document.getElementById("livestream");
  if (!block) return;

  fetch("data/livestream.json")
    .then(function (antwort) {
      if (!antwort.ok) throw new Error("data/livestream.json nicht gefunden");
      return antwort.json();
    })
    .then(function (konfig) {
      if (!konfig.audioUrl || !konfig.audioUrl.trim()) return;
      if (!konfig.immerAnzeigen && !imZeitfenster(konfig.zeiten || [])) return;
      blockAufbauen(konfig);
    })
    .catch(function (fehler) {
      console.error(fehler); // Block bleibt einfach unsichtbar
    });

  // Prüft anhand der deutschen Uhrzeit, ob gerade ein Livestream-Zeitfenster läuft
  function imZeitfenster(zeiten) {
    var teile = new Intl.DateTimeFormat("en-US", {
      timeZone: "Europe/Berlin",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).formatToParts(new Date());

    var wert = {};
    teile.forEach(function (t) { wert[t.type] = t.value; });

    var tage = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    var heute = tage.indexOf(wert.weekday);
    var minuten = parseInt(wert.hour, 10) * 60 + parseInt(wert.minute, 10);

    return zeiten.some(function (z) {
      return z.wochentag === heute &&
        minuten >= zuMinuten(z.von) &&
        minuten < zuMinuten(z.bis);
    });
  }

  function zuMinuten(uhrzeit) {
    var t = uhrzeit.split(":");
    return parseInt(t[0], 10) * 60 + parseInt(t[1], 10);
  }

  function blockAufbauen(konfig) {
    block.innerHTML =
      '<span class="livestream-badge">Live</span>' +
      "<h2></h2>" +
      "<p></p>" +
      '<div class="livestream-player"></div>' +
      '<p class="livestream-hinweis">Beim Klick wird der Stream von unserem Livestream-Server geladen ' +
      '(<a href="datenschutz.html">Datenschutz</a>).</p>';

    block.querySelector("h2").textContent = konfig.titel || "Livestream";
    block.querySelector("p").textContent = konfig.beschreibung || "";

    var playerBereich = block.querySelector(".livestream-player");
    var start = document.createElement("button");
    start.type = "button";
    start.className = "button";
    start.innerHTML = "&#9654; Live mithören";
    playerBereich.appendChild(start);

    start.addEventListener("click", function () {
      var audio = document.createElement("audio");
      audio.controls = true;
      audio.preload = "none";
      audio.setAttribute("controlsList", "nodownload noplaybackrate");
      audio.addEventListener("contextmenu", function (e) { e.preventDefault(); });
      audio.setAttribute("aria-label", konfig.titel || "Livestream");
      audio.src = konfig.audioUrl.trim();

      var meldung = document.createElement("p");
      meldung.className = "livestream-meldung";
      meldung.hidden = true;
      meldung.textContent = "Der Livestream ist gerade nicht erreichbar. Vielleicht hat er noch nicht begonnen – bitte in ein paar Minuten die Seite neu laden.";
      audio.addEventListener("error", function () { meldung.hidden = false; });
      audio.addEventListener("playing", function () { meldung.hidden = true; });

      playerBereich.innerHTML = "";
      playerBereich.appendChild(audio);
      playerBereich.appendChild(meldung);

      var abspielen = audio.play();
      if (abspielen && abspielen.catch) abspielen.catch(function () { /* Nutzer startet über den Player */ });
    });

    block.hidden = false;
  }

});
