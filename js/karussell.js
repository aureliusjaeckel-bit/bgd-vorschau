/* ==========================================================================
   KARUSSELL.JS – Steuert das Bilder-/Text-Karussell auf der Startseite
   
   Funktionsweise kurz erklärt:
   - Alle Folien (.karussell-folie) liegen per CSS nebeneinander (flex).
   - Um zur nächsten Folie zu "springen", verschieben wir per JavaScript
     den ganzen Schienen-Container (.karussell-schiene) mit CSS "transform:
     translateX(...)" um die passende Anzahl von 100%-Schritten nach links.
   - Zusätzlich läuft ein Timer, der automatisch alle paar Sekunden
     weiterschaltet (Autoplay), außer der Besucher hat gerade selbst geklickt.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {

  var karussell = document.querySelector(".karussell");
  if (!karussell) return; // Seite hat kein Karussell -> nichts zu tun

  var schiene = karussell.querySelector(".karussell-schiene");
  var folien = karussell.querySelectorAll(".karussell-folie");
  var pfeilLinks = karussell.querySelector(".karussell-pfeil--links");
  var pfeilRechts = karussell.querySelector(".karussell-pfeil--rechts");
  var punkteContainer = karussell.querySelector(".karussell-punkte");

  var aktuelleFolie = 0;
  var AUTOPLAY_INTERVALL_MS = 7000; // alle 7 Sekunden automatisch weiterschalten
  var autoplayTimer = null;

  // -------------------------------------------------------------
  // Für jede Folie einen kleinen Punkt unten erzeugen
  // -------------------------------------------------------------
  var punkte = [];
  folien.forEach(function (folie, index) {
    var punkt = document.createElement("button");
    punkt.type = "button";
    punkt.className = "karussell-punkt";
    punkt.setAttribute("aria-label", "Folie " + (index + 1) + " anzeigen");
    punkt.addEventListener("click", function () {
      zuFolieSpringen(index);
      autoplayZuruecksetzen();
    });
    punkteContainer.appendChild(punkt);
    punkte.push(punkt);
  });

  // -------------------------------------------------------------
  // Kernfunktion: zu einer bestimmten Folie springen
  // -------------------------------------------------------------
  function zuFolieSpringen(index) {
    // Falls index zu groß/klein wird, wieder von vorn/hinten beginnen
    if (index < 0) index = folien.length - 1;
    if (index >= folien.length) index = 0;

    aktuelleFolie = index;
    schiene.style.transform = "translateX(-" + (aktuelleFolie * 100) + "%)";

    // Aktiven Punkt farblich hervorheben
    punkte.forEach(function (punkt, i) {
      punkt.classList.toggle("aktiv", i === aktuelleFolie);
    });
  }

  // -------------------------------------------------------------
  // Pfeile
  // -------------------------------------------------------------
  pfeilRechts.addEventListener("click", function () {
    zuFolieSpringen(aktuelleFolie + 1);
    autoplayZuruecksetzen();
  });
  pfeilLinks.addEventListener("click", function () {
    zuFolieSpringen(aktuelleFolie - 1);
    autoplayZuruecksetzen();
  });

  // -------------------------------------------------------------
  // Autoplay: läuft automatisch weiter, startet aber neu, sobald
  // der Besucher selbst etwas anklickt (damit es nicht "kämpft")
  // -------------------------------------------------------------
  function autoplayStarten() {
    autoplayTimer = setInterval(function () {
      zuFolieSpringen(aktuelleFolie + 1);
    }, AUTOPLAY_INTERVALL_MS);
  }

  function autoplayZuruecksetzen() {
    clearInterval(autoplayTimer);
    autoplayStarten();
  }

  // Beim Betreten mit der Maus pausieren, damit man in Ruhe lesen kann
  karussell.addEventListener("mouseenter", function () {
    clearInterval(autoplayTimer);
  });
  karussell.addEventListener("mouseleave", function () {
    autoplayStarten();
  });

  // -------------------------------------------------------------
  // Start
  // -------------------------------------------------------------
  zuFolieSpringen(0);
  autoplayStarten();
});
