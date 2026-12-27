/* ==========================================================================
   PREDIGT-ARCHIV.JS
   
   Diese Datei macht 3 Dinge:
   1) Lädt die Predigten aus data/predigten.json
   2) Baut daraus automatisch die Filter-Dropdowns (Prediger, Predigtreihe)
   3) Baut die Predigt-Karten und reagiert auf Filter/Suche
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {

  // -------------------------------------------------------------
  // Elemente aus dem HTML holen, mit denen wir arbeiten
  // -------------------------------------------------------------
  var grid = document.getElementById("predigt-grid");
  var infoText = document.getElementById("predigt-ergebnis-info");
  var filterPrediger = document.getElementById("filter-prediger");
  var filterReihe = document.getElementById("filter-reihe");
  var suchfeld = document.getElementById("predigt-suche");
  var resetButton = document.getElementById("filter-zuruecksetzen");
  var mehrLadenButton = document.getElementById("mehr-laden");

  // Wenn diese Seite gar kein Predigt-Grid hat, brauchen wir hier nichts zu tun
  if (!grid) return;

  var ANZAHL_PRO_SEITE = 9; // wie viele Karten beim ersten Laden / pro Klick auf "Mehr laden"
  var alleDaten = [];        // hier landen ALLE Predigten aus der JSON-Datei
  var gefilterteDaten = [];  // hier landen die aktuell zum Filter passenden Predigten
  var anzahlAngezeigt = 0;   // wie viele davon schon als Karte angezeigt werden
  var platzFuerAudio = false;         // hat irgendeine Predigt einen Audio-Link?
  var platzFuerPraesentation = false; // hat irgendeine Predigt eine Präsentation?

  // -------------------------------------------------------------
  // 1) Daten laden
  // -------------------------------------------------------------
  fetch("data/predigten.json")
    .then(function (antwort) {
      if (!antwort.ok) {
        throw new Error("Datei data/predigten.json konnte nicht geladen werden.");
      }
      return antwort.json();
    })
    .then(function (daten) {
      // Neueste Predigt zuerst anzeigen (nach Datum absteigend sortieren)
      daten.sort(function (a, b) {
        return new Date(b.datum) - new Date(a.datum);
      });

      alleDaten = daten;

      // Hat mindestens eine Predigt Audio bzw. Präsentation, bekommt JEDE Karte
      // dafür eine Zeile (bei fehlendem Link unsichtbar). So stehen
      // "Predigt ansehen", "Audio anhören" und "Präsentation ansehen" in allen
      // Karten auf derselben Höhe.
      platzFuerAudio = alleDaten.some(function (e) { return hatLink(e.audio); });
      platzFuerPraesentation = alleDaten.some(function (e) { return hatLink(e.praesentation); });

      filterOptionenFuellen();
      gefilterteDaten = alleDaten;
      anzahlAngezeigt = 0;
      grid.innerHTML = "";
      karteWeitereAnzeigen();
    })
    .catch(function (fehler) {
      grid.innerHTML =
        '<p class="keine-treffer">Predigten konnten nicht geladen werden. ' +
        "Läuft die Seite über Live Server (nicht als lokale Datei per Doppelklick)?</p>";
      console.error(fehler);
    });

  // -------------------------------------------------------------
  // 2) Dropdown-Listen automatisch aus den Daten befüllen
  //    (damit du bei neuen Predigern/Reihen im JSON nichts im HTML ändern musst)
  // -------------------------------------------------------------
  function filterOptionenFuellen() {
    var prediger = einzigartigeWerte(alleDaten, "prediger");
    var reihen = einzigartigeWerte(alleDaten, "reihe");

    prediger.forEach(function (name) {
      var option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      filterPrediger.appendChild(option);
    });

    reihen.forEach(function (reihe) {
      var option = document.createElement("option");
      option.value = reihe;
      option.textContent = reihe;
      filterReihe.appendChild(option);
    });
  }

  // Hilfsfunktion: gibt alle unterschiedlichen, nicht-leeren Werte eines Feldes zurück,
  // alphabetisch sortiert. Beispiel: einzigartigeWerte(daten, "prediger")
  function einzigartigeWerte(daten, feld) {
    var werte = daten
      .map(function (eintrag) { return eintrag[feld]; })
      .filter(function (wert) { return wert && wert.trim() !== ""; });

    var ohneDuplikate = Array.from(new Set(werte));
    ohneDuplikate.sort(function (a, b) { return a.localeCompare(b, "de"); });
    return ohneDuplikate;
  }

  // -------------------------------------------------------------
  // 3) Filter anwenden, wenn sich etwas ändert
  // -------------------------------------------------------------
  [filterPrediger, filterReihe].forEach(function (element) {
    element.addEventListener("change", filterAnwenden);
  });
  suchfeld.addEventListener("input", filterAnwenden);

  resetButton.addEventListener("click", function () {
    filterPrediger.value = "";
    filterReihe.value = "";
    suchfeld.value = "";
    filterAnwenden();
  });

  function filterAnwenden(vorausgewaehlterWert) {
    var prediger = filterPrediger.value;
    var reihe = filterReihe.value;
    var suchtext = suchfeld.value.trim().toLowerCase();

    gefilterteDaten = alleDaten.filter(function (eintrag) {
      var passtPrediger = !prediger || eintrag.prediger === prediger;
      var passtReihe = !reihe || eintrag.reihe === reihe;
      var passtSuche =
        !suchtext ||
        eintrag.titel.toLowerCase().includes(suchtext) ||
        (eintrag.bibelstelle || "").toLowerCase().includes(suchtext);

      return passtPrediger && passtReihe && passtSuche;
    });

    anzahlAngezeigt = 0;
    grid.innerHTML = "";
    karteWeitereAnzeigen();
  }

  // -------------------------------------------------------------
  // 4) Karten anzeigen ("Mehr laden"-Prinzip statt Seitenzahlen)
  // -------------------------------------------------------------
  mehrLadenButton.addEventListener("click", karteWeitereAnzeigen);

  function karteWeitereAnzeigen() {
    var naechsteCharge = gefilterteDaten.slice(
      anzahlAngezeigt,
      anzahlAngezeigt + ANZAHL_PRO_SEITE
    );

    naechsteCharge.forEach(function (eintrag) {
      grid.appendChild(karteErstellen(eintrag));
    });

    anzahlAngezeigt += naechsteCharge.length;

    // Info-Text aktualisieren, z. B. "6 von 14 Predigten"
    if (gefilterteDaten.length === 0) {
      infoText.textContent = "";
      grid.innerHTML = '<p class="keine-treffer">Keine Predigten zu diesem Filter gefunden.</p>';
    } else {
      infoText.textContent = anzahlAngezeigt + " von " + gefilterteDaten.length + " Predigten";
    }

    // "Mehr laden"-Button nur zeigen, wenn es noch weitere Karten gibt
    mehrLadenButton.style.display =
      anzahlAngezeigt < gefilterteDaten.length ? "inline-block" : "none";
  }

  // Baut aus einem Datenobjekt { titel, prediger, datum, ... } ein <article>-Element
  function karteErstellen(eintrag) {
    var karte = document.createElement("article");
    karte.className = "predigt-karte";

    var datumLesbar = new Date(eintrag.datum).toLocaleDateString("de-DE", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });

    // Fallback-Bild, falls kein Predigerfoto hinterlegt ist
    var bildUrl = eintrag.bild && eintrag.bild.trim() !== ""
      ? eintrag.bild
      : "images/prediger/platzhalter.svg";

    var reiheHtml = eintrag.reihe
      ? '<a class="predigt-reihe-badge" href="#" data-reihe="' + eintrag.reihe + '">' + eintrag.reihe + "</a>"
      : "";

    karte.innerHTML =
      '<div class="predigt-karte-kopf">' +
        '<img src="' + bildUrl + '" alt="Foto von ' + eintrag.prediger + '" onerror="this.src=\'images/prediger/platzhalter.svg\'" />' +
        "<div>" +
          '<div class="predigt-karte-prediger">' + eintrag.prediger + "</div>" +
          '<div class="predigt-karte-datum">' + datumLesbar + "</div>" +
        "</div>" +
      "</div>" +
      '<div class="predigt-karte-body">' +
        "<h3>" + eintrag.titel + "</h3>" +
        (eintrag.bibelstelle ? '<div class="predigt-karte-bibelstelle">' + eintrag.bibelstelle + "</div>" : "") +
        reiheHtml +
        '<div class="predigt-karte-aktionen"></div>' +
      "</div>";

    var aktionen = karte.querySelector(".predigt-karte-aktionen");
    aktionen.appendChild(aktionErstellen(eintrag.youtube, "Predigt ansehen", eintrag.titel));
    if (platzFuerAudio) {
      aktionen.appendChild(hatLink(eintrag.audio)
        ? aktionErstellen(dropboxUrlAufbereiten(eintrag.audio), "Audio anhören", eintrag.titel)
        : leereZeileErstellen());
    }
    if (platzFuerPraesentation) {
      aktionen.appendChild(hatLink(eintrag.praesentation)
        ? aktionErstellen(dropboxUrlAufbereiten(eintrag.praesentation), "Präsentation ansehen", eintrag.titel)
        : leereZeileErstellen());
    }

    // Klick auf den Reihen-Badge filtert direkt danach
    var badge = karte.querySelector(".predigt-reihe-badge");
    if (badge) {
      badge.addEventListener("click", function (event) {
        event.preventDefault();
        filterReihe.value = eintrag.reihe;
        filterAnwenden();
        window.scrollTo({ top: grid.offsetTop - 100, behavior: "smooth" });
      });
    }

    return karte;
  }

  // -------------------------------------------------------------
  // 5) Audio und Präsentation pro Predigt: Links auf Dropbox-Freigabelinks.
  //    Ein Klick öffnet die Dropbox-Seite mit deren eigenem Player bzw.
  //    eigener Vorschau (z. B. PowerPoint) in einem neuen Tab. Das
  //    funktioniert auch, wenn das Herunterladen in Dropbox gesperrt ist.
  // -------------------------------------------------------------

  // Stellt sicher, dass ein Dropbox-Link die Vorschau-Seite öffnet und nicht
  // direkt die Datei herunterlädt (…?dl=1 / ?raw=1 wird zu …?dl=0).
  function dropboxUrlAufbereiten(link) {
    try {
      var url = new URL(link.trim());
      if (/(^|\.)dropbox\.com$/.test(url.hostname)) {
        url.searchParams.delete("raw");
        url.searchParams.set("dl", "0");
      }
      return url.href;
    } catch (fehler) {
      return link.trim();
    }
  }

  function hatLink(wert) {
    return Boolean(wert && wert.trim() !== "");
  }

  // Ein Link wie "Predigt ansehen →", öffnet in neuem Tab
  function aktionErstellen(adresse, text, titel) {
    var link = document.createElement("a");
    link.className = "predigt-aktion";
    link.href = adresse;
    link.target = "_blank";
    link.rel = "noopener";
    link.setAttribute("aria-label", text + ": " + titel + " (öffnet in neuem Tab)");
    link.innerHTML = text + " &rarr;";
    return link;
  }

  // Unsichtbarer Platzhalter, damit alle Karten gleich viele Zeilen haben
  function leereZeileErstellen() {
    var leer = document.createElement("span");
    leer.className = "predigt-aktion predigt-aktion--leer";
    leer.setAttribute("aria-hidden", "true");
    leer.innerHTML = "&nbsp;";
    return leer;
  }

});
